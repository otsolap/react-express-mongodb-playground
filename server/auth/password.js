import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, KEY_LENGTH);
  return {
    passwordSalt: salt.toString('base64'),
    passwordHash: hash.toString('base64'),
  };
}

export async function passwordMatches(password, user) {
  const salt = Buffer.from(user.passwordSalt, 'base64');
  const expected = Buffer.from(user.passwordHash, 'base64');
  const actual = await scryptAsync(password, salt, expected.length);
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
}

export async function hashPasswordOrDummy(password, user) {
  if (user) return passwordMatches(password, user);
  await hashPassword(password);
  return false;
}
