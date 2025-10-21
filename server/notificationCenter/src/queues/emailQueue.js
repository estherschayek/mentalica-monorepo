// Manages the queue
const { Queue } = require("bullmq");
const { redisConfig } = require("../config");
const IORedis = require("ioredis");

const REDIS_URL = process.env.REDIS_URL;
let emailQueueSingleton = null;

function buildConnection() {
  // עדיפות למחרוזת REDIS_URL אם קיימת
  if (REDIS_URL) {
    return new IORedis(REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
  }

  // אחרת, ננסה את redisConfig (host/port)
  if (redisConfig?.host && redisConfig?.port) {
    // BullMQ יודע לקבל גם אובייקט הגדרות חיבור (host/port)
    return {
      host: redisConfig.host,
      port: Number(redisConfig.port), // חשוב להמיר למספר
    };
  }

  // אין חיבור זמין
  return null;
}

function getEmailQueue() {
  if (emailQueueSingleton) return emailQueueSingleton;

  const connection = buildConnection();
  if (!connection) {
    console.warn(
      "No Redis connection (REDIS_URL or redisConfig.host/port) — queue disabled"
    );
    return null;
  }

  // חשוב: שם התור חייב להתאים לשם ב-Worker (emailQueue)
  emailQueueSingleton = new Queue("emailQueue", { connection });
  // emailQueueSingleton = new Queue("notifications", { connection });
  return emailQueueSingleton;
}

// דחיפת משימה לתור (ה־Worker יאזין ל-"emailQueue")
async function enqueueEmail(payload, opts = {}) {
  const q = getEmailQueue();
  if (!q) {
    console.log("Skipping enqueue (no Redis). Payload:", payload);
    return { enqueued: false };
  }

  const job = await q.add("send", payload, {
    removeOnComplete: 1000,
    removeOnFail: 5000,
    attempts: opts.attempts ?? 3,
    backoff: opts.backoff ?? { type: "exponential", delay: 3000 },
    delay: opts.delay ?? 0,
  });

  return { enqueued: true, jobId: job.id };
}

module.exports = { getEmailQueue, enqueueEmail };

// const { Queue } = require("bullmq");
// const { redisConfig } = require("../config");
// // יצירת תור בשם 'emailQueue' שמחובר ל-Redis
// const emailQueue = new Queue("emailQueue", { connection: redisConfig });
// module.exports = { emailQueue };
