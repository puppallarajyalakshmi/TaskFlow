

import { useState } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  // Add a new task
  function addTask() {
    if (title.trim() === "") {
      alert("Please enter a task title");
      return;
    }

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      description: description.trim(),
      completed: false
    };

    setTasks([...tasks, newTask]);
    resetForm();
  }

  // Delete a task
  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  // Edit a task
  function editTask(task) {
    setTitle(task.title);
    setDescription(task.description);
    setEditId(task.id);
    setShowForm(true);
  }

  // Update a task
  function updateTask() {
    if (title.trim() === "") {
      alert("Please enter a task title");
      return;
    }

    setTasks(
      tasks.map((task) =>
        task.id === editId
          ? {
              ...task,
              title: title.trim(),
              description: description.trim()
            }
          : task
      )
    );

    resetForm();
  }

  // Mark task complete or pending
  function toggleTask(id) {
    setTasks(
      tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }

  // Reset form
  function resetForm() {
    setTitle("");
    setDescription("");
    setEditId(null);
    setShowForm(false);
  }

  return (
    <div className="container">

      {/* Dashboard Header */}
      <div className="header">
        <h1>TaskFlow</h1>
        <p>Manage your daily tasks easily.</p>
      </div>

      {/* Task Section */}
      <div className="task-section">
        <h2>My Tasks</h2>

        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          + Add New Task
        </button>

        {/* Add or Edit Form */}
        {showForm && (
          <div className="task-form">
            <h3>{editId !== null ? "Edit Task" : "Add New Task"}</h3>

            <input
              type="text"
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button onClick={editId !== null ? updateTask : addTask}>
              {editId !== null ? "Update Task" : "Save Task"}
            </button>

            <button onClick={resetForm}>
              Cancel
            </button>
          </div>
        )}

        {/* Display Tasks */}
        {tasks.length === 0 ? (
          <p>No tasks available. Add your first task!</p>
        ) : (
          tasks.map((task) => (
            <div className="task-card" key={task.id}>

              <h3
                style={{
                  textDecoration: task.completed
                    ? "line-through"
                    : "none"
                }}
              >
                {task.title}
              </h3>

              <p>{task.description}</p>

              <p className="status">
                Status: {task.completed ? "Completed" : "Pending"}
              </p>

              <button onClick={() => toggleTask(task.id)}>
                {task.completed ? "Mark Pending" : "Mark Complete"}
              </button>

              <button onClick={() => editTask(task)}>
                Edit
              </button>

              <button onClick={() => deleteTask(task.id)}>
                Delete
              </button>

            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;




