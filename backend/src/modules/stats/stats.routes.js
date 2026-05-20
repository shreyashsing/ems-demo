import { Router } from "express";
import auth from "../../middleware/auth.middleware.js";
import allowRole from "../../middleware/role.middleware.js";

import {
  getAdminStats,
  getMyStats,
  getWeeklyOverview,
  getAdminWeeklyOverview,
} from "./stats.controller.js";

const router = Router();

// All stats routes require authentication
router.use(auth);

// Admin dashboard stats (system-wide visibility)
router.get("/", allowRole("admin"), getAdminStats);

// Admin weekly task activity chart
router.get("/weekly", allowRole("admin"), getAdminWeeklyOverview);

// Employee-specific stats (scoped to logged-in user)
router.get("/me", allowRole("employee"), getMyStats);

// Weekly task activity chart for employee dashboard
router.get("/me/weekly", allowRole("employee"), getWeeklyOverview);

/*
Variable context:
- router -> Express router instance for stats module
- auth -> middleware attaching authenticated user to request
- allowRole -> role-based access control (admin vs employee)
- "/" -> admin stats endpoint
- "/me" -> user-specific stats endpoint
*/

export default router;