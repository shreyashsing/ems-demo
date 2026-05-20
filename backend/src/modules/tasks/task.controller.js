import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./task.service.js";

// Controller layer = request/response handling only.
// No business logic here -> keeps it testable and replaceable.

const createTask = asyncHandler(async (req, res) => {
  // req.body -> expected to contain validated task payload
  // req.user.id -> injected by auth middleware, trusted identity source
  const data = await service.createTask(
    req.body,
    req.user.id
  );

  return res.status(201).json({
    success: true,
    message: "Task created",
    data,
  });
});

const getAllTasks = asyncHandler(async (req, res) => {
  const data = await service.getAllTasks(req.query);

  return res.json({
    success: true,
    ...data,
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  // req.params.id -> task identifier from route
  const data = await service.getTaskById(req.params.id);

  return res.json({
    success: true,
    data,
  });
});

const getMyTasks = asyncHandler(async (req, res) => {
  const data = await service.getMyTasks(req.user.id, req.query);

  return res.json({
    success: true,
    ...data,
  });
});

const updateTask = asyncHandler(async (req, res) => {
  // Full update endpoint -> assumes validation is handled upstream
  const data = await service.updateTask(
    req.params.id,
    req.body
  );

  return res.json({
    success: true,
    message: "Task updated",
    data,
  });
});

const updateTaskStatus = asyncHandler(async (req, res) => {
  // Restricted update -> only status field allowed via this route
  const data = await service.updateTaskStatus(
    req.params.id,
    req.body.status,
    req.user.id
  );

  return res.json({
    success: true,
    message: "Status updated",
    data,
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  // Permanent delete -> no recovery unless soft delete is introduced later
  await service.deleteTask(req.params.id);

  return res.json({
    success: true,
    message: "Task deleted",
  });
});

const getEmployeeDashboardTasks = asyncHandler(async (req, res) => {
  // Returns all tasks but marks ownership -> supports richer UI dashboards
  const data = await service.getEmployeeDashboardTasks(req.user.id);
  return res.json({
    success: true,
    data,
  });
});

/*
Variable context:
- req.body -> incoming payload (should be validated before reaching here)
- req.user -> injected by auth middleware (source of truth for identity)
- req.params.id -> route param representing task ID
- data -> service response (usually DB document or array)
- error -> propagated from service layer (intentionally not masked here)
*/

export {
  createTask,
  getAllTasks,
  getTaskById,
  getMyTasks,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getEmployeeDashboardTasks,
};