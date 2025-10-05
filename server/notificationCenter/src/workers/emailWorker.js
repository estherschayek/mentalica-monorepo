const {Worker} = require('bullmq');
const {redisConfig, mailConfig} = require('../config');
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: mailConfig.host,
    port: mailConfig.port,
});
// יצירת emailWorker  שמאזין ל-emailQueue

const emailWorker  = new Worker('emailQueue', async job => {
    console.log(`I was assigned to send an email.`,job.data);

 // שולח את המייל בפועל (ל-MailHog)
    await transporter.sendMail({
        from: 'test@example.com',
        to: job.data.to,
        subject: job.data.subject,
        text: job.data.body,
    });
    console.log(`Email sent to ${job.data.to}`);
}, {connection: redisConfig});

// לוג של משימות שהושלמו
emailWorker.on('completed', job => {
    console.log(`Job with id ${job.id} has been completed`);
});

// לוג של שגיאות
emailWorker.on('failed', (job, err) => {
    console.log(`Job with id ${job.id} has failed with ${err.message}`);
});
