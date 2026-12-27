import { getTodos } from './client.js';

export async function seedTodos() {
  const todos = getTodos();
  if ((await todos.countDocuments()) > 0) return;

  await todos.insertMany([
    {
      title: 'Buy milk',
      description: 'Two litres of oat milk.',
      done: false,
      dueDate: null,
      position: 0,
    },
    {
      title: 'Book dentist',
      description: 'Ask for a morning slot.',
      done: false,
      dueDate: '2026-12-30',
      position: 1,
    },
    {
      title: 'Water plants',
      description: '',
      done: true,
      dueDate: null,
      position: 2,
    },
    {
      title: 'Send invoice',
      description: 'Include the December hours.',
      done: false,
      dueDate: '2026-12-20',
      position: 3,
    },
    {
      title: 'Read chapter 3',
      description: 'Notes on forms and validation.',
      done: true,
      dueDate: null,
      position: 4,
    },
  ]);
}
