# TaskFlow – MERN Stack Task Management Application

TaskFlow is a full-stack task management application built using the MERN stack. It allows users to create, view, edit, delete, and manage tasks with persistent storage in MongoDB.

## Features

- Create new tasks with a title and description.
- View all tasks.
- Edit existing tasks.
- Mark tasks as completed or pending.
- Delete tasks.
- Store tasks in MongoDB for persistence.
- React frontend integrated with Express REST APIs.

## Application Screenshot

![TaskFlow Dashboard](screenshot/taskflow.png)

## Tech Stack

**Frontend**
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose

**Tools**
- Visual Studio Code
- Git and GitHub
- Code0

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── tests/
│   │   └── tasks.test.js
│   ├── .env.example
│   ├── package.json
│   ├── README.md
│   └── server.js
├── frontend/
│   ├── src/
│   │   └── App.jsx
│   └── package.json
├── screenshots/
│   └── taskflow-dashboard.png
├── .gitignore
└── README.md

## Getting Started

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or a local MongoDB instance
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/puppallarajyalakshmi/TaskFlow.git
cd TaskFlow
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure your environment variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Start the backend:

```bash
npm start
```

The backend runs at `http://localhost:5000`.

### 3. Set Up the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually `http://localhost:5173`.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve all tasks |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |

## Testing

Run the backend tests from the project root:

```bash
npm --prefix backend test
```

Build the frontend:

```bash
npm --prefix frontend run build
```

## Code0 Development Activities

Code0 was used during development for the following activities:

1. Reviewed the existing React task management code and identified potential improvements.
2. Improved React state update handling using functional state updates.
3. Planned and implemented the backend REST API using Express, MongoDB, and Mongoose.
4. Connected the React frontend to the backend API for task operations.
5. Verified the implementation through build checks and backend API tests.

## Author

**Puppalla Rajya Lakshmi**

GitHub: [puppallarajyalakshmi](https://github.com/puppallarajyalakshmi)

---

This project was developed as part of a Software Developer Intern technical assessment.