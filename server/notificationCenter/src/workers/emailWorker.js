// sending email by SMTP, LOGS of processing
require("dotenv").config();
const { redisConfig, mailConfig } = require("../config");
const { Worker } = require("bullmq");
const IORedis = require("ioredis");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const Handlebars = require("handlebars");
const mjml2html = require("mjml");
const Message = require("../models/message");
const Template = require("../models/template"); // מכיל גם format אופציונלי
const setupHandlebars = require("../templates/setupHandlebars");
const http = require("http");
const { register, metrics } = require("../metrics");

const STATES = [
  "waiting",
  "active",
  "completed",
  "failed",
  "delayed",
  "paused",
];

// אתחול סדרות המדדים כדי שלא יהיו ריקות גם לפני הדגימה הראשונה
STATES.forEach((s) => metrics.queueJobsGauge.set({ state: s }, 0));

async function updateQueueCounts(queue) {
  try {
    const c = await queue.getJobCounts(...STATES);
    metrics.queueJobsGauge.set({ state: "waiting" }, c.waiting || 0);
    metrics.queueJobsGauge.set({ state: "active" }, c.active || 0);
    metrics.queueJobsGauge.set({ state: "completed" }, c.completed || 0);
    metrics.queueJobsGauge.set({ state: "failed" }, c.failed || 0);
    metrics.queueJobsGauge.set({ state: "delayed" }, c.delayed || 0);
    metrics.queueJobsGauge.set({ state: "paused" }, c.paused || 0);
    // console.log('[metrics] queue counts:', c);  // אופציונלי לדיבוג
  } catch (e) {
    // עדיף לא להכשיל worker בגלל מדדים
  }
}

const {
  REDIS_URL,
  MONGODB_URI,
  SMTP_USER,
  SMTP_PASS,
  SMTP_FROM = "noreply@mentalica.com",
} = process.env;

if (!REDIS_URL) {
  console.error("Missing REDIS_URL");
  process.exit(1);
}

