# TaskFlow Backend

This folder contains the Express API for TaskFlow. Express receives requests from the React app, Mongoose talks to MongoDB, and MongoDB keeps tasks saved when the server restarts.

## 1. Install the backend packages

Install Node.js, then open a terminal in the TaskFlow repository and run:

```powershell
npm --prefix backend install
```

This installs Express, CORS, dotenv, and Mongoose from `package.json`. Mongoose is the library this backend uses to describe task documents and read/write them in MongoDB.

## 2. Set up MongoDB

Choose either a local database or MongoDB Atlas:

- **Local MongoDB:** Install MongoDB Community Server for your operating system and start the MongoDB service. The example connection address expects MongoDB to be running on this computer at its default port, `27017`. MongoDB Compass is optional and gives you a visual way to inspect saved tasks.
- **MongoDB Atlas:** Create a cluster, add a database user, and allow your computer's IP address in Network Access. Copy the application's connection string from Atlas. Replace its username, password, and cluster placeholders with your own values. If a password contains special characters, URL-encode them.

## 3. Configure the connection

Copy the example environment file:

```powershell
Copy-Item backend\.env.example backend\.env
```

The example file contains:

```text
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
```

For Atlas, replace `MONGO_URI` with your Atlas connection string and include `taskflow` as the database name. Keep `.env` on your computer: it is ignored by Git. Never commit your real database username, password, or connection string. `.env.example` is safe to share because it contains only a local development address.

## 4. Start the server

With MongoDB running and `.env` configured, start the API:

```powershell
npm --prefix backend start
```

The server connects to MongoDB before it starts accepting requests. For development, run `npm --prefix backend run dev` to restart the server when source files change. Visit `http://localhost:5000/` to see the server's status message.

## 5. Task API

All task routes start with `http://localhost:5000/api/tasks`.

| Method | URL | Purpose |
| --- | --- | --- |
| GET | `/api/tasks` | List all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update one or more task fields |
| DELETE | `/api/tasks/:id` | Delete a task |

Example requests use `curl.exe` in PowerShell:

```powershell
curl.exe http://localhost:5000/api/tasks
curl.exe -X POST http://localhost:5000/api/tasks -H "Content-Type: application/json" -d '{"title":"Plan the week","description":"List the important tasks"}'
```

Copy the `_id` returned by the create request into `$taskId`:

```powershell
$taskId = "paste-the-id-from-the-create-response"
curl.exe -X PUT "http://localhost:5000/api/tasks/$taskId" -H "Content-Type: application/json" -d '{"completed":true}'
curl.exe -X DELETE "http://localhost:5000/api/tasks/$taskId"
```

Each task has a required, non-empty `title`. `description` defaults to an empty string, and `completed` defaults to `false`. The API returns JSON; invalid input or IDs receive a 400 response, and an ID for a task that does not exist receives a 404 response.

## 6. Run tests and check persistence

Set `MONGO_URI` in `backend/.env` to a **separate test database** before testing. The integration tests make real database requests and remove only the test records they create. Do not point tests at a database containing data you need to keep.

Run the API tests:

```powershell
npm --prefix backend test
```

For a manual persistence check, create a task, stop and restart the server, and call `GET /api/tasks` again. The created task should still be there because it was saved in MongoDB. You can also open the `taskflow` database and its `tasks` collection in MongoDB Compass, or run `use taskflow` followed by `db.tasks.find()` in `mongosh`.
