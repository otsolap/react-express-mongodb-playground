import { Router } from 'express';
import { requireCsrf, requireUser } from '../auth/middleware.js';
import {
  clearCompleted,
  createTodo,
  deleteTodo,
  getTodo,
  listTodos,
  restoreTodo,
  updateTodo,
} from './service.js';
import { parseRestore, parseTodo } from './validate.js';

export const todosRouter = Router();

todosRouter.use(requireUser);
todosRouter.use(requireCsrf);

todosRouter.get('/', async (req, res) => {
  res.json(await listTodos(req.user._id, req.query));
});

todosRouter.post('/', async (req, res) => {
  const todo = await createTodo(req.user._id, parseTodo(req.body));
  res.status(201).json(todo);
});

todosRouter.delete('/completed', async (req, res) => {
  res.json(await clearCompleted(req.user._id));
});

todosRouter.get('/:id', async (req, res) => {
  res.json(await getTodo(req.user._id, req.params.id));
});

todosRouter.put('/:id', async (req, res) => {
  res.json(await updateTodo(req.user._id, req.params.id, parseTodo(req.body)));
});

todosRouter.delete('/:id', async (req, res) => {
  res.json(await deleteTodo(req.user._id, req.params.id));
});

todosRouter.post('/:id/restore', async (req, res) => {
  const todo = await restoreTodo(req.user._id, req.params.id, parseRestore(req.body));
  res.status(201).json(todo);
});
