import { createApp } from './app.js';
import { config } from './config.js';
import { closeDb, connectDb } from './db/client.js';
import { dropUnusedCollections } from './db/migrate.js';
import { seedTodos } from './db/seed.js';

await connectDb();
await dropUnusedCollections();
await seedTodos();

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
