import { MongoClient } from 'mongodb';
import { config } from '../config.js';

const client = new MongoClient(config.mongoUrl);
let db;
let todos;

export async function connectDb() {
  await client.connect();
  db = client.db(config.dbName);
  todos = db.collection('todos');
  return todos;
}

export function getDb() {
  if (!db) {
    throw new Error('Database is not connected.');
  }
  return db;
}

export function getTodos() {
  if (!todos) {
    throw new Error('Database is not connected.');
  }
  return todos;
}

export async function closeDb() {
  await client.close();
}
