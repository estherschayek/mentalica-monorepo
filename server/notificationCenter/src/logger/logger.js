
const pino = require("pino");
const pinoLoki = require("pino-loki");


const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: {
    target: "pino-loki",
    options: {
      host: process.env.LOKI_HOST || "http://loki:3100",
      labels: {
      service: "notification-center" ,
      hostname: require("os").hostname(),
    },
      batching: true,
      interval: 5,
    },
  },
});

logger.info("✅ Logger initialized and sending to Loki");
logger.info("Test log for Loki");

module.exports = logger;
