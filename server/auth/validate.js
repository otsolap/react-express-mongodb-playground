import { badRequest } from '../http/errors.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseEmail(value) {
  const email = String(value ?? '').trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    throw badRequest('Enter an email address.');
  }
  return email;
}

export function parseName(value) {
  const name = String(value ?? '').trim();
  if (!name) throw badRequest('Enter a name.');
  if (name.length > 80) throw badRequest('Use 80 characters or fewer.');
  return name;
}

export function parsePassword(value, { creating = false } = {}) {
  const password = String(value ?? '');
  if (!password) throw badRequest('Enter a password.');
  if (password.length > 128) throw badRequest('Use 128 characters or fewer.');
  if (creating && password.length < 8) {
    throw badRequest('Use 8 characters or more.');
  }
  return password;
}

export function parseLogin(body) {
  return {
    email: parseEmail(body?.email),
    password: parsePassword(body?.password),
  };
}

export function parseRegister(body) {
  return {
    name: parseName(body?.name),
    email: parseEmail(body?.email),
    password: parsePassword(body?.password, { creating: true }),
  };
}
