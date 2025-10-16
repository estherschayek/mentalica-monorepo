// modoule metrics common to API/Worker
// return all the metrics in Prometheus format, by prom-client
const client = require("prom-client");

// רישום ייעודי, כדי שנוכל לחשוף אותו ב-/metrics
const register = new client.Registry();

// מדדי ברירת-מחדל של Node.js + process (עם prefix קריא)
client.collectDefaultMetrics({ register, prefix: "notif_" });

// ------- מדדים מותאמים אישית -------
// API: כמה הודעות נוצרו
const msgCreated = new client.Counter({
  name: "notif_messages_created_total",
  help: "Total messages created via API",
  labelNames: ["module", "channel", "typeCode"],
  registers: [register],
});

// API: כמה הודעות נכנסו לתור
const msgEnqueued = new client.Counter({
  name: "notif_messages_enqueued_total",
  help: "Total messages enqueued to Redis",
  labelNames: ["channel"],
  registers: [register],
});

// API: זמן יצירת הודעה (DB + קוד) ב־ms
const msgCreateDuration = new client.Histogram({
  name: "notif_message_create_duration_ms",
  help: "Duration of createMessage handler (ms)",
  labelNames: ["module", "channel", "typeCode"],
  buckets: [10, 50, 100, 250, 500, 1000, 2000, 5000],
  registers: [register],
});

// WORKER: עיבוד וורקרס
const workerProcessed = new client.Counter({
  name: "notif_worker_processed_total",
  help: "Jobs processed by worker",
  labelNames: ["channel", "result"], // result: success|failed
  registers: [register],
});

// WORKER: משך זמן העיבוד
const workerProcessDuration = new client.Histogram({
  name: "notif_worker_process_duration_ms",
  help: "Job processing duration (ms)",
  labelNames: ["channel"],
  buckets: [10, 50, 100, 250, 500, 1000, 2000, 5000, 15000],
  registers: [register],
});

// WORKER/QUEUE: מצבי תור עדכניים    gauge=מד
const queueJobsGauge = new client.Gauge({
  name: "notif_queue_jobs",
  help: "BullMQ job counts by state",
  labelNames: ["state"], // waiting|active|completed|failed|delayed|paused
  registers: [register],
});

// פונקציה לעדכן את ה-Gauges של התור (נקרא ב-Worker)  Gauges=מדים
async function pollQueueCounts(queue) {
  try {
    const c = await queue.getJobCounts(
      "waiting",
      "active",
      "completed",
      "failed",
      "delayed",
      "paused"
    );
    for (const [state, val] of Object.entries(c)) {
      queueJobsGauge.set({ state }, val || 0);
    }
  } catch (e) {}
}

module.exports = {
  register,
  metrics: {
    msgCreated,
    msgEnqueued,
    msgCreateDuration,
    workerProcessed,
    workerProcessDuration,
    queueJobsGauge,
    pollQueueCounts,
  },
};

// # UI של פרומתאוס: http://localhost:9090

// # ============================
// # שאילתות Prometheus נפוצות (דרך ה-API או ב-UI)
// # ============================

// p95 זמן עיבוד וורקרס (ms) מההיסטוגרמה
// histogram_quantile(0.95, sum by (le, channel) (rate(notif_worker_process_duration_ms_bucket[1m])))"

// קצב יצירת הודעות (API), פר דקה, לפי ערוץ
// sum by (channel) (rate(notif_messages_created_total[1m]))

// כמה עבודות ה־ Worker מעבד בדקה, לפי תוצאה
// sum by (result) (rate(notif_worker_processed_total[1m]))

// אחוז שגיאות (Fail Rate) ב־5 דק׳
// 100 * sum(rate(notif_worker_processed_total{result="failed"}[5m]))
//   / sum(rate(notif_worker_processed_total[5m]))

// עומק/מצב התור כרגע
// notif_queue_jobs

// כמה ממתינות
// notif_queue_jobs{state="waiting"}
