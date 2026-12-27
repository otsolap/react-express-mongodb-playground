import { getDb } from './client.js';

export async function dropUnusedCollections() {
  const collections = await getDb().listCollections({ name: 'courses' }).toArray();
  if (collections.length === 0) return;
  await getDb().collection('courses').drop();
}
