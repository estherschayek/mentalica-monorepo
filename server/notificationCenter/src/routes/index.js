// const express = require('express');
// const {emailQueue} = require('../queues/emailQueue');
// const router = express.Router();
// //משימה 4
// const { smsQueue } = require('../queues/smsQueue');
// const { pushQueue } = require('../queues/pushQueue');
// // ייבוא פונקציית לוג
// const { logToFile } = require("../utils/logger");
// // מסלול GET לבדיקה בסיסית
// router.get('/hello', (req, res) => {
//     res.json({message: 'Hello from Notification Center!'});
// });

// // מסלול POST לשליחת מייל
// router.post('/send-email', async (req, res) => {
//     const {to, subject, body} = req.body;//שולף את המייל מהבקשה
// await emailQueue.add('sendEmail', {to, subject, body});//מוסיף משימה לתור
// res.json({status:'queued',to});//מחזיר תשובה שהמשימה בתור 
// });
// //משימה 4
// // שליחת SMS
// router.post('/send-sms', async (req, res) => {
//   const { to, body } = req.body;
//   await smsQueue.add('send-sms', { to, body }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
//   res.json({ status: 'SMS queued' });
// });

// // שליחת Push
// router.post('/send-push', async (req, res) => {
//   const { deviceId, title, body } = req.body;
//   await pushQueue.add('send-push', { deviceId, title, body }, { attempts: 3, backoff: { type: 'exponential', delay: 5000 } });
//   res.json({ status: 'Push queued' });
// });


// module.exports = router;



const express = require("express");
const router = express.Router();

// ייבוא התורים
const { emailQueue } = require("../queues/emailQueue");
const { smsQueue } = require("../queues/smsQueue");
const { pushQueue } = require("../queues/pushQueue");

// ייבוא פונקציית לוג
const { logToFile } = require("../utils/logger.log/logger"); 

// מסלול GET לבדיקה בסיסית
router.get("/hello", (req, res) => {
  logToFile("👋 בקשת בדיקה ל- /hello התקבלה");
  res.json({ message: "Hello from Notification Center!" });
});

// שליחת מייל
router.post("/send-email", async (req, res) => {
  const { to, subject, body } = req.body;

  try {
    logToFile(`📧 מתקבלת בקשה לשליחת מייל אל: ${to}`);

    await emailQueue.add("sendEmail", { to, subject, body });
    logToFile(`✅ המייל הוסף בהצלחה לתור לשליחה אל ${to}`);

    res.json({ status: "queued", to });
  } catch (error) {
    logToFile(`❌ שגיאה בשליחת מייל אל ${to}: ${error.message}`);
    res.status(500).json({ error: "Failed to queue email" });
  }
});

// שליחת SMS
router.post("/send-sms", async (req, res) => {
  const { to, body } = req.body;

  try {
    logToFile(`📱 בקשה חדשה לשליחת SMS אל ${to}`);

    await smsQueue.add(
      "send-sms",
      { to, body },
      { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
    );

    logToFile(`✅ SMS נשלח לתור בהצלחה אל ${to}`);
    res.json({ status: "SMS queued" });
  } catch (error) {
    logToFile(`❌ שגיאה בשליחת SMS אל ${to}: ${error.message}`);
    res.status(500).json({ error: "Failed to queue SMS" });
  }
});

// שליחת Push
router.post("/send-push", async (req, res) => {
  const { deviceId, title, body } = req.body;

  try {
    logToFile(`📲 מתקבלת בקשה לשליחת Push ל-device ${deviceId}`);

    await pushQueue.add(
      "send-push",
      { deviceId, title, body },
      { attempts: 3, backoff: { type: "exponential", delay: 5000 } }
    );

    logToFile(`✅ ההודעת Push הוספה לתור בהצלחה עבור ${deviceId}`);
    res.json({ status: "Push queued" });
  } catch (error) {
    logToFile(`❌ שגיאה בשליחת Push ל-${deviceId}: ${error.message}`);
    res.status(500).json({ error: "Failed to queue push" });
  }
});

module.exports = router;