async function start() {
  //Mongo
  await mongoose.connect(MONGODB_URI);
  console.log("[worker] connected mongo");

  // Redis connection for BullMQ
  const connection = new IORedis(process.env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
  });

  const { Queue } = require("bullmq"); //metrics
  const queue = new Queue("emailQueue", { connection }); //metrics
  //דגימה תקופתית + קריאה ראשונה     //metrics
  setInterval(() => updateQueueCounts(queue), 5000).unref();
  updateQueueCounts(queue);

  // טרנספורט למייל (MailHog ב־dev)
  const transport = nodemailer.createTransport({
    host: mailConfig.host,
    port: mailConfig.port,
    secure: false,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });

  //עבור דיבוג לראות שאכן מעובדות 5 הודעות כל פעם
  let inFlight = 0;

  await setupHandlebars(); // להירשם פעם אחת לפרוסס

  // עיבוד התור
  const worker = new Worker(
    "emailQueue",
    async (job) => {
      // job.name === 'send'
      const { messageId } = job.data || {};
      if (!messageId) return;

      const msg = await Message.findById(messageId);
      if (!msg) return;

      if (msg.channel !== "email") {
        // בשלב זה מטפל רק במייל
        return;
      }

      // אם אין snapshot – מרנדרים מתבנית
      let subject = msg.title || "";
      let html = msg.bodyHtml || "";
      if (!html || !subject) {
        const t = await Template.findOne({ key: msg.templateKey }).lean();
        if (t) {
          // 1) Handlebars -> string (יכול להיות MJML או HTML)
          const ctx = msg.payload || {};
          const rendered = {
            title: Handlebars.compile(t.title || "")(ctx),
            body: Handlebars.compile(t.body || "")(ctx),
          };

          // 2) MJML → HTML אם הגוף מתחיל ב-<mjml> או template.format === 'mjml'
          if (t.format === "mjml" || /^\s*<mjml[\s>]/i.test(rendered.body)) {
            html = mjml2html(rendered.body, { validationLevel: "soft" }).html;
          } else {
            html = rendered.body;
          }
          subject = rendered.title;
        }
      }

      // שליחה
      const to = msg.targetEmail;
      if (!to) throw new Error("targetEmail is required for channel=email");

      job.__startTs = Date.now();
      await transport.sendMail({
        from: SMTP_FROM,
        to: to, //זה ה-targetEmail של ההודעה
        subject: subject || "(no subject)",
        html: html || "",
        // text: "", // אופציונלי
        text: "" || job.data.body, // אופציונלי
        // from: 'test@example.com',
        // to: job.data.to,
        // subject: job.data.subject,
        // text: job.data.body,
      });

      // עדכון סטטוס
      msg.status = "sent";
      msg.deliveredAt = new Date();
      msg.attempts = (msg.attempts || 0) + 1;
      msg.lastError = undefined;
      await msg.save();

      // עדכון סטטוס ההודעה אחרי שליחה---
      if (job.data.notificationId) {
        await updateNotificationStatus(job.data.notificationId, "SENT");
      }

      // לבדיקה: השהיה מלאכותית כדי לראות במפורש מקביליות
      try {
        await new Promise((r) => setTimeout(r, 3000));
      } finally {
      }

      return { ok: true };
    },
    {
      connection,
      concurrency: 5,
    }
  );

  // שרת HTTP מינימלי ל-/metrics, כדי ש-Prometheus יגרד מהוורקר ישירות    //metrics
  const METRICS_PORT = process.env.METRICS_PORT || 9101;
  http
    .createServer(async (req, res) => {
      if (req.url === "/metrics") {
        res.setHeader("Content-Type", register.contentType);
        res.end(await register.metrics());
      } else {
        res.statusCode = 404;
        res.end("Not Found");
      }
    })
    .listen(METRICS_PORT, () => {
      console.log(`[worker] metrics listening on :${METRICS_PORT}`);
    });

  worker.on("active", (job) => {
    inFlight++;
    console.log(`[active]  job=${job.id} inFlight=${inFlight}`);
  });

  worker.on("failed", (job, err) => {
    inFlight = Math.max(0, inFlight - 1);
    console.log(
      `[failed]  job=${job?.id} ${err?.message} inFlight=${inFlight}`
    );
    //metrics  עיבוד וורקרים
    metrics.workerProcessed.inc({
      channel: job?.data?.channel || "email",
      result: "failed",
    });
    //משך העיבוד
    if (job?.__startTs) {
      metrics.workerProcessDuration.observe(
        { channel: job.data.channel || "email" },
        Date.now() - job.__startTs
      );
    }
  });

  worker.on("completed", (job, res) => {
    inFlight = Math.max(0, inFlight - 1);
    console.log(`[done]    job=${job.id} inFlight=${inFlight}`);
    //metrics  עיבוד וורקרים
    metrics.workerProcessed.inc({
      channel: job.data.channel || "email",
      result: "success",
    });
    //משך העיבוד
    if (job.__startTs) {
      metrics.workerProcessDuration.observe(
        { channel: job.data.channel || "email" },
        Date.now() - job.__startTs
      );
    }
  });

  worker.on("error", (e) => console.error("[worker] error", e));
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});

// const {Worker} = require('bullmq');
// const {redisConfig, mailConfig} = require('../config');
// const nodemailer = require('nodemailer');
// // הוספנו את updateNotificationStatus כדי שה-Worker יוכל לעדכן סטטוס---
// const nodemailer = require('nodemailer');

// const transporter = nodemailer.createTransport({
//     host: mailConfig.host,
//     port: mailConfig.port,
// });
// // יצירת emailWorker  שמאזין ל-emailQueue

// const emailWorker  = new Worker('emailQueue', async job => {
//     console.log(`I was assigned to send an email.`,job.data);

//  // שולח את המייל בפועל (ל-MailHog)
//     await transporter.sendMail({
//         from: 'test@example.com',
//         to: job.data.to,
//         subject: job.data.subject,
//         text: job.data.body,
//     });
//     console.log(`Email sent to ${job.data.to}`);
//       // עדכון סטטוס ההודעה אחרי שליחה---
//     if(job.data.notificationId){
//         await updateNotificationStatus(job.data.notificationId, 'SENT');
//     }
// }, {connection: redisConfig});

// // לוג של משימות שהושלמו
// emailWorker.on('completed', job => {
//     console.log(`Job with id ${job.id} has been completed`);
// });

// // לוג של שגיאות
// emailWorker.on('failed', (job, err) => {
//     console.log(`Job with id ${job.id} has failed with ${err.message}`);
// });
