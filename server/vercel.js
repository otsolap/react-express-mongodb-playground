import { createApp } from './app.js';

const app = createApp();

export default function handler(req, res) {
  restoreApiPath(req);
  return app(req, res);
}

export const config = {
  maxDuration: 30,
};

function restoreApiPath(req) {
  const original =
    req.headers['x-forwarded-uri'] ||
    req.headers['x-invoke-path'] ||
    req.headers['x-matched-path'];
  if (typeof original === 'string' && original.startsWith('/api')) {
    req.url = original;
  }
}
