import { Router } from 'express';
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

todosRouter.get('/', async (req, res) => {
  res.json(await listTodos(req.query));
});

todosRouter.post('/', async (req, res) => {
  const todo = await createTodo(parseTodo(req.body));
  res.status(201).json(todo);
});

todosRouter.delete('/completed', async (req, res) => {
  res.json(await clearCompleted());
});

todosRouter.get('/:id', async (req, res) => {
  res.json(await getTodo(req.params.id));
});

todosRouter.put('/:id', async (req, res) => {
  res.json(await updateTodo(req.params.id, parseTodo(req.body)));
});

todosRouter.delete('/:id', async (req, res) => {
  res.json(await deleteTodo(req.params.id));
});

todosRouter.post('/:id/restore', async (req, res) => {
  const todo = await restoreTodo(req.params.id, parseRestore(req.body));
  res.status(201).json(todo);
});
