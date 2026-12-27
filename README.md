# Todo list

A todo app with a React UI, an Express API, and MongoDB. Each account has its own tasks.

## Requirements

- Node.js
- MongoDB on port `27017`

## MongoDB

Start MongoDB before the app. One option:

```sh
docker run -d --name mongo -p 127.0.0.1:27017:27017 mongo:7
```

If that container already exists:

```sh
docker start mongo
```

## Run

```sh
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

The API listens on `http://127.0.0.1:3001`. Vite proxies `/api` to the API.

## Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | API host |
| `PORT` | `3001` | API port |
| `MONGO_URL` | `mongodb://127.0.0.1:27017` | MongoDB URL |
| `MONGODB_URI` | | MongoDB URL. Used before `MONGO_URL` when set |
| `MONGO_DB` | `react-express-mongodb-playground` | Database name |

## Features

- Sign in, create an account, and sign out
- Add, edit, complete, and delete tasks
- Optional note and due date
- Filter by all, open, or done
- Search by title or note
- Paginate 10 tasks per page
- Undo a delete for 5 seconds
- Clear completed tasks

Each signed-in user sees only their own tasks. The API seeds sample tasks for a demo account when that account has none.

## API

Auth uses an HttpOnly session cookie. Mutating requests also send the `X-CSRF-Token` header from `GET /api/auth/csrf`.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/auth/csrf` | Get a CSRF token |
| `GET` | `/api/auth/me` | Get the signed-in user |
| `POST` | `/api/auth/register` | Create an account and sign in |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/todos` | List the signed-in user's todos. Optional `?done=true`, `?done=false`, and `?q=` |
| `GET` | `/api/todos/:id` | Get one todo |
| `POST` | `/api/todos` | Create a todo |
| `PUT` | `/api/todos/:id` | Update a todo |
| `DELETE` | `/api/todos/:id` | Delete a todo and return restore data |
| `POST` | `/api/todos/:id/restore` | Restore a deleted todo |
| `DELETE` | `/api/todos/completed` | Delete every done todo |

A user has `id`, `name`, and `email`. A todo has `id`, `title`, `description`, `done`, and optional `dueDate`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the API and the UI |
| `npm run dev:api` | Start the API |
| `npm run dev:ui` | Start the UI |
| `npm run build` | Build the UI |
