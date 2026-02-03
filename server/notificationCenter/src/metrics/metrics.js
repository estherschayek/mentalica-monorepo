// const client = require('prom-client');

// const register = new client.Registry();
// client.collectDefaultMetrics({ register });

// // מדדים
// const msgCreateDuration = new client.Histogram({
//   name: 'notification_msg_create_duration_seconds',
//   help: 'Duration of message creation in seconds',
//   labelNames: ['module', 'channel', 'typeCode'],
// });
// register.registerMetric(msgCreateDuration);

// const msgCreated = new client.Counter({
//   name: 'notification_msg_created_total',
//   help: 'Total number of messages created',
//   labelNames: ['module', 'channel', 'typeCode'],
// });
// register.registerMetric(msgCreated);

// const msgEnqueued = new client.Counter({
//   name: 'notification_msg_enqueued_total',
//   help: 'Total number of messages enqueued',
//   labelNames: ['channel'],
// });
// register.registerMetric(msgEnqueued);

// module.exports = { register, metrics: { msgCreateDuration, msgCreated, msgEnqueued } };
const client = require('prom-client');

const register = new client.Registry();

const jobsInQueue = new client.Gauge({
  name: 'notif_queue_jobs',
  help: 'Number of jobs waiting in queue'
});

const processedJobs = new client.Counter({
  name: 'notif_worker_processed_total',
  help: 'Total number of processed jobs',
  labelNames: ['result']
});

register.registerMetric(jobsInQueue);
register.registerMetric(processedJobs);

module.exports = { register, jobsInQueue, processedJobs };
