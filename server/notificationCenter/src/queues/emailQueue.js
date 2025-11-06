// Manages the queue
const { Queue } = require("bullmq");
const { redisConfig } = require("../config");
const IORedis = require("ioredis");
const logger = require("../logger/logger");

const REDIS_URL = process.env.REDIS_URL;
let emailQueueSingleton = null;

function buildConnection() {
  // עדיפות למחרוזת REDIS_URL אם קיימת
  try {
  if (REDIS_URL) {
   logger.info("[Queue] Building Redis connection from REDIS_URL");
    return new IORedis(REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
  }

  // אחרת, ננסה את redisConfig (host/port)
  if (redisConfig?.host && redisConfig?.port) {
    logger.info("[Queue] Building Redis connection from redisConfig", {
        host: redisConfig.host,
        port: redisConfig.port,
      });
    // BullMQ יודע לקבל גם אובייקט הגדרות חיבור (host/port)
    return {
      host: redisConfig.host,
      port: Number(redisConfig.port), // חשוב להמיר למספר
    };
  }
    logger.warn("[Queue] No Redis connection found (REDIS_URL or redisConfig missing)");
  // אין חיבור זמין
  return null;
}catch (err) {
    logger.error("[Queue] Failed to build Redis connection", { error: err.message });
    return null;
  }
}


function getEmailQueue() {
  if (emailQueueSingleton) return emailQueueSingleton;

  const connection = buildConnection();
  if (!connection) {
        logger.error("[Queue] Cannot create emailQueue – missing Redis connection");
    return null;
  }
try {
  // חשוב: שם התור חייב להתאים לשם ב-Worker (emailQueue)
  emailQueueSingleton = new Queue("emailQueue", { connection });
  logger.info("[Queue] emailQueue created successfully");
  // emailQueueSingleton = new Queue("notifications", { connection });
  return emailQueueSingleton;
}catch (err) {
    logger.error("[Queue] Failed to create emailQueue", { error: err.message });
    return null;
  }
}

// דחיפת משימה לתור (ה־Worker יאזין ל-"emailQueue")
async function enqueueEmail(payload, opts = {}) {
  try {
  const q = getEmailQueue();
  if (!q) {
      logger.warn("[Queue] Skipping enqueue — Redis not connected", { payload });
    return { enqueued: false };
  }
    logger.info("[Queue] Adding new job to queue", {
      payloadSummary: {
        channel: payload.channel,
        targetEmail: payload.targetEmail,
        module: payload.module,
      },
      delay: opts.delay || 0,
    });
  const job = await q.add("send", payload, {
    removeOnComplete: 1000,
    removeOnFail: 5000,
    attempts: opts.attempts ?? 3,
    backoff: opts.backoff ?? { type: "exponential", delay: 3000 },
    delay: opts.delay ?? 0,
  });

  logger.info("[Queue] Job successfully enqueued", { jobId: job.id });
    return { enqueued: true, jobId: job.id };
  } catch (err) {
    logger.error("[Queue] Failed to enqueue job", { error: err.message });
    return { enqueued: false, error: err.message };
  }
}

module.exports = { getEmailQueue, enqueueEmail };

// const { Queue } = require("bullmq");
// const { redisConfig } = require("../config");
// // יצירת תור בשם 'emailQueue' שמחובר ל-Redis
// const emailQueue = new Queue("emailQueue", { connection: redisConfig });
// module.exports = { emailQueue };
