// Saves a message in a Mongo database (messages collection).
// Puts the message in a Redis queue (BullMQ) with support for delay, attempts, backoff.
const enums = require("../src/models/enums");
const { Message } = require("../src/models/message");
const { enqueueNotification } = require("../queue/queue");

// ===== In-memory templates registry (אפשר להחליף לקריאה מ-DB בהמשך) =====

// POST /notification/notifications
exports.createNotification = async (req, res) => {
  try {
    const data = req.body;

    // Basic required fields (channel, type,module) - if not - return 400
    if (!data?.channel)
      return res.status(400).json({ ok: false, error: "channel is required" });
    if (!data?.module)
      return res.status(400).json({ ok: false, error: "module is required" });
    if (!data?.type)
      return res.status(400).json({ ok: false, error: "type is required" });

    //Conversion to Numbers
    const delayMs = Number(data.delayMs) || 0;
    const attempts = data.attempts ?? 3;
    const backoffMs = data.backoffMs != null ? Number(data.backoffMs) : null;

    // 1) Save in Mongo
    const messageDoc = await Message.create({
      createdBy: data.createdBy || "system",
      therapistCode: data.therapistCode,
      userCode: data.userCode,
      direction: "outgoing",
      channel: data.channel,
      module: data.module,
      type: data.type,
      sender: "noreply@mentalica.com",
      toEmails: data.toEmails,
      toPhones: data.toPhones,
      recipients: data.recipients,
      title: data.title,
      content: data.content,
      templateId: data.templateId,
      payload: data.payload,
      status: "queued",
      priority: data.priority || "normal",
      meta: data.meta,
      sendAt: delayMs ? new Date(Date.now() + delayMs) : undefined,
    });

    // 2) Push to Queue (אם יש Redis)
    const enqueueResult = await enqueueNotification(
      {
        messageId: messageDoc._id.toString(),
        channel: messageDoc.channel,
        type: messageDoc.type,
        toEmails: messageDoc.toEmails,
        toPhones: messageDoc.toPhones,
        payload: messageDoc.payload,
        templateId: messageDoc.templateId,
      },
      {
        delay: delayMs,
        attempts,
        backoff:
          backoffMs != null
            ? { type: "fixed", delay: backoffMs }
            : { type: "exponential", delay: 3000 },
      }
    );

    return res.status(201).json({
      ok: true,
      id: messageDoc._id,
      enqueued: enqueueResult.enqueued,
      jobId: enqueueResult.jobId || null,
    });
  } catch (err) {
    console.error("createNotification error:", err);
    return res.status(400).json({ ok: false, error: err.message });
  }
};

// ====== STATUS: רשמי ======
///GET notifications/:id/status
exports.getMessageStatus = async (req, res) => {
  try {
    const doc = await Message.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ ok: false, error: "Not found" });

    res.json({
      ok: true,
      id: doc._id,
      status: doc.status,
      channel: doc.channel,
      module: doc.module,
      type: doc.type,
      createdAt: doc.createdAt,
      deliveredAt: doc.deliveredAt || null,
      readAt: doc.readAt || null,
    });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
};

// GET /notification/dev/status/:id (זמני)
exports.getMessageStatusDev = async (req, res) => {
  try {
    // const { Message } = require("../src/models/message");
    const doc = await Message.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ ok: false, error: "Not found" });

    res.json({
      ok: true,
      id: doc._id,
      status: doc.status,
      channel: doc.channel,
      module: doc.module,
      type: doc.type,
      createdAt: doc.createdAt,
      deliveredAt: doc.deliveredAt || null,
      readAt: doc.readAt || null,
    });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
};

