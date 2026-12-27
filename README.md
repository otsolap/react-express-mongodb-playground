# Todo list

A todo app with a React UI, an Express API, and MongoDB.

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
| `MONGO_DB` | `react-express-mongodb-playground` | Database name |

## Features

- Add, edit, complete, and delete tasks
- Optional note and due date
- Filter by all, open, or done
- Search by title or note
- Paginate 10 tasks per page
- Undo a delete for 5 seconds
- Clear completed tasks

The API seeds sample tasks when the `todos` collection is empty.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/todos` | List todos. Optional `?done=true`, `?done=false`, and `?q=` |
| `GET` | `/api/todos/:id` | Get one todo |
| `POST` | `/api/todos` | Create a todo |
| `PUT` | `/api/todos/:id` | Update a todo |
| `DELETE` | `/api/todos/:id` | Delete a todo and return restore data |
| `POST` | `/api/todos/:id/restore` | Restore a deleted todo |
| `DELETE` | `/api/todos/completed` | Delete every done todo |

A todo has `id`, `title`, `description`, `done`, and optional `dueDate`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the API and the UI |
| `npm run dev:api` | Start the API |
| `npm run dev:ui` | Start the UI |
