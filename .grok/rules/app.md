# React todo list

## Commands

- Start MongoDB on `127.0.0.1:27017` before the app.
- Start the app with `npm run dev`. Open http://127.0.0.1:5173/.
- The API listens on http://127.0.0.1:3001/. Vite proxies `/api` to the API.
- `npm run dev:api` starts the API. `npm run dev:ui` starts the UI.

## Stack

- The UI is React 19 with Vite.
- The API is Express.
- Users, sessions, and todos are stored in MongoDB.
- Collections are `users`, `sessions`, and `todos`.
- The project is ES modules.

## Environment

`server/config.js` reads these variables:

- `HOST` — default `127.0.0.1`
- `PORT` — default `3001`
- `MONGO_URL` — default `mongodb://127.0.0.1:27017`
- `MONGODB_URI` — used before `MONGO_URL` when set
- `MONGO_DB` — default `react-express-mongodb-playground`

## Frontend

- `src/api/` — fetch helpers for `/api/auth` and `/api/todos`
- `src/hooks/` — `useAuth`, `useTodos`, `useTodoForm`, and `useDialog`
- `src/components/` — layout, auth form, todo form, list, dialog, and status messages
- `src/partials/` — skip link, header, field, password field, filter, search, todo item, and pager
- Keep related state in custom hooks. Keep API calls in `src/api/`.

## Backend

- `server/index.js` boots and shuts down the process.
- `server/app.js` builds the Express app.
- `server/config.js` holds env config.
- `server/auth/` — password hashing, sessions, cookies, and auth routes
- `server/todos/` — router, service, validation, and serialize
- `server/db/` — Mongo client, indexes, migration, and seed
- `server/http/` — HTTP errors
- API errors are JSON `{ error }`.
- Passwords are hashed with scrypt. The session token is stored as a hash.
- The session cookie is HttpOnly and SameSite=Lax.
- Mutating requests require the `X-CSRF-Token` header.
- Todo routes require a signed-in user and only return that user's todos.
- The API seeds demo users when those emails are missing.
- The API seeds sample todos when a demo user has none.
- On Vercel, demo seeding stays off unless `SEED_DEMO=1`.
- `api/index.js` and `api/[...path].js` export the Express app.

## Auth

A user has `id`, `name`, and `email`.

- `GET /api/auth/csrf` — CSRF token
- `GET /api/auth/me` — signed-in user
- `POST /api/auth/register` — create an account
- `POST /api/auth/login` — sign in
- `POST /api/auth/logout` — sign out

## Todos

A todo has `id`, `title`, `description`, `done`, and optional `dueDate`.

- Title is required and at most 120 characters.
- Description is optional and at most 280 characters.
- `dueDate` is an optional calendar date.

Features:

- Sign in, create an account, and sign out
- Add, edit, complete, and delete tasks
- Optional note and due date
- Filter by all, open, or done
- Search by title or note
- Paginate 10 tasks per page
- Undo a delete for 5 seconds
- Clear completed tasks

API:

- `GET /api/todos` — list. Optional `?done=true`, `?done=false`, and `?q=`
- `GET /api/todos/:id` — get one todo
- `POST /api/todos` — create a todo
- `PUT /api/todos/:id` — update a todo
- `DELETE /api/todos/:id` — delete a todo and return restore data
- `POST /api/todos/:id/restore` — restore a deleted todo
- `DELETE /api/todos/completed` — delete every done todo

## Styles

- Use the brand tokens in `src/styles/brand.css`.
- `src/styles.css` imports `src/styles/brand.css` and `src/styles/screens.css`.
- Headings use Hind Guntur. Body text uses Poppins.
- The page background is blue. The text is white.
- The primary action button is orange. The selected filter is teal.
