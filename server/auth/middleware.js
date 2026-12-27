import { forbidden, unauthorized } from '../http/errors.js';
import { readCsrfCookie } from './cookies.js';
import { tokensMatch, userFromRequest } from './session.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const ALLOWED_FETCH_SITES = new Set(['same-origin', 'same-site', 'none']);

export function rejectCrossSite(req, res, next) {
  res.setHeader('Vary', 'Sec-Fetch-Dest, Sec-Fetch-Mode, Sec-Fetch-Site');
  const site = req.get('Sec-Fetch-Site');
  if (!site || ALLOWED_FETCH_SITES.has(site)) {
    next();
    return;
  }
  next(forbidden('Request is not allowed.'));
}

export function requireCsrf(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const cookie = readCsrfCookie(req);
  const header = req.get('X-CSRF-Token') || '';
  if (!tokensMatch(cookie, header)) {
    next(forbidden('Request is not allowed.'));
    return;
  }
  next();
}

export async function requireUser(req, res, next) {
  const user = await userFromRequest(req);
  if (!user) {
    next(unauthorized('Sign in required.'));
    return;
  }
  req.user = user;
  next();
}
