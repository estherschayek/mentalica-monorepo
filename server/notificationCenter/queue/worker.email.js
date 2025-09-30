// sending email by SMTP, LOGS of processing
require("dotenv").config();
const { Worker } = require("bullmq");
const IORedis = require("ioredis");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");
const Handlebars = require("handlebars");
const mjml2html = require("mjml");
const Message = require("../src/models/message");
const Template = require("../src/models/template"); // מכיל גם format אופציונלי
const setupHandlebars = require("../src/templates/setupHandlebars");

const {
  REDIS_URL,
  MONGODB_URI,
  SMTP_HOST = "localhost",
  SMTP_PORT = "1025",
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
  // טרנספורט למייל (MailHog ב־dev)
  const transport = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: false,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  });

  //עבור דיבוג לראות שאכן מעובדות 5 הודעות כל פעם
  let inFlight = 0;

  await setupHandlebars(); // להירשם פעם אחת לפרוסס

  // עיבוד התור
  const worker = new Worker(
    "notifications",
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

      await transport.sendMail({
        from: SMTP_FROM,
        to,
        subject: subject || "(no subject)",
        html: html || "",
        text: "", // אופציונלי
      });

      // עדכון סטטוס
      msg.status = "sent";
      msg.deliveredAt = new Date();
      msg.attempts = (msg.attempts || 0) + 1;
      msg.lastError = undefined;
      await msg.save();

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

  worker.on("active", (job) => {
    inFlight++;
    console.log(`[active]  job=${job.id} inFlight=${inFlight}`);
  });

  worker.on("failed", (job, err) => {
    inFlight = Math.max(0, inFlight - 1);
    console.log(
      `[failed]  job=${job?.id} ${err?.message} inFlight=${inFlight}`
    );
  });

  worker.on("completed", (job, res) => {
    inFlight = Math.max(0, inFlight - 1);
    console.log(`[done]    job=${job.id} inFlight=${inFlight}`);
  });

  worker.on("error", (e) => console.error("[worker] error", e));
}

start().catch((e) => {
  console.error(e);
  process.exit(1);
});
