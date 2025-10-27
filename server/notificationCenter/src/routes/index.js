const express = require("express");
const router = express.Router();

// ייבוא התורים
const { emailQueue } = require("../queues/emailQueue");
const { smsQueue } = require("../queues/smsQueue");
const { pushQueue } = require("../queues/pushQueue");

// ייבוא פונקציית לוג
const { logToFile } = require("../utils/logger.log/logger"); 

// // מסלול GET לבדיקה בסיסית
// router.get("/hello", (req, res) => {
//   logToFile("👋 בקשת בדיקה ל- /hello התקבלה");
//   res.json({ message: "Hello from Notification Center!" });
// });

// // שליחת מייל
// router.post("/send-email", async (req, res) => {
//   const { to, subject, body } = req.body;

//   try {
//     logToFile(`📧 מתקבלת בקשה לשליחת מייל אל: ${to}`);

//     await emailQueue.add("sendEmail", { to, subject, body });
//     logToFile(`✅ המייל הוסף בהצלחה לתור לשליחה אל ${to}`);

//     res.json({ status: "queued", to });
//   } catch (error) {
//     logToFile(`❌ שגיאה בשליחת מייל אל ${to}: ${error.message}`);
//     res.status(500).json({ error: "Failed to queue email" });
//   }
// });

// // שליחת SMS
// router.post("/send-sms", async (req, res) => {
//   const { to, body } = req.body;

//   try {
//     logToFile(`📱 בקשה חדשה לשליחת SMS אל ${to}`);

//     await smsQueue.add(
//       "send-sms",
//       { to, body },
//       { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
//     );

//     logToFile(`✅ SMS נשלח לתור בהצלחה אל ${to}`);
//     res.json({ status: "SMS queued" });
//   } catch (error) {
//     logToFile(`❌ שגיאה בשליחת SMS אל ${to}: ${error.message}`);
//     res.status(500).json({ error: "Failed to queue SMS" });
//   }
// });

// // שליחת Push
// router.post("/send-push", async (req, res) => {
//   const { deviceId, title, body } = req.body;

//   try {
//     logToFile(`📲 מתקבלת בקשה לשליחת Push ל-device ${deviceId}`);

//     await pushQueue.add(
//       "send-push",
//       { deviceId, title, body },
//       { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
//     );

//     logToFile(`✅ ההודעת Push הוספה לתור בהצלחה עבור ${deviceId}`);
//     res.json({ status: "Push queued" });
//   } catch (error) {
//     logToFile(`❌ שגיאה בשליחת Push ל-${deviceId}: ${error.message}`);
//     res.status(500).json({ error: "Failed to queue push" });
//   }
// });

// module.exports = router;

// 📊 ייבוא prom-client למדידת ביצועים עבור Grafana/Prometheus
const client = require("prom-client");

// יצירת מדדים (Counters)
const messageCounter = new client.Counter({
  name: "notifications_sent_total",
  help: "Total number of notifications sent",
  labelNames: ["type", "status"],
});

const httpRequestDuration = new client.Histogram({
  name: "notification_request_duration_seconds",
  help: "Duration of notification processing in seconds",
  labelNames: ["type"],
  buckets: [0.1, 0.5, 1, 2, 5],
});

// ======================= ROUTES ======================= //

// מסלול GET לבדיקה בסיסית
router.get("/hello", (req, res) => {
  logToFile("👋 בקשת בדיקה ל- /hello התקבלה");
  res.json({ message: "Hello from Notification Center!" });
});

// ======================= EMAIL ======================= //
router.post("/send-email", async (req, res) => {
  const { to, subject, body } = req.body;
  const end = httpRequestDuration.startTimer({ type: "email" });

  try {
    logToFile(`📧 מתקבלת בקשה לשליחת מייל אל: ${to}`);

    await emailQueue.add("sendEmail", { to, subject, body });
    messageCounter.inc({ type: "email", status: "success" });
    end();
    logToFile(`✅ המייל הוסף בהצלחה לתור לשליחה אל ${to}`);

    res.json({ status: "queued", to });
  } catch (error) {
    messageCounter.inc({ type: "email", status: "failed" });
    end();
    logToFile(`❌ שגיאה בשליחת מייל אל ${to}: ${error.message}`);
    res.status(500).json({ error: "Failed to queue email" });
  }
});

// ======================= SMS ======================= //
router.post("/send-sms", async (req, res) => {
  const { to, body } = req.body;
  const end = httpRequestDuration.startTimer({ type: "sms" });

  try {
    logToFile(`📱 בקשה חדשה לשליחת SMS אל ${to}`);

    await smsQueue.add(
      "send-sms",
      { to, body },
      { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
    );

    messageCounter.inc({ type: "sms", status: "success" });
    end();
    logToFile(`✅ SMS נשלח לתור בהצלחה אל ${to}`);
    res.json({ status: "SMS queued" });
  } catch (error) {
    messageCounter.inc({ type: "sms", status: "failed" });
    end();
    logToFile(`❌ שגיאה בשליחת SMS אל ${to}: ${error.message}`);
    res.status(500).json({ error: "Failed to queue SMS" });
  }
});

// ======================= PUSH ======================= //
router.post("/send-push", async (req, res) => {
  const { deviceId, title, body } = req.body;
  const end = httpRequestDuration.startTimer({ type: "push" });

  try {
    logToFile(`📲 מתקבלת בקשה לשליחת Push ל-device ${deviceId}`);

    await pushQueue.add(
      "send-push",
      { deviceId, title, body },
      { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
    );

    messageCounter.inc({ type: "push", status: "success" });
    end();
    logToFile(`✅ ההודעת Push הוספה לתור בהצלחה עבור ${deviceId}`);
    res.json({ status: "Push queued" });
  } catch (error) {
    messageCounter.inc({ type: "push", status: "failed" });
    end();
    logToFile(`❌ שגיאה בשליחת Push ל-${deviceId}: ${error.message}`);
    res.status(500).json({ error: "Failed to queue push" });
  }
});

// ======================= METRICS ======================= //
// מסלול שמחזיר את כל המטריקות ל-Grafana/Prometheus
router.get("/metrics", async (req, res) => {
  try {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
  } catch (error) {
    res.status(500).end(error);
  }
});

module.exports = router;