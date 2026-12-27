const SESSION_COOKIE = 'session';
const CSRF_COOKIE = 'csrf';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export function readCookie(req, name) {
  const header = req.headers.cookie;
  if (!header) return '';

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    const key = part.slice(0, separator).trim();
    if (key !== name) continue;
    return decodeURIComponent(part.slice(separator + 1).trim());
  }

  return '';
}

export function readSessionToken(req) {
  return readCookie(req, SESSION_COOKIE);
}

export function readCsrfCookie(req) {
  return readCookie(req, CSRF_COOKIE);
}

export function setSessionCookie(res, token) {
  res.append(
    'Set-Cookie',
    cookie(SESSION_COOKIE, token, {
      httpOnly: true,
      maxAge: SESSION_MAX_AGE,
    }),
  );
}

export function clearSessionCookie(res) {
  res.append(
    'Set-Cookie',
    cookie(SESSION_COOKIE, '', { httpOnly: true, maxAge: 0 }),
  );
}

export function setCsrfCookie(res, token) {
  res.append(
    'Set-Cookie',
    cookie(CSRF_COOKIE, token, { httpOnly: true, maxAge: SESSION_MAX_AGE }),
  );
}

function cookie(name, value, { httpOnly, maxAge }) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (httpOnly) parts.push('HttpOnly');
  if (process.env.VERCEL === '1' || process.env.COOKIE_SECURE === '1') {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export { CSRF_COOKIE, SESSION_COOKIE, SESSION_MAX_AGE };