// POST /notification/dev/create-message (זמני)
exports.createMessageDev = async (req, res) => {
  try {
    const doc = await Message.create({
      direction: "outgoing",
      channel: "email",
      module: "users",
      type: "reminder_user_session",
      userCode: "user_42",
      toEmails: ["test@example.com"],
      title: "תזכורת",
      content: "פגישה מחר ב-10:00",
    });
    res.json({ id: doc._id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
};

// POST /notification/_demo/status (זמני)
exports.demoStatus = (req, res) => {
  const gw = req.app.get("gateway"); //take from app
  if (gw && typeof gw.notifyStatus == "function") {
    const { messageId, status } = req.body || {};
    gw.notifyStatus(messageId || "demo-id", status || "queued");
  }
  res.json({ ok: true });
};

// GET /notification/health
exports.health = (req, res) => {
  res.json({
    ok: true,
    service: "notification-center",
    time: new Date().toISOString(),
  });
};

//הוספנו ראוט קריאה בלבד שמחזיר את כל ה־Enums ללקוח בפורמט JSON.
// מטרתו לאפשר ל־Frontend למשוך אוטומטית את הערכים החוקיים במקום לקודד אותם ידנית.
// כך, אם בעתיד מתווסף סוג הודעה או מודול חדש – ה־UI מתעדכן אוטומטית ללא שינוי קוד.
exports.helpRouter = (req, res) => {
  res.json({
    ok: true,
    enums: {
      Direction: enums.Direction,
      Channel: enums.Channel,
      ModuleCode: enums.ModuleCode,
      MessageKinds: enums.MessageKinds,
      TypesByModule: enums.TypesByModule,
    },
  });
};

// ====== Templates: preview ======
// POST /notification/meta/templates/render  { channel, templateId, payload, title? }
exports.renderTemplate = (req, res) => {
  try {
    const { templateId, payload = {}, title } = req.body || {};
    if (!templateId)
      return res
        .status(400)
        .json({ ok: false, error: "templateId is required" });
    const tpl = TEMPLATES.find((t) => t.id === templateId);
    if (!tpl)
      return res.status(404).json({ ok: false, error: "template not found" });

    // ולידציית requiredFields פשוטה (נתמכים key מקונן באמצעות a.b.c? כאן נשאיר פלט)
    if (Array.isArray(tpl.requiredFields) && tpl.requiredFields.length) {
      const missing = tpl.requiredFields.filter((k) => payload[k] == null);
      if (missing.length) {
        return res.status(400).json({
          ok: false,
          error: `Missing payload fields: ${missing.join(", ")}`,
        });
      }
    }

    const rendered = tpl.render({ title, payload });
    res.json({ ok: true, ...rendered });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
};

// ===== In-memory templates registry (אפשר להחליף לקריאה מ-DB בהמשך) =====
const TEMPLATES = [
  {
    id: "email.session_reminder.v1",
    name: "תזכורת פגישה - מייל",
    channel: "email",
    module: "users",
    type: "session_reminder",
    requiredFields: ["firstName", "when", "zoomUrl"],
    examplePayload: {
      firstName: "דנה",
      when: "מחר 10:00",
      zoomUrl: "https://...",
    },
    // renderer: פונקציה פשוטה; אפשר להחליף ל-handlebars, וכו'
    render: ({ title, payload }) => ({
      subject: title || "תזכורת פגישה",
      html: `<h2>שלום ${payload.firstName || ""}</h2><p>תזכורת לפגישה: ${
        payload.when || ""
      }</p><p><a href="${payload.zoomUrl || "#"}">קישור</a></p>`,
      text: `שלום ${payload.firstName || ""}\nתזכורת לפגישה: ${
        payload.when || ""
      }\n${payload.zoomUrl || ""}`,
    }),
  },
  {
    id: "push.session_reminder.v1",
    name: "תזכורת פגישה - Push",
    channel: "push",
    module: "users",
    type: "session_reminder",
    requiredFields: ["firstName", "when"],
    examplePayload: { firstName: "דוד", when: "היום 16:00" },
    render: ({ title, payload }) => ({
      text: `${title || "תזכורת"}: שלום ${payload.firstName || ""}, הפגישה ${
        payload.when || ""
      }`,
    }),
  },
];

// ====== ENUMS:רשמי======
exports.getEnums = (req, res) => {
  res.json({
    ok: true,
    enums: {
      Direction: enums.Direction,
      Channel: enums.Channel,
      ModuleCode: enums.ModuleCode,
      MessageKinds: enums.MessageKinds,
      TypesByModule: enums.TypesByModule,
    },
  });
};

// ====== Templates: list ======
// GET /notification/meta/templates?channel=&module=&type=
exports.listTemplates = (req, res) => {
  const { channel, module, type } = req.query || {};
  const out = TEMPLATES.filter(
    (t) =>
      (!channel || t.channel === String(channel)) &&
      (!module || t.module === String(module)) &&
      (!type || t.type === String(type))
  ).map((t) => ({
    id: t.id,
    name: t.name,
    channel: t.channel,
    module: t.module,
    type: t.type,
    requiredFields: t.requiredFields || [],
    examplePayload: t.examplePayload || {},
  }));
  res.json(out);
};

// ====== CANCEL (פשוט: סימון כ-archived אם טרם נשלח) ======
exports.cancelMessage = async (req, res) => {
  try {
    const doc = await Message.findById(req.params.id);
    if (!doc) return res.status(404).json({ ok: false, error: "Not found" });
    // לוגיקה עסקית: אם כבר נשלח/נכשל – אפשר להחליט מה מותר. כאן נסמן archived תמיד.
    doc.status = "archived";
    await doc.save();
    res.json({ ok: true, id: doc._id, status: doc.status });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
};

// ====== ARCHIVE ======
exports.archiveMessage = async (req, res) => {
  try {
    const doc = await Message.findByIdAndUpdate(
      req.params.id,
      { $set: { status: "archived" } },
      { new: true }
    ).lean();
    if (!doc) return res.status(404).json({ ok: false, error: "Not found" });
    res.json({ ok: true, id: doc._id, status: doc.status });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
};

// ====== RESEND ======
exports.resendMessage = async (req, res) => {
  try {
    const orig = await Message.findById(req.params.id).lean();
    if (!orig) return res.status(404).json({ ok: false, error: "Not found" });

    // יוצר מסמך חדש (clone) עם status=queued ומכניס לתור
    const clone = await Message.create({
      createdBy: orig.createdBy || "system",
      therapistCode: orig.therapistCode,
      userCode: orig.userCode,
      direction: "outgoing",
      channel: orig.channel,
      module: orig.module,
      type: orig.type,
      sender: orig.sender || "noreply@mentalica.com",
      toEmails: orig.toEmails,
      toPhones: orig.toPhones,
      recipients: orig.recipients,
      title: orig.title,
      content: orig.content,
      templateId: orig.templateId,
      payload: orig.payload,
      status: "queued",
      priority: orig.priority || "normal",
      meta: { ...orig.meta, resentFrom: String(orig._id) },
    });

    const enq = await enqueueNotification(
      {
        messageId: clone._id.toString(),
        channel: clone.channel,
        type: clone.type,
        toEmails: clone.toEmails,
        toPhones: clone.toPhones,
        payload: clone.payload,
        templateId: clone.templateId,
      },
      { delay: 0, attempts: 3, backoff: { type: "exponential", delay: 3000 } }
    );

    res.json({
      ok: true,
      id: clone._id,
      enqueued: enq.enqueued,
      jobId: enq.jobId || null,
    });
  } catch (e) {
    res.status(400).json({ ok: false, error: e.message });
  }
};
