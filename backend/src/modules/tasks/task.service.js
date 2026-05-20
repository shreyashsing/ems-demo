import ApiError from "../../utils/ApiError.js";
import Task from "./task.model.js";
import { paginate, paginatedResponse } from "../../utils/pagination.js";

// Service layer = business logic + DB interaction
// Keeps controllers clean and allows reuse across multiple entry points

const createTask = async (data, adminId) => {
  // Explicit mapping prevents accidental insertion of unwanted fields
  const task = await Task.create({
    title: data.title,
    description: data.description,
    assigned_to: data.assigned_to,
    project_id: data.project_id,
    created_by: adminId,
  });

  return task;
};

const getAllTasks = async (query) => {
  const { page, limit, skip } = paginate(query);
  const [tasks, total] = await Promise.all([
    Task.find()
      .populate("assigned_to", "name email role")
      .populate("project_id", "name")
      .populate("created_by", "name role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(),
  ]);
  return paginatedResponse(tasks, total, page, limit);
};

const getTaskById = async (id) => {
  const task = await Task.findById(id)
    .populate("assigned_to", "name email")
    .populate("project_id", "name");

  // Fail fast → prevents null propagation bugs
  if (!task) throw new ApiError("Task not found", 404);

  return task;
};

const getMyTasks = async (userId, query) => {
  const { page, limit, skip } = paginate(query);
  const filter = { assigned_to: userId };
  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .populate("project_id", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Task.countDocuments(filter),
  ]);
  return paginatedResponse(tasks, total, page, limit);
};

const updateTask = async (id, data) => {
  const task = await Task.findByIdAndUpdate(id, data, {
    new: true, // ensures updated doc is returned instead of old one
  });

  if (!task) throw new ApiError("Task not found", 404);

  return task;
};

const updateTaskStatus = async (id, status, userId) => {
  const task = await Task.findOneAndUpdate(
    // Ownership check enforced at query level (not post-check)
    { _id: id, assigned_to: userId },
    { status },
    { new: true }
  );

  // Combined error avoids leaking whether task exists or not
  if (!task) throw new ApiError("Task not found or unauthorized", 404);

  return task;
};

const deleteTask = async (id) => {
  const task = await Task.findByIdAndDelete(id);

  if (!task) throw new ApiError("Task not found", 404);

  return;
};

const getEmployeeDashboardTasks = async (userId) => {
  const tasks = await Task.find()
    .populate("assigned_to", "name email")
    .populate("project_id", "name")
    .sort({ createdAt: -1 });

  // Adds derived field instead of changing schema → keeps DB clean
  return tasks.map((task) => ({
    ...task.toObject(),
    isMine: String(task.assigned_to._id) === String(userId),
  }));
};

/*
Variable context:
- data → incoming task payload (structure controlled at API level)
- adminId → ID of creator (ensures traceability)
- id → task identifier used in DB queries
- userId → current logged-in user (used for scoping & authorization)
- task → single DB document (may be null if not found)
- tasks → array of DB documents
- status → restricted field representing task progress state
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