import { MongoClient } from 'mongodb';
import { config } from '../config.js';

let client;
let connecting;
let db;
let todos;
let users;
let sessions;

function mongoUrl() {
  if (
    process.env.VERCEL === '1' &&
    !process.env.MONGODB_URI &&
    !process.env.MONGO_URL
  ) {
    throw new Error('MONGODB_URI is not set.');
  }
  return config.mongoUrl;
}

export async function connectDb() {
  if (db) return db;

  if (!connecting) {
    connecting = (async () => {
      client = new MongoClient(mongoUrl());
      await client.connect();
      db = client.db(config.dbName);
      todos = db.collection('todos');
      users = db.collection('users');
      sessions = db.collection('sessions');
      return db;
    })();
  }

  try {
    return await connecting;
  } catch (err) {
    connecting = null;
    client = null;
    db = undefined;
    todos = undefined;
    users = undefined;
    sessions = undefined;
    throw err;
  }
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

export function getUsers() {
  if (!users) {
    throw new Error('Database is not connected.');
  }
  return users;
}

export function getSessions() {
  if (!sessions) {
    throw new Error('Database is not connected.');
  }
  return sessions;
}

export async function closeDb() {
  if (!client) return;
  await client.close();
  client = null;
  connecting = null;
  db = undefined;
  todos = undefined;
  users = undefined;
  sessions = undefined;
}
