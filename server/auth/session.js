import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { getSessions, getUsers } from '../db/client.js';
import {
  clearSessionCookie,
  readCsrfCookie,
  readSessionToken,
  SESSION_MAX_AGE,
  setCsrfCookie,
  setSessionCookie,
} from './cookies.js';

export function createToken() {
  return randomBytes(32).toString('base64url');
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

export function tokensMatch(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  if (a.length === 0 || a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function createSession(userId) {
  const token = createToken();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000);
  await getSessions().insertOne({
    tokenHash: hashToken(token),
    userId,
    expiresAt,
  });
  return token;
}

export async function deleteSession(token) {
  if (!token) return;
  await getSessions().deleteOne({ tokenHash: hashToken(token) });
}

export async function userFromRequest(req) {
  const token = readSessionToken(req);
  if (!token) return null;

  const session = await getSessions().findOne({ tokenHash: hashToken(token) });
  if (!session) return null;
  if (session.expiresAt <= new Date()) {
    await getSessions().deleteOne({ _id: session._id });
    return null;
  }

  return getUsers().findOne({ _id: session.userId });
}

export function issueCsrf(req, res) {
  const existing = readCsrfCookie(req);
  if (existing) return existing;

  const token = createToken();
  setCsrfCookie(res, token);
  return token;
}

export function rotateCsrf(res) {
  const token = createToken();
  setCsrfCookie(res, token);
  return token;
}

export async function startSession(res, userId) {
  const token = await createSession(userId);
  setSessionCookie(res, token);
  return rotateCsrf(res);
}

export async function endSession(req, res) {
  await deleteSession(readSessionToken(req));
  clearSessionCookie(res);
  return rotateCsrf(res);
}

export function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}
