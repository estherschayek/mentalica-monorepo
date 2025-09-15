const {Queue} = require('bullmq');
const {redisConfig} = require('../config');
// יצירת תור בשם 'emailQueue' שמחובר ל-Redis
const emailQueue = new Queue('emailQueue', {connection: redisConfig});
module.exports = {emailQueue};