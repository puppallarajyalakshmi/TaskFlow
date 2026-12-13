
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/tasks", taskRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("TaskFlow Backend Server is Running!");
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must be valid JSON." });
  }

  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "Invalid task data." });
  }

  console.error(`Request failed: ${error.name || "Error"}`);
  return res.status(500).json({ message: "Internal server error." });
});

async function startServer() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not configured.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const port = process.env.PORT || 5000;
  return app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error(
      `Server startup failed (${error.name || "Error"}). Check MONGO_URI and MongoDB availability.`
    );
    process.exitCode = 1;
  });
}

module.exports = { app, startServer };
