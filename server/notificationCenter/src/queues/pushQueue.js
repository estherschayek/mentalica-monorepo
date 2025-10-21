const { Queue } = require('bullmq');
const { redisConfig } = require('../config');
const pushQueue = new Queue('pushQueue', { connection: redisConfig });
module.exports = { pushQueue };

