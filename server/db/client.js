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

function requireConnected(value) {
  if (!value) {
    throw new Error('Database is not connected.');
  }
  return value;
}

function clearConnection() {
  client = null;
  connecting = null;
  db = undefined;
  todos = undefined;
  users = undefined;
  sessions = undefined;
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
    clearConnection();
    throw err;
  }
}

export function getDb() {
  return requireConnected(db);
}

export function getTodos() {
  return requireConnected(todos);
}

export function getUsers() {
  return requireConnected(users);
}

export function getSessions() {
  return requireConnected(sessions);
}

export async function closeDb() {
  if (!client) return;
  await client.close();
  clearConnection();
}
