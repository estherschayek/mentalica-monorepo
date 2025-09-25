// Saves a message in a Mongo database (messages collection).
// Puts the message in a Redis queue (BullMQ) with support for delay, attempts, backoff.
const enums = require("../src/models/enums");
const { Message } = require("../src/models/message");
const { enqueueNotification } = require("../queue/queue");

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

// GET /notification/dev/status/:id (זמני)
exports.getMessageStatusDev = async (req, res) => {
  try {
    const { Message } = require("../src/models/message");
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
