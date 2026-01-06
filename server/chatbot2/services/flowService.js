const FlowSession = require("../../commonServer/models/FlowSession");
const ConversationFlow = require("../../commonServer/models/flowModel");

// -------------------------
// Template utils
// -------------------------
function renderTemplate(str, vars = {}) {
  if (!str || typeof str !== "string") return str;
  return str.replace(/\{\{(.*?)\}\}/g, (_, key) => {
    const k = String(key).trim();
    const val = vars[k];
    return val === undefined || val === null ? "" : String(val);
  });
}

function toPlain(val) {
  if (!val || typeof val !== "object") return val;

  if (typeof val.toObject === "function") {
    return val.toObject({ virtuals: false, getters: false, depopulate: true });
  }

  if (val instanceof Map) {
    return Object.fromEntries(val.entries());
  }

  return val;
}

function hydrateContent(content, vars, seen = new WeakSet()) {
  content = toPlain(content);

  if (!content || typeof content !== "object") return content;

  if (seen.has(content)) return null;
  seen.add(content);

  if (Array.isArray(content)) {
    return content.map((item) => hydrateContent(item, vars, seen));
  }

  const out = {};
  for (const k of Object.keys(content)) {
    const v = content[k];
    if (typeof v === "string") out[k] = renderTemplate(v, vars);
    else if (v && typeof v === "object") out[k] = hydrateContent(v, vars, seen);
    else out[k] = v;
  }
  return out;
}

// -------------------------
// Branch helper (Map/Object safe)
// -------------------------
function getBranchActions(parentAction, branchKey) {
  if (!parentAction?.branches) return null;

  const br = parentAction.branches;
  if (typeof br.get === "function") return br.get(branchKey) || null;
  return br[branchKey] || null;
}

// -------------------------
// Cursor navigation
// -------------------------
function getCurrentAction(flow, session) {
  const cursor = session.cursor;

  if (cursor.scope === "main") {
    return flow.actions?.[cursor.mainIndex] || null;
  }

  const parent = flow.actions?.find((a) => a.id === cursor.parentActionId);
  if (!parent) return null;

  const branchActions = getBranchActions(parent, cursor.branchKey);
  if (!Array.isArray(branchActions)) return null;

  return branchActions[cursor.branchIndex] || null;
}

function stepForward(session) {
  if (session.cursor.scope === "main") session.cursor.mainIndex += 1;
  else session.cursor.branchIndex += 1;
}

function unwindIfNeeded(flow, session) {
  const cursor = session.cursor;
  if (cursor.scope === "main") return;

  const parent = flow.actions?.find((a) => a.id === cursor.parentActionId);
  const branchActions = parent ? getBranchActions(parent, cursor.branchKey) : null;

  const ended = !Array.isArray(branchActions) || cursor.branchIndex >= branchActions.length;
  if (!ended) return;

  if (session.stack && session.stack.length > 0) {
    session.cursor = session.stack.pop();
    stepForward(session);
    return;
  }

  const parentIdx = flow.actions?.findIndex((a) => a.id === cursor.parentActionId) ?? -1;
  session.cursor = { scope: "main", mainIndex: parentIdx >= 0 ? parentIdx + 1 : (flow.actions?.length || 0) };
}

// ✅ הכי חשוב: לא לעשות spread על subdocument
function enterBranch(session, parentAction, branchKey) {
  session.stack = session.stack || [];

  const cur =
    session.cursor && typeof session.cursor.toObject === "function"
      ? session.cursor.toObject()
      : {
          scope: session.cursor?.scope,
          mainIndex: session.cursor?.mainIndex ?? 0,
          parentActionId: session.cursor?.parentActionId ?? null,
          branchKey: session.cursor?.branchKey ?? null,
          branchIndex: session.cursor?.branchIndex ?? 0,
        };

  if (!cur.scope) cur.scope = "main";
  session.stack.push(cur);

  session.cursor = {
    scope: "branch",
    parentActionId: parentAction.id,
    branchKey,
    branchIndex: 0,
  };
}

// -------------------------
// Public API
// -------------------------
async function ensureSession(chatId, flowId) {
  let session = await FlowSession.findOne({ chatId, status: "active" });
  if (!session) {
    session = await FlowSession.create({
      chatId,
      flowId,
      cursor: { scope: "main", mainIndex: 0 },
      stack: [],
      vars: {},
      status: "active",
    });
  } else if (String(session.flowId) !== String(flowId)) {
    session.flowId = flowId;
    session.cursor = { scope: "main", mainIndex: 0 };
    session.stack = [];
    session.vars = session.vars || {};
    session.status = "active";
    await session.save();
  }
  return session;
}

async function getNext(chatId) {
  const session = await FlowSession.findOne({ chatId, status: "active" });
  if (!session) return { ok: false, code: "NO_SESSION", message: "No active flow session for chat" };

  const flow = await ConversationFlow.findById(session.flowId);
  if (!flow) return { ok: false, code: "NO_FLOW", message: "Flow not found" };

  unwindIfNeeded(flow, session);

  const action = getCurrentAction(flow, session);

  if (!action) {
    session.status = "ended";
    await session.save();
    return { ok: true, ended: true, action: { type: "endConversation", content: { text: "סיימנו." } } };
  }

  const safeAction = {
    id: action.id,
    type: action.type,
    content: hydrateContent(action.content, session.vars),
  };

  await session.save();
  return { ok: true, ended: false, action: safeAction };
}

async function answer(chatId, payload) {
  const session = await FlowSession.findOne({ chatId, status: "active" });
  if (!session) return { ok: false, code: "NO_SESSION", message: "No active flow session" };

  const flow = await ConversationFlow.findById(session.flowId);
  if (!flow) return { ok: false, code: "NO_FLOW", message: "Flow not found" };

  unwindIfNeeded(flow, session);
  const action = getCurrentAction(flow, session);

  if (!action) {
    session.status = "ended";
    await session.save();
    return { ok: true, ended: true };
  }

  session.vars = session.vars || {};

  // ✅ שמירת vars לפי action.type (תומך אצלך גם ב-saveAs אם יש)
  if (action.type === "openQuestion") {
    const saveAs = action.content?.saveAs;
    if (saveAs) session.vars[saveAs] = payload.text ?? "";
  }

  if (action.type === "choice") {
    const saveAs = action.content?.saveAs;
    if (saveAs) session.vars[saveAs] = payload.optionId ?? "";
  }

  if (action.type === "uploadImage" || action.type === "uploadFile") {
    const saveAs = action.content?.saveAs;
    if (saveAs) session.vars[saveAs] = payload.attachmentId ?? payload.url ?? "";
  }

  // ✅ מעבר הבא
  if (action.type === "choice") {
    const optionId = payload.optionId;
    if (!optionId) return { ok: false, code: "MISSING_OPTION", message: "optionId is required for choice" };

    const branchActions = getBranchActions(action, optionId);
    const hasBranch = Array.isArray(branchActions) && branchActions.length > 0;

    if (hasBranch) enterBranch(session, action, optionId);
    else stepForward(session);
  } else if (action.type === "endConversation") {
    session.status = "ended";
  } else {
    // message/openQuestion/upload/link...
    stepForward(session);
  }

  unwindIfNeeded(flow, session);
  await session.save();

  return { ok: true, ended: session.status === "ended" };
}

module.exports = { ensureSession, getNext, answer };
