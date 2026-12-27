import { createApp } from './app.js';
import { config } from './config.js';
import { closeDb } from './db/client.js';
import { ensureReady } from './ready.js';

await ensureReady();

const app = createApp();
const server = app.listen(config.port, config.host, () => {
  console.log(`API http://${config.host}:${config.port}`);
});

async function shutdown(signal) {
  console.log(`Shutting down after ${signal}`);
  server.close(async () => {
    await closeDb();
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  shutdown('SIGINT');
});
process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});
