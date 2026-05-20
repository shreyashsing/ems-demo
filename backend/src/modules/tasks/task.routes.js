import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import allowRole from "../../middleware/role.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import {
  createTaskSchema,
  updateTaskSchema,
  updateTaskStatusSchema,
} from "./task.validator.js";

import {
  createTask,
  getAllTasks,
  getTaskById,
  getMyTasks,
  updateTask,
  updateTaskStatus,
  deleteTask,
  getEmployeeDashboardTasks,
} from "./task.controller.js";

const router = Router();

router.use(auth);

/* Employee Routes */
router.get("/my-tasks", allowRole("employee"), getMyTasks);
router.get("/dashboard", allowRole("employee"), getEmployeeDashboardTasks);
router.patch("/:id/status", allowRole("employee"), validate(updateTaskStatusSchema), updateTaskStatus);

/* Admin Routes */
router.post("/", allowRole("admin"), validate(createTaskSchema), createTask);
router.get("/", allowRole("admin"), getAllTasks);
router.get("/:id", allowRole("admin"), getTaskById);
router.put("/:id", allowRole("admin"), validate(updateTaskSchema), updateTask);
router.delete("/:id", allowRole("admin"), deleteTask);

export default router;