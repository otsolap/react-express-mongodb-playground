import express from 'express';
import { rejectCrossSite } from './auth/middleware.js';
import { authRouter } from './auth/router.js';
import { errorHandler, notFoundHandler } from './http/errors.js';
import { ensureReady } from './ready.js';
import { todosRouter } from './todos/router.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'DENY');
    next();
  });
  app.use(rejectCrossSite);
  app.use(parseJson);
  app.use(async (req, res, next) => {
    try {
      await ensureReady();
      next();
    } catch (err) {
      next(err);
    }
  });
  app.use('/api/auth', authRouter);
  app.use('/api/todos', todosRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

function parseJson(req, res, next) {
  if (req.body !== undefined) {
    next();
    return;
  }
  express.json({ limit: '32kb' })(req, res, next);
}
