const { Queue } = require('bullmq');
const { redisConfig } = require('../config');
const logger = require('../logger/logger'); // ✅ הוספת הלוגר
let pushQueue;
try {
 pushQueue = new Queue('pushQueue', { connection: redisConfig });
    logger.info('✅ pushQueue initialized successfully');
} catch (error) {
    logger.error('❌ Failed to initialize pushQueue', { error: error.message });
}
module.exports = { pushQueue };

