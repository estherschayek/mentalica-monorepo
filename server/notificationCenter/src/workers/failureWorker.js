const { Worker } = require('bullmq');
const { redisConfig } = require('../config');

const failureWorker = new Worker(
  'failureQueue',
  async job => {
    console.warn('Failed job logged:', job.data);
  },
  { connection: redisConfig }
);
