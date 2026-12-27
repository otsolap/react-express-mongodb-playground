import { hashPassword } from '../auth/password.js';
import { getTodos, getUsers } from './client.js';

export const SEED_USERS = [
  {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'todo-demo-1',
    todos: [
      {
        title: 'Buy milk',
        description: 'Two litres of oat milk.',
        done: false,
        dueDate: null,
      },
      {
        title: 'Book dentist',
        description: 'Ask for a morning slot.',
        done: false,
        dueDate: '2026-12-30',
      },
      {
        title: 'Water plants',
        description: '',
        done: true,
        dueDate: null,
      },
      {
        title: 'Send invoice',
        description: 'Include the December hours.',
        done: false,
        dueDate: '2026-12-20',
      },
      {
        title: 'Read chapter 3',
        description: 'Notes on forms and validation.',
        done: true,
        dueDate: null,
      },
    ],
  },
  {
    name: 'Grace Hopper',
    email: 'grace@example.com',
    password: 'todo-demo-2',
    todos: [
      {
        title: 'Review pull request',
        description: 'Check the auth routes.',
        done: false,
        dueDate: null,
      },
      {
        title: 'Write release notes',
        description: '',
        done: false,
        dueDate: '2026-12-31',
      },
      {
        title: 'Ship the compiler notes',
        description: 'Already sent.',
        done: true,
        dueDate: null,
      },
    ],
  },
];

function shouldSeedDemo() {
  if (process.env.SEED_DEMO === '1') return true;
  if (process.env.SEED_DEMO === '0') return false;
  return process.env.VERCEL !== '1';
}

export async function seedUsers() {
  if (!shouldSeedDemo()) return;

  const users = getUsers();

  for (const seed of SEED_USERS) {
    const existing = await users.findOne({ email: seed.email });
    if (existing) continue;

    const password = await hashPassword(seed.password);
    await users.insertOne({
      name: seed.name,
      email: seed.email,
      ...password,
      createdAt: new Date(),
    });
  }
}

export async function seedTodos() {
  if (!shouldSeedDemo()) return;

  const users = getUsers();
  const todos = getTodos();

  for (const seed of SEED_USERS) {
    const user = await users.findOne({ email: seed.email });
    if (!user) continue;
    if ((await todos.countDocuments({ userId: user._id })) > 0) continue;

    await todos.insertMany(
      seed.todos.map((todo, position) => ({
        ...todo,
        userId: user._id,
        position,
      })),
    );
  }
}
