import { z } from "zod";

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid ID");

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200).trim(),
  description: z.string().max(2000).trim().optional().default(""),
  status: z.enum(["todo", "in_progress", "done"]).optional().default("todo"),
  assigned_to: objectId,
  project_id: objectId,
});

export const updateTaskSchema = z.object({
  title: z.string().min(1).max(200).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  status: z.enum(["todo", "in_progress", "done"]).optional(),
  assigned_to: objectId.optional(),
  project_id: objectId.optional(),
});

export const updateTaskStatusSchema = z.object({
  status: z.enum(["todo", "in_progress", "done"]),
});
