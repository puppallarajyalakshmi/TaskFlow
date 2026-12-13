const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { test } = require("node:test");
const mongoose = require("mongoose");
const { app } = require("../server");
const Task = require("../models/Task");

test("task API stores and manages MongoDB tasks", async (t) => {
  assert.ok(
    process.env.MONGO_URI,
    "Set MONGO_URI in backend/.env to a separate test database before running API tests."
  );

  await mongoose.connect(process.env.MONGO_URI);

  const taskIds = [];
  const server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once("listening", resolve);
    server.once("error", reject);
  });

  t.after(async () => {
    await Task.deleteMany({ _id: { $in: taskIds } });
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    await mongoose.disconnect();
  });

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}/api/tasks`;

  const rootResponse = await fetch(`http://127.0.0.1:${address.port}/`);
  assert.equal(rootResponse.status, 200);
  assert.equal(await rootResponse.text(), "TaskFlow Backend Server is Running!");

  const invalidCreateResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "   " })
  });
  assert.equal(invalidCreateResponse.status, 400);

  const uniqueTitle = `TaskFlow test ${randomUUID()}`;
  const createResponse = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: uniqueTitle })
  });
  assert.equal(createResponse.status, 201);

  const createdTask = await createResponse.json();
  taskIds.push(createdTask._id);
  assert.equal(createdTask.title, uniqueTitle);
  assert.equal(createdTask.description, "");
  assert.equal(createdTask.completed, false);

  const storedTask = await Task.findById(createdTask._id);
  assert.ok(storedTask, "The created task should be stored in MongoDB.");
  assert.equal(storedTask.title, uniqueTitle);

  const listResponse = await fetch(baseUrl);
  assert.equal(listResponse.status, 200);
  const listedTasks = await listResponse.json();
  assert.ok(listedTasks.some((task) => task._id === createdTask._id));

  const updateResponse = await fetch(`${baseUrl}/${createdTask._id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: `${uniqueTitle} updated`, completed: true })
  });
  assert.equal(updateResponse.status, 200);

  const updatedTask = await updateResponse.json();
  assert.equal(updatedTask.title, `${uniqueTitle} updated`);
  assert.equal(updatedTask.completed, true);

  const storedUpdatedTask = await Task.findById(createdTask._id);
  assert.equal(storedUpdatedTask.title, `${uniqueTitle} updated`);
  assert.equal(storedUpdatedTask.completed, true);

  const invalidIdResponse = await fetch(`${baseUrl}/not-an-object-id`, {
    method: "DELETE"
  });
  assert.equal(invalidIdResponse.status, 400);

  const missingTaskId = new mongoose.Types.ObjectId().toString();
  const missingTaskResponse = await fetch(`${baseUrl}/${missingTaskId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Missing task" })
  });
  assert.equal(missingTaskResponse.status, 404);

  const deleteResponse = await fetch(`${baseUrl}/${createdTask._id}`, {
    method: "DELETE"
  });
  assert.equal(deleteResponse.status, 200);

  const deletedTask = await Task.findById(createdTask._id);
  assert.equal(deletedTask, null);
});
