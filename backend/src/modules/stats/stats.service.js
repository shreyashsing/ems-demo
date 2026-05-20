import mongoose from "mongoose";
import Task from "../tasks/task.model.js";
import Project from "../projects/project.model.js";
import User from "../user/user.model.js";

const getAdminStats = async () => {
  const [totalUsers, totalProjects, totalTasks, completedTasks, inProgressTasks] =
    await Promise.all([
      User.countDocuments({ role: "employee" }),
      Project.countDocuments(),
      Task.countDocuments(),
      Task.countDocuments({ status: "done" }),
      Task.countDocuments({ status: "in_progress" }),
    ]);

  return {
    totalUsers,
    totalProjects,
    totalTasks,
    completedTasks,
    inProgressTasks,
    todoTasks: totalTasks - completedTasks - inProgressTasks,
  };
};

const getMyStats = async (userId) => {
  const [totalTasks, completedTasks, inProgressTasks] = await Promise.all([
    Task.countDocuments({ assigned_to: userId }),
    Task.countDocuments({ assigned_to: userId, status: "done" }),
    Task.countDocuments({ assigned_to: userId, status: "in_progress" }),
  ]);

  return {
    totalTasks,
    completedTasks,
    inProgressTasks,
    todoTasks: totalTasks - completedTasks - inProgressTasks,
  };
};

const getWeeklyTaskOverview = async (userId) => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay()); // Sunday
  startOfWeek.setHours(0, 0, 0, 0);

  const pipeline = [
    {
      $match: {
        assigned_to: new mongoose.Types.ObjectId(userId),
        createdAt: { $gte: startOfWeek },
      },
    },
    {
      $group: {
        _id: { $dayOfWeek: "$createdAt" }, // 1=Sun ... 7=Sat
        completed: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ];

  const results = await Task.aggregate(pipeline);

  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days.map((date, i) => {
    const found = results.find((r) => r._id === i + 1);
    return {
      date,
      completed: found?.completed ?? 0,
      inProgress: found?.inProgress ?? 0,
    };
  });
};

/*
Variable context:
- userId -> current authenticated user (used for scoping queries)
- totalUsers -> count of employees (excluding admins)
- totalProjects -> total project count
- totalTasks -> total task count (global or user-specific)
- completedTasks -> tasks marked as "done"
- pendingTasks -> derived or queried count of incomplete tasks
*/

const getAdminWeeklyOverview = async () => {
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);

  const pipeline = [
    { $match: { createdAt: { $gte: startOfWeek } } },
    {
      $group: {
        _id: { $dayOfWeek: "$createdAt" },
        completed: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } },
        inProgress: { $sum: { $cond: [{ $eq: ["$status", "in_progress"] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ];

  const results = await Task.aggregate(pipeline);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return days.map((date, i) => {
    const found = results.find((r) => r._id === i + 1);
    return {
      date,
      completed: found?.completed ?? 0,
      inProgress: found?.inProgress ?? 0,
    };
  });
};

export { getAdminStats, getMyStats, getWeeklyTaskOverview, getAdminWeeklyOverview };