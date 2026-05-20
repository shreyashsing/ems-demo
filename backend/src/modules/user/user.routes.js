import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import allowRole from "../../middleware/role.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { createEmployeeSchema, updateEmployeeSchema } from "./user.validator.js";

import {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
} from "./user.controller.js";

const router = Router();

router.use(auth);
router.use(allowRole("admin"));

router.post("/", validate(createEmployeeSchema), createEmployee);
router.get("/", getAllEmployees);
router.get("/:id", getEmployeeById);
router.put("/:id", validate(updateEmployeeSchema), updateEmployee);
router.delete("/:id", deleteEmployee);

export default router;