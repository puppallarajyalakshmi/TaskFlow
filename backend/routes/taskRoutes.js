const express = require("express");
const mongoose = require("mongoose");
const Task = require("../models/Task");

const router = express.Router();

function isValidTaskFields(body, { requireTitle = false } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return false;
  }

  if (
    (requireTitle || Object.hasOwn(body, "title")) &&
    (typeof body.title !== "string" || body.title.trim() === "")
  ) {
    return false;
  }

  if (
    Object.hasOwn(body, "description") &&
    typeof body.description !== "string"
  ) {
    return false;
  }

  if (
    Object.hasOwn(body, "completed") &&
    typeof body.completed !== "boolean"
  ) {
    return false;
  }

  return true;
}

function getTaskFields(body) {
  const fields = {};

  if (Object.hasOwn(body, "title")) {
    fields.title = body.title.trim();
  }
  if (Object.hasOwn(body, "description")) {
    fields.description = body.description;
  }
  if (Object.hasOwn(body, "completed")) {
    fields.completed = body.completed;
  }

  return fields;
}

router.get("/", async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

router.post("/", async (req, res) => {
  if (!isValidTaskFields(req.body, { requireTitle: true })) {
    return res.status(400).json({
      message: "A non-empty title is required; description and completed must have valid types."
    });
  }

  const task = await Task.create(getTaskFields(req.body));
  return res.status(201).json(task);
});

router.put("/:id", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  if (!isValidTaskFields(req.body) || Object.keys(getTaskFields(req.body)).length === 0) {
    return res.status(400).json({
      message: "Provide at least one valid task field to update."
    });
  }

  const task = await Task.findByIdAndUpdate(
    req.params.id,
    { $set: getTaskFields(req.body) },
    { new: true, runValidators: true }
  );

  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.json(task);
});

router.delete("/:id", async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) {
    return res.status(404).json({ message: "Task not found." });
  }

  return res.json({ message: "Task deleted successfully.", task });
});

module.exports = router;
