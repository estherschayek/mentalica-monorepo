// // אני כותבת : לוגר ששולח ל-Loki (Grafana)
// const pino = require('pino');
// const pinoLoki = require('pino-loki');
// logger.info("✅ Logger initialized and sending to Loki");

// const logger = pino({   
//   level: process.env.LOG_LEVEL || 'info',
//   transport: {
//     target: 'pino-loki',
//     options: {
//       host: process.env.LOKI_HOST || 'http://localhost:3100',
//       labels: { service: 'notification-center' },
//     },
//   },
// });

// module.exports = logger;
const pino = require("pino");
const pinoLoki = require("pino-loki");

const logger = pino({
  level: process.env.LOG_LEVEL || "info",
  transport: {
    target: "pino-loki",
    options: {
      host: process.env.LOKI_HOST || "http://loki:3100",
      labels: { service: "notification-center" },
      batching: true,
      interval: 5,
    },
  },
});

logger.info("✅ Logger initialized and sending to Loki");
module.exports = logger;
