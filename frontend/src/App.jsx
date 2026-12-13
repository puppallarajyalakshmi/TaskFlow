

import { useEffect, useState } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:5000";

async function requestJson(url, options) {
  const response = await fetch(url, options);
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(result?.message || `Request failed (${response.status}).`);
  }

  return result;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTasks() {
      setLoading(true);
      setError("");
      setLoadError(false);

      try {
        const loadedTasks = await requestJson(`${API_BASE_URL}/api/tasks`, {
          signal: controller.signal
        });
        setTasks(loadedTasks);
      } catch (requestError) {
        if (!controller.signal.aborted) {
          setError(requestError.message || "Unable to load tasks.");
          setLoadError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadTasks();
    return () => controller.abort();
  }, [reloadKey]);

  async function saveTaskRequest(url, method, body) {
    setSaving(true);
    setError("");

    try {
      return await requestJson(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
    } finally {
      setSaving(false);
    }
  }

  // Add a new task
  async function addTask() {
    if (title.trim() === "") {
      alert("Please enter a task title");
      return;
    }

    try {
      const newTask = await saveTaskRequest(`${API_BASE_URL}/api/tasks`, "POST", {
        title: title.trim(),
        description: description.trim()
      });
      setTasks((previousTasks) => [...previousTasks, newTask]);
      resetForm();
    } catch (requestError) {
      setError(requestError.message || "Unable to add task.");
    }
  }

  // Delete a task
  async function deleteTask(id) {
    try {
      await saveTaskRequest(`${API_BASE_URL}/api/tasks/${id}`, "DELETE");
      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id)
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to delete task.");
    }
  }

  // Edit a task
  function editTask(task) {
    setTitle(task.title);
    setDescription(task.description);
    setEditId(task._id);
    setShowForm(true);
  }

  // Update a task
  async function updateTask() {
    if (title.trim() === "") {
      alert("Please enter a task title");
      return;
    }

    try {
      const updatedTask = await saveTaskRequest(
        `${API_BASE_URL}/api/tasks/${editId}`,
        "PUT",
        {
          title: title.trim(),
          description: description.trim()
        }
      );
      setTasks((previousTasks) =>
        previousTasks.map((task) =>
          task._id === updatedTask._id ? updatedTask : task
        )
      );
      resetForm();
    } catch (requestError) {
      setError(requestError.message || "Unable to update task.");
    }
  }

  // Mark task complete or pending
  async function toggleTask(task) {
    try {
      const updatedTask = await saveTaskRequest(
        `${API_BASE_URL}/api/tasks/${task._id}`,
        "PUT",
        { completed: !task.completed }
      );
      setTasks((previousTasks) =>
        previousTasks.map((previousTask) =>
          previousTask._id === updatedTask._id ? updatedTask : previousTask
        )
      );
    } catch (requestError) {
      setError(requestError.message || "Unable to update task status.");
    }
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

        {error && (
          <div role="alert">
            <p>{error}</p>
            {loadError && (
              <button onClick={() => setReloadKey((key) => key + 1)}>
                Retry loading tasks
              </button>
            )}
          </div>
        )}

        <button
          disabled={loading || saving}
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
              disabled={saving}
              onChange={(e) => setTitle(e.target.value)}
            />

            <textarea
              placeholder="Enter task description"
              value={description}
              disabled={saving}
              onChange={(e) => setDescription(e.target.value)}
            />

            <button disabled={saving} onClick={editId !== null ? updateTask : addTask}>
              {saving
                ? "Saving..."
                : editId !== null
                  ? "Update Task"
                  : "Save Task"}
            </button>

            <button disabled={saving} onClick={resetForm}>
              Cancel
            </button>
          </div>
        )}

        {/* Display Tasks */}
        {loading ? (
          <p>Loading tasks...</p>
        ) : loadError ? null : tasks.length === 0 ? (
          <p>No tasks available. Add your first task!</p>
        ) : (
          tasks.map((task) => (
            <div className="task-card" key={task._id}>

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

              <button disabled={saving} onClick={() => toggleTask(task)}>
                {task.completed ? "Mark Pending" : "Mark Complete"}
              </button>

              <button disabled={saving} onClick={() => editTask(task)}>
                Edit
              </button>

              <button disabled={saving} onClick={() => deleteTask(task._id)}>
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




