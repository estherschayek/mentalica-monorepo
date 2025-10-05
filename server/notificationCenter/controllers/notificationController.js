const { enqueueNotification } = require("../queue/queue");

const { validationResult } = require("express-validator");
const { nanoid } = require("nanoid");
const Handlebars = require("handlebars");
const { register, metrics } = require("../src/metrics");

// מודלים (שים/י לב לא לייבא בפירוק את Message!)
const Message = require("../src/models/message");
const template = require("../src/models/template");

let TYPES = [];
try {
  // אם יש enums עם TYPES, נטען; אחרת נשאיר []
  ({ TYPES } = require("../src/models/enums"));
} catch {
  /* optional */
}
const mjml2html = require("mjml");

function applyTemplateSnapshot(doc, t) {
  const ctx = doc.payload || {};
  const titleStr = Handlebars.compile(t.title || "")(ctx); //עבור MJML → HTML
  const bodyStr = Handlebars.compile(t.body || "")(ctx); //עבור MJML → HTML

  let html = bodyStr; //עבור MJML → HTML
  if (t.format === "mjml" || /^\s*<mjml[\s>]/i.test(bodyStr)) {
    html = mjml2html(bodyStr, { validationLevel: "soft" }).html;
  } //עבור MJML → HTML

  doc.module = doc.module || t.module;
  doc.typeCode = doc.typeCode || t.typeCode || t.key;
  doc.type = doc.type || t.type || t.key;
  doc.channel = doc.channel || t.channel || "email";
  doc.title = titleStr;
  doc.bodyHtml = html;
}

function labelFromTypeCode(typeCode, fallback) {
  const match = TYPES?.find?.((x) => x.code === typeCode);
  return match ? match.label : fallback;
}

function calcDelay(sendAt) {
  if (!sendAt) return 0;
  const ms = new Date(sendAt).getTime() - Date.now();
  return Math.max(0, ms);
}

exports.createMessage = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  // נרמול קלט
  for (const k of Object.keys(req.body))
    if (req.body[k] === "") req.body[k] = undefined;
  if (req.body.payload && typeof req.body.payload === "object") {
    for (const k of Object.keys(req.body.payload)) {
      if (req.body.payload[k] === "") delete req.body.payload[k];
    }
    if (!Object.keys(req.body.payload).length) delete req.body.payload;
  }

  const sourceIp = req.ip;
  const sourceEmail = process.env.SMTP_FROM || "noreply@mentalica.com";

  const data = {
    ...req.body,
    type: labelFromTypeCode(req.body.typeCode, req.body.type),
    sourceIp,
    sourceEmail,
  };

  // צילום מצב מתבנית (אם נשלח templateKey)
  if (data.templateKey) {
    const t = await template.findOne({ key: data.templateKey }).lean();
    if (t) applyTemplateSnapshot(data, t);
  }

  if (data.channel !== "email") delete data.targetEmail;
  if (!data.sendAt) delete data.sendAt;

  // טיימר למדידת משך הבקשה    // metrics
  const stop = metrics.msgCreateDuration.startTimer({
    module: req.body.module,
    channel: req.body.channel,
    typeCode: req.body.typeCode,
  });

  const msg = await Message.create({ ...data, shortId: nanoid(10) });

  // ספירה: הודעה נוצרה     // metrics
  metrics.msgCreated.inc({
    module: msg.module,
    channel: msg.channel,
    typeCode: msg.typeCode || msg.type,
  });

  let enqueued = false,
    jobId = null; // metrics
  // === דחיפה לתור ===
  try {
    const delay = calcDelay(msg.sendAt);
    const payload = {
      messageId: String(msg._id),
      channel: msg.channel,
      module: msg.module,
      typeCode: msg.typeCode,
      templateKey: msg.templateKey || null,
      payload: msg.payload || {},
      targetEmail: msg.targetEmail || null,
      // מה שיעזור ל־Worker שלך לשלוח את ההודעה
      title: msg.title || null,
      bodyHtml: msg.bodyHtml || null,
    };

    ({ enqueued, jobId } = await enqueueNotification(payload, {
      delay, // שליחה מתוזמנת? BullMQ ידאג
      attempts: 3,
      backoff: { type: "exponential", delay: 3000 },
    }));

    if (enqueued) {
      await Message.updateOne(
        { _id: msg._id },
        { $set: { jobId, status: delay ? "scheduled" : "queued" } }
      );
      msg.status = delay ? "scheduled" : "queued"; // לסנכרון תשובה
      msg.jobId = jobId;
    } else {
      // אין REDIS_URL -> נשאר כ-scheduled (כבר ברירת מחדל), זה בסדר לשלב 3
    }
  } catch (err) {
    await Message.updateOne(
      { _id: msg._id },
      { $set: { status: "failed", lastError: String(err) } }
    );
    // לא מפילים את הבקשה; מחזירים שנוצר אבל נכשל enqueue
  }

  if (enqueued) {
    // כמה הודעות נכנסו לתור       //metrics
    metrics.msgEnqueued.inc({ channel: msg.channel });
  }

  stop(); // סיום הטיימר   //metrics

  res.status(201).json({
    id: msg._id,
    shortId: msg.shortId,
    status: msg.status,
    jobId: msg.jobId || null,
  });
};

exports.getMessageById = async (req, res) => {
  const msg = await Message.findById(req.params.id);
  if (!msg) return res.status(404).json({ error: "not_found" });
  res.json(msg);
};

exports.getMessageByShortId = async (req, res) => {
  const msg = await Message.findOne({ shortId: req.params.shortId });
  if (!msg) return res.status(404).json({ error: "not_found" });
  res.json(msg);
};

exports.postReply = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  // נרמול
  for (const k of Object.keys(req.body))
    if (req.body[k] === "") req.body[k] = undefined;
  if (req.body.payload && typeof req.body.payload === "object") {
    for (const k of Object.keys(req.body.payload)) {
      if (req.body.payload[k] === "") delete req.body.payload[k];
    }
    if (!Object.keys(req.body.payload).length) delete req.body.payload;
  }

  const parent = await Message.findById(req.params.id);
  if (!parent) return res.status(404).json({ error: "parent_not_found" });

  const rootThreadId = parent.threadId || parent._id;
  const sourceIp = req.ip;
  const sourceEmail = process.env.SMTP_FROM || "noreply@mentalica.com";

  const relatedIds = Array.isArray(req.body.relatedIds)
    ? req.body.relatedIds.map(String)
    : [];
  if (!relatedIds.includes(String(parent._id)))
    relatedIds.push(String(parent._id));

  const replyData = {
    ...req.body,
    type: labelFromTypeCode(req.body.typeCode, req.body.type),
    sourceIp,
    sourceEmail,
    threadId: rootThreadId,
    relatedIds,
  };

  if (replyData.channel !== "email") delete replyData.targetEmail;
  if (!replyData.sendAt) delete replyData.sendAt;

  if (replyData.templateKey) {
    const t = await template.findOne({ key: replyData.templateKey }).lean();
    if (t) applyTemplateSnapshot(replyData, t);
  }

  const reply = await Message.create({ ...replyData, shortId: nanoid(10) });

  try {
    const delay = calcDelay(reply.sendAt);
    const payload = {
      messageId: String(reply._id),
      channel: reply.channel,
      module: reply.module,
      typeCode: reply.typeCode,
      templateKey: reply.templateKey || null,
      payload: reply.payload || {},
      targetEmail: reply.targetEmail || null,
      title: reply.title || null,
      bodyHtml: reply.bodyHtml || null,
    };

    const { enqueued, jobId } = await enqueueNotification(payload, {
      delay,
      attempts: 3,
      backoff: { type: "exponential", delay: 3000 },
    });

    if (enqueued) {
      await Message.updateOne(
        { _id: reply._id },
        { $set: { jobId, status: delay ? "scheduled" : "queued" } }
      );
    }
  } catch (err) {
    await Message.updateOne(
      { _id: reply._id },
      { $set: { status: "failed", lastError: String(err) } }
    );
  }

  res.status(201).json({
    id: reply._id,
    shortId: reply.shortId,
    status: reply.status,
  });
};

