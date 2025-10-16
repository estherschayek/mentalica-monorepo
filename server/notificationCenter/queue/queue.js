// Manages the queue
const { Queue } = require("bullmq");
const IORedis = require("ioredis");

const REDIS_URL = process.env.REDIS_URL;

let notificationsQueue = null;

// reset the Queue only if there is connection to REDIS
function getNotificationsQueue() {
  if (!REDIS_URL) {
    return null; // מצב ללא redis – נדלג על דחיפה לתור
  }
  if (!notificationsQueue) {
    const connection = new IORedis(REDIS_URL, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false,
    });
    notificationsQueue = new Queue("notifications", { connection });
  }
  return notificationsQueue;
}

// A function that pushes a task to Redis queue
// payload - information to be transferred to the WORKER
// opts - Control options: delay, attempts, backoff.
async function enqueueNotification(payload, opts = {}) {
  const q = getNotificationsQueue();
  if (!q) {
    console.log("No REDIS_URL set – skipping enqueue. Payload:", payload);
    return { enqueued: false };
  }

  // create new job - named 'send'
  const job = await q.add("send", payload, {
    removeOnComplete: 1000,
    removeOnFail: 5000,
    attempts: opts.attempts ?? 3,
    backoff: opts.backoff ?? { type: "exponential", delay: 3000 }, // 3s, 6s, 12s...
    delay: opts.delay ?? 0,
  });

  return { enqueued: true, jobId: job.id };
}

module.exports = { getNotificationsQueue, enqueueNotification };
