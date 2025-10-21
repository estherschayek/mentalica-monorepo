const { Worker } = require('bullmq');
const { redisConfig, firebaseConfig } = require('../config');
const admin = require('firebase-admin');
const { failureQueue } = require('../queues/failureQueue');

if (!admin.apps.length) {
  const serviceAccount = require(firebaseConfig.serviceAccountPath);
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
}

const pushWorker = new Worker(
  'pushQueue',
  async job => {
    const { deviceId, title, body } = job.data;
    await admin.messaging().send({
      token: deviceId,
      notification: { title, body },
    });
    console.log('Push sent to', deviceId);
  },
  { connection: redisConfig }
);

pushWorker.on('failed', async (job, err) => {
  console.error('Push failed:', err.message);
  await failureQueue.add('failed-push', { data: job.data, error: err.message });
});
