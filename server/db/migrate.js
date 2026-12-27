import { getDb, getSessions, getTodos, getUsers } from './client.js';

export async function ensureIndexes() {
  const sessions = getSessions();
  await getUsers().createIndex({ email: 1 }, { unique: true });
  await sessions.createIndex({ tokenHash: 1 }, { unique: true });
  await sessions.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await getTodos().createIndex({ userId: 1, position: 1 });
}

export async function dropUnusedCollections() {
  const db = getDb();
  const collections = await db.listCollections({ name: 'courses' }).toArray();
  if (collections.length === 0) return;
  await db.collection('courses').drop();
}

export async function assignOrphanTodos() {
  const owner = await getUsers().findOne({ email: 'ada@example.com' });
  if (!owner) return;

  const todos = getTodos();
  const orphans = await todos
    .find({ userId: { $exists: false } })
    .sort({ position: 1, _id: 1 })
    .toArray();
  if (orphans.length === 0) return;

  const ownedCount = await todos.countDocuments({ userId: owner._id });
  if (ownedCount > 0) {
    await todos.deleteMany({ userId: { $exists: false } });
    return;
  }

  await Promise.all(
    orphans.map((doc, position) =>
      todos.updateOne(
        { _id: doc._id },
        { $set: { userId: owner._id, position } },
      ),
    ),
  );
}
