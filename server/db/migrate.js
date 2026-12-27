import { getDb, getTodos, getUsers } from './client.js';

export async function ensureIndexes() {
  await getUsers().createIndex({ email: 1 }, { unique: true });
  await getDb().collection('sessions').createIndex({ tokenHash: 1 }, { unique: true });
  await getDb().collection('sessions').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await getTodos().createIndex({ userId: 1, position: 1 });
}

export async function dropUnusedCollections() {
  const collections = await getDb().listCollections({ name: 'courses' }).toArray();
  if (collections.length === 0) return;
  await getDb().collection('courses').drop();
}

export async function assignOrphanTodos() {
  const owner = await getUsers().findOne({ email: 'ada@example.com' });
  if (!owner) return;

  const orphans = await getTodos()
    .find({ userId: { $exists: false } })
    .sort({ position: 1, _id: 1 })
    .toArray();
  if (orphans.length === 0) return;

  const ownedCount = await getTodos().countDocuments({ userId: owner._id });
  if (ownedCount > 0) {
    await getTodos().deleteMany({ userId: { $exists: false } });
    return;
  }

  await Promise.all(
    orphans.map((doc, position) =>
      getTodos().updateOne(
        { _id: doc._id },
        { $set: { userId: owner._id, position } },
      ),
    ),
  );
}
