#!/usr/bin/env node
const { MongoMemoryServer } = require('mongodb-memory-server');
const { spawn } = require('child_process');

async function start() {
  console.log('Starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  console.log('In-memory MongoDB running at', uri);

  // Spawn the trainer server process with MONGODB_URI in env
  const env = Object.assign({}, process.env, { MONGODB_URI: uri });
  const child = spawn(process.execPath, ['app.js'], { cwd: __dirname + '/..', env, stdio: 'inherit' });

  const cleanup = async () => {
    console.log('\nStopping trainer server and in-memory MongoDB...');
    try {
      child.kill('SIGINT');
    } catch (e) {}
    try {
      await mongod.stop();
      console.log('In-memory MongoDB stopped');
    } catch (e) {
      console.error('Error stopping in-memory MongoDB', e);
    }
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('exit', cleanup);
}

start().catch(err => {
  console.error('Failed to start in-memory MongoDB + server:', err);
  process.exit(1);
});
