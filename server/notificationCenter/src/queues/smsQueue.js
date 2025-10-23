const { Queue } = require('bullmq');
const { redisConfig } = require('../config');

// תור חדש לערוץ ה-SMS
const smsQueue = new Queue('smsQueue', { connection: redisConfig });

module.exports = { smsQueue };