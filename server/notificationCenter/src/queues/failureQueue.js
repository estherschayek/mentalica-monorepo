const { Queue } = require('bullmq');
const { redisConfig } = require('../config');
const failureQueue = new Queue('failureQueue', { connection: redisConfig });
module.exports = { failureQueue };