exports.getThreadsById = async (req, res) => {
  const base = await Message.findById(req.params.id).lean();
  if (!base) return res.status(404).json({ error: "not_found" });

  const threadRootId = base.threadId || base._id;
  const messages = await Message.find({
    $or: [{ _id: threadRootId }, { threadId: threadRootId }],
  })
    .sort({ createdAt: 1 })
    .lean();

  res.json({ threadRootId, count: messages.length, messages });
};

exports.getEnums = async (_req, res) => {
  const tpls = await template
    .find({}, "key module type typeCode channel")
    .lean();

  // types = נגזר מהתבניות; מפתח ייחודי לפי module+code כדי למנוע כפילויות
  const types = [];
  const seen = new Set();

  for (const t of tpls) {
    if (!t.module) continue; // חייב מודול

    const code = t.typeCode || t.key; // קוד סוג הודעה
    const label = t.type || t.key; //טקסט לתצוגה
    const uniq = `${t.module}:${code}`;
    if (seen.has(uniq)) continue;
    seen.add(uniq);

    types.push({
      code,
      label,
      module: t.module,
      templateKey: t.key, // כדי שה-UI ידע לאיזו תבנית לרנדר
      channel: t.channel || "email",
    });
  }

  // modules = כל המודולים שמופיעים בפועל בתבניות; אם אין בכלל—תחזירו fallback
  const modulesFromTpls = Array.from(new Set(tpls.map((t) => t.module))).filter(
    Boolean
  );
  const modules = modulesFromTpls.length
    ? modulesFromTpls
    : ["therapists", "users", "video_calls", "group_calls", "site"];

  res.json({
    modules,
    channels: ["email", "sms", "in_app"], // קבועים/מנוהלים אחרת – לבחירתך
    types,
  });
};

exports.getTemplates = async (_req, res) => {
  const list = await template.find().sort({ updatedAt: -1 }).lean();
  res.json(list);
};

exports.postTemplates = async (req, res) => {
  const { key, title, body, channel, module, type, typeCode } = req.body;
  if (!key || !title || !body)
    return res.status(400).json({ error: "missing fields" });
  const doc = await template.findOneAndUpdate(
    { key },
    { key, title, body, channel, module, type, typeCode },
    { upsert: true, new: true }
  );
  res.status(201).json(doc);
};
//////////

exports.putTemplates = async (req, res) => {
  const doc = await template.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  if (!doc) return res.status(404).json({ error: "not_found" });
  res.json(doc);
};

exports.deleteTemplates = async (req, res) => {
  await template.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
};

exports.postTemplatesRender = async (req, res) => {
  const { templateKey, payload = {} } = req.body;
  const t = await template.findOne({ key: templateKey }).lean();
  if (!t) return res.status(404).json({ error: "template_not_found" });

  const titleStr = Handlebars.compile(t.title || "")(payload);
  const bodyStr = Handlebars.compile(t.body || "")(payload);
  const html =
    t.format === "mjml" || /^\s*<mjml[\s>]/i.test(bodyStr)
      ? require("mjml")(bodyStr, { validationLevel: "soft" }).html
      : bodyStr;

  res.json({ title: titleStr, bodyHtml: html });
};
//////////////

exports.getStatusById = async (req, res) => {
  const msg = await Message.findById(req.params.id).lean();
  if (!msg) return res.status(404).json({ error: "not_found" });
  res.json({
    id: msg._id,
    shortId: msg.shortId,
    status: msg.status,
    attempts: msg.attempts,
    lastError: msg.lastError || null,
    createdAt: msg.createdAt,
    updatedAt: msg.updatedAt,
    sendAt: msg.sendAt || null,
  });
};

exports.getStatusByShortId = async (req, res) => {
  const msg = await Message.findOne({ shortId: req.params.shortId }).lean();
  if (!msg) return res.status(404).json({ error: "not_found" });
  res.json({
    id: msg._id,
    shortId: msg.shortId,
    status: msg.status,
    attempts: msg.attempts,
    lastError: msg.lastError || null,
    createdAt: msg.createdAt,
    updatedAt: msg.updatedAt,
    sendAt: msg.sendAt || null,
  });
};

exports.getTemplatesByKey = async (req, res) => {
  const t = await template.findOne({ key: req.params.key }).lean();
  if (!t) return res.status(404).json({ error: "not_found" });
  res.json(t);
};

exports.getMetrics = async (_req, res) => {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
};
