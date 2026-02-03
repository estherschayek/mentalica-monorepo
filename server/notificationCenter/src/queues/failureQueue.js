const { Queue } = require('bullmq');
const { redisConfig } = require('../config');
const logger = require('../logger/logger'); // ✅ הוספת הלוגר
let failureQueue;
try {
 failureQueue = new Queue('failureQueue', { connection: redisConfig });
  logger.info('✅ failureQueue initialized successfully');
} catch (error) {
  logger.error('❌ Failed to initialize failureQueue', { error: error.message });
}
module.exports = { failureQueue };
