import express from 'express';
import { errorHandler, notFoundHandler } from './http/errors.js';
import { todosRouter } from './todos/router.js';

export function createApp() {
  const app = express();

  app.use(express.json({ limit: '32kb' }));
  app.use('/api/todos', todosRouter);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
