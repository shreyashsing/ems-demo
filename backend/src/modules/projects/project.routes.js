import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import allowRole from "../../middleware/role.middleware.js";
import validate from "../../middleware/validate.middleware.js";
import { createProjectSchema, updateProjectSchema } from "./project.validator.js";

import {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from "./project.controller.js";

const router = Router();

router.use(auth);
router.use(allowRole("admin"));

router.post("/", validate(createProjectSchema), createProject);
router.get("/", getAllProjects);
router.get("/:id", getProjectById);
router.put("/:id", validate(updateProjectSchema), updateProject);
router.delete("/:id", deleteProject);

export default router;