const {
  getStatusById,
  saveFeedback,
  updateNotificationStatus,
  getAllNotificationsService,
  getAllFeedbacksService,
} = require("../services/notificationService");

const mongoose = require("mongoose");
const { enqueueEmail } = require("../queues/emailQueue");

const { validationResult } = require("express-validator");
const { nanoid } = require("nanoid");
const Handlebars = require("handlebars");
const { register, metrics } = require("../metrics");

const Message = require("../models/message");
const template = require("../models/template");
const logger = require("../logger/logger"); // <-- הוספתי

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

async function createMessage(req, res) {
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

    ({ enqueued, jobId } = await enqueueEmail(payload, {
      delay, // שליחה מתוזמנת? BullMQ ידאג
      attempts: 3,
      backoff: { type: "exponential", delay: 3000 },
    }));

    if (enqueued) {
      await Message.updateOne(
        { _id: msg._id },
        { $set: { jobId, status: delay ? "scheduled" : "queued" } }
      );
      logger.info("[createMessage] Message enqueued successfully", {jobId,delay,});
      msg.status = delay ? "scheduled" : "queued"; // לסנכרון תשובה
      msg.jobId = jobId;
    } else {
      // אין REDIS_URL -> נשאר כ-scheduled (כבר ברירת מחדל), זה בסדר לשלב 3
    }
  } catch (err) {
    logger.error("[createMessage] Failed to enqueue message", {error: err.message,});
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
    logger.info("[createMessage] Finished successfully", {id: msg._id,status: msg.status,});
  res.status(201).json({
    id: msg._id,
    shortId: msg.shortId,
    status: msg.status,
    jobId: msg.jobId || null,
  });
}


async function getMessageById(req, res) {
  logger.debug("[getMessageById] Fetching message", { id: req.params.id });
  const msg = await Message.findById(req.params.id);
  if (!msg){
     logger.warn("[getMessageById] Message not found", { id: req.params.id });
     return res.status(404).json({ error: "not_found" });
  }
  res.json(msg);
}

async function getMessageByShortId(req, res) {
  const msg = await Message.findOne({ shortId: req.params.shortId });
  if (!msg) return res.status(404).json({ error: "not_found" });
  res.json(msg);
}

async function postReply(req, res) {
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

    const { enqueued, jobId } = await enqueueEmail(payload, {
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
}

async function getThreadsById(req, res) {
  const base = await Message.findById(req.params.id).lean();
  if (!base) return res.status(404).json({ error: "not_found" });

  const threadRootId = base.threadId || base._id;
  const messages = await Message.find({
    $or: [{ _id: threadRootId }, { threadId: threadRootId }],
  })
    .sort({ createdAt: 1 })
    .lean();

  res.json({ threadRootId, count: messages.length, messages });
}

async function getEnums(_req, res) {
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
}

async function getTemplates(_req, res) {
  const list = await template.find().sort({ updatedAt: -1 }).lean();
  res.json(list);
}

async function postTemplates(req, res) {
  const { key, title, body, channel, module, type, typeCode } = req.body;
  if (!key || !title || !body)
    return res.status(400).json({ error: "missing fields" });
  const doc = await template.findOneAndUpdate(
    { key },
    { key, title, body, channel, module, type, typeCode },
    { upsert: true, new: true }
  );
  res.status(201).json(doc);
}
//////////

async function putTemplates(req, res) {
  const doc = await template.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  if (!doc) return res.status(404).json({ error: "not_found" });
  res.json(doc);
}

async function deleteTemplates(req, res) {
  await template.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
}

async function postTemplatesRender(req, res) {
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
}
//////////////

async function getDetailsMsgById(req, res) {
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
}

async function getStatusByShortId(req, res) {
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
}

async function getTemplatesByKey(req, res) {
  const t = await template.findOne({ key: req.params.key }).lean();
  if (!t) return res.status(404).json({ error: "not_found" });
  res.json(t);
}

async function getMetrics(_req, res) {
  res.set("Content-Type", register.contentType);
  res.end(await register.metrics());
}

/////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////
/////////////////////////////////////////////////////////////

// פונקציה שמחזירה סטטוס של הודעה
// נקראת כשמגיע GET לכתובת /notifications/:id/status
async function getNotificationStatus(req, res) {
  try {
    logger.debug("[getNotificationStatus] Request received", {
      id: req.params.id,
    });
    // קורא את ה-id מה-URL
    const id = req.params.id;
    // שואל את ה-service מה הסטטוס של ההודעה
    const status = await getStatusById(id);
    logger.info("[getNotificationStatus] Status fetched successfully", {id,status,});
    return res.json({ id, status });
  } catch (error) {
logger.error("[getNotificationStatus] Error getting status", {error: error.message,});    
      return res.status(500).json({ error: "Internal Server Error" });
  }
}

// פונקציה שמקבלת משוב מהלקוח
// נקראת כשמגיע POST לכתובת /notifications/feedback
async function postFeedback(req, res) {
  try {
        logger.info("[postFeedback] Incoming feedback", { body: req.body });
    const feedback = req.body || {};

    // Accept both messageId and notificationId from client
    if (feedback.notificationId && !feedback.messageId) {
      feedback.messageId = feedback.notificationId;
    }

    // Basic input validation at controller level so service errors are mapped correctly
    const missing = [];
    if (!feedback.messageId) missing.push("messageId | notificationId");
    if (!feedback.role) missing.push("role");
    if (feedback.rating === undefined || feedback.rating === null)
      missing.push("rating");
    if (missing.length) {
      logger.warn("[postFeedback] Missing fields", { missing });
      return res.status(400).json({
        ok: false,
        error: "Missing required feedback fields: " + missing.join(", "),
      });
    }

    const saved = await saveFeedback(feedback);
        logger.info("[postFeedback] Feedback saved", { id: saved._id });
    return res.status(200).json({ ok: true, data: saved });
  } catch (error) {
     logger.error("[postFeedback] Error saving feedback", {
      error: error.message,
    });
    return res
      .status(500)
      .json({ ok: false, error: "Failed to save feedback" });
  }
}

// פונקציה שה-Worker יכול לקרוא לה (דרך Webhook) כדי לעדכן סטטוס של הודעה
async function webhookUpdateStatus(req, res) {
  try {
    logger.info("[webhookUpdateStatus] Received webhook update", {
      body: req.body,
    });
    const { notificationId, status } = req.body;

    if (!notificationId || !status) {
            logger.warn("[webhookUpdateStatus] Missing parameters");
         return res.status(400).json({ error: "notificationId and status are required" });
    }

    await updateNotificationStatus(notificationId, status);
        logger.info("[webhookUpdateStatus] Status updated", { notificationId, status });
    return res.json({ status: "updated" });
  } catch (error) {
      logger.error("[webhookUpdateStatus] Failed to update status", {error: error.message,});
        return res
      .status(500)
      .json({ error: "Failed to update notification status" });
  }
}

// מחזיר את כל ההודעות במסד הנתונים
const getAllNotifications = async (req, res) => {
  try {
        logger.debug("[getAllNotifications] Request received");
    // בדיקת חיבור למונגו
    if (mongoose.connection.readyState !== 1) {
      logger.error("[getAllNotifications] MongoDB not connected", {
        state: mongoose.connection.readyState,
      });
      return res.status(503).json({ error: "MongoDB not connected" });
    }
    const notifications = await getAllNotificationsService(); // מחזיר את כל ההודעות
        logger.info("[getAllNotifications] Notifications fetched", {count: notifications.length,});
    res.status(200).json(notifications);
  } catch (err) {
   logger.error("[getAllNotifications] Error fetching notifications", {
      error: err.message,
    });
    res.status(500).json({ error: err.message });
  }
};

//פןנקציה שמחזירה את כל המשובים
async function getAllFeedbacks(req, res) {
  try {
        logger.debug("[getAllFeedbacks] Fetching feedbacks");
    const feedbacks = await getAllFeedbacksService();
        logger.info("[getAllFeedbacks] Feedbacks fetched", {count: feedbacks.length,}); 
    res.status(200).json({ ok: true, data: feedbacks });
  } catch (error) {
logger.error("[getAllFeedbacks] Failed to get feedbacks", {
      error: error.message,
    });
        res.status(500).json({ ok: false, error: "Failed to get feedback list" });
  }
}

module.exports = {
  createMessage,
  getMessageById,
  getMessageByShortId,
  postReply,
  getThreadsById,
  getEnums,
  getTemplates,
  postTemplates,
  putTemplates,
  deleteTemplates,
  postTemplatesRender,
  getDetailsMsgById,
  getStatusByShortId,
  getTemplatesByKey,
  getMetrics,
  getNotificationStatus,
  postFeedback,
  webhookUpdateStatus,
  getAllNotifications,
  getAllFeedbacks,
};
