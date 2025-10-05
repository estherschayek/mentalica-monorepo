//מאגד את כל ההגדרות
require('dotenv').config();
module.exports = {
    redisConfig: {
        host: process.env.REDIS_HOST,
        port: process.env.REDIS_PORT,
    },
    mailConfig:{
        host: process.env.MAIL_HOST,
        port: process.env.MAIL_PORT,
    }
};