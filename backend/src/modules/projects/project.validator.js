import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string().min(1, "Name is required").max(200).trim(),
  client_id: z.string().max(100).trim().optional(),
});

export const updateProjectSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  client_id: z.string().max(100).trim().optional(),
});
