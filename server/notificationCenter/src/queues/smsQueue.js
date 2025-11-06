const { Queue } = require('bullmq');
const { redisConfig } = require('../config');
const logger = require('../logger/logger'); // ✅ הוספת הלוגר
let smsQueue;
// תור חדש לערוץ ה-SMS
try {
 smsQueue = new Queue('smsQueue', { connection: redisConfig });
    logger.info('✅ smsQueue initialized successfully');
} catch (error) {
    logger.error('❌ Failed to initialize smsQueue', { error: error.message });
}

module.exports = { smsQueue };