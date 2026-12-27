import { connectDb } from './db/client.js';
import {
  assignOrphanTodos,
  dropUnusedCollections,
  ensureIndexes,
} from './db/migrate.js';
import { seedTodos, seedUsers } from './db/seed.js';

let ready;

export function ensureReady() {
  if (!ready) {
    ready = boot().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

async function boot() {
  await connectDb();
  await dropUnusedCollections();
  await ensureIndexes();
  await seedUsers();
  await assignOrphanTodos();
  await seedTodos();
}
