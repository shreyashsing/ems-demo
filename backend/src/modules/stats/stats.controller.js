import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./stats.service.js";

const getAdminStats = asyncHandler(async (req, res) => {
  const data = await service.getAdminStats();
  return res.json({ success: true, data });
});

const getMyStats = asyncHandler(async (req, res) => {
  const data = await service.getMyStats(req.user.id);
  return res.json({ success: true, data });
});

const getWeeklyOverview = asyncHandler(async (req, res) => {
  const data = await service.getWeeklyTaskOverview(req.user.id);
  return res.json({ success: true, data });
});

const getAdminWeeklyOverview = asyncHandler(async (req, res) => {
  const data = await service.getAdminWeeklyOverview();
  return res.json({ success: true, data });
});

export { getAdminStats, getMyStats, getWeeklyOverview, getAdminWeeklyOverview };