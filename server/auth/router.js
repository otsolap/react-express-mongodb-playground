import { Router } from 'express';
import { getUsers } from '../db/client.js';
import { badRequest, HttpError } from '../http/errors.js';
import { requireCsrf } from './middleware.js';
import { hashPassword, hashPasswordOrDummy } from './password.js';
import {
  endSession,
  issueCsrf,
  serializeUser,
  startSession,
  userFromRequest,
} from './session.js';
import { parseLogin, parseRegister } from './validate.js';

export const authRouter = Router();

authRouter.get('/csrf', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ csrfToken: issueCsrf(req, res) });
});

authRouter.get('/me', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const user = await userFromRequest(req);
  if (!user) {
    res.status(401).json({ error: 'Sign in required.' });
    return;
  }
  res.json(serializeUser(user));
});

authRouter.post('/register', requireCsrf, async (req, res) => {
  const input = parseRegister(req.body);
  const users = getUsers();
  const existing = await users.findOne({ email: input.email });
  if (existing) throw new HttpError(409, 'That email is already registered.');

  const password = await hashPassword(input.password);
  let insertedId;
  try {
    const result = await users.insertOne({
      name: input.name,
      email: input.email,
      ...password,
      createdAt: new Date(),
    });
    insertedId = result.insertedId;
  } catch (err) {
    if (err?.code === 11000) {
      throw new HttpError(409, 'That email is already registered.');
    }
    throw err;
  }

  const user = await users.findOne({ _id: insertedId });
  const csrfToken = await startSession(res, user._id);
  res.status(201).json({ user: serializeUser(user), csrfToken });
});

authRouter.post('/login', requireCsrf, async (req, res) => {
  const input = parseLogin(req.body);
  const user = await getUsers().findOne({ email: input.email });
  const matches = await hashPasswordOrDummy(input.password, user);
  if (!user || !matches) throw badRequest('Email or password is wrong.');

  const csrfToken = await startSession(res, user._id);
  res.json({ user: serializeUser(user), csrfToken });
});

authRouter.post('/logout', requireCsrf, async (req, res) => {
  const csrfToken = await endSession(req, res);
  res.setHeader('Clear-Site-Data', '"cookies", "storage", "cache"');
  res.json({ csrfToken });
});
