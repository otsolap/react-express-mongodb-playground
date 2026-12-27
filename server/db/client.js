import { MongoClient } from 'mongodb';
import { config } from '../config.js';

const client = new MongoClient(config.mongoUrl);
let db;
let todos;
let users;
let sessions;

export async function connectDb() {
  await client.connect();
  db = client.db(config.dbName);
  todos = db.collection('todos');
  users = db.collection('users');
  sessions = db.collection('sessions');
  return db;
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
  await client.close();
}
