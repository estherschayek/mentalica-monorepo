const { Worker } = require('bullmq');
const { redisConfig, twilioConfig } = require('../config');
const twilio = require('twilio')(twilioConfig.accountSid, twilioConfig.authToken);
const { failureQueue } = require('../queues/failureQueue');

const smsWorker = new Worker(
  'smsQueue',
  async job => {
    const { to, body } = job.data;
    const msg = await twilio.messages.create({
      body,
      from: twilioConfig.fromPhone,
      to,
    });
    console.log('SMS sent:', msg.sid);
  },
  { connection: redisConfig }
);

smsWorker.on('failed', async (job, err) => {
  console.error('SMS failed:', err.message);
  await failureQueue.add('failed-sms', { data: job.data, error: err.message });
});
