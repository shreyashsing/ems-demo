// modules/tasks/task.model.js
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true, // ensures consistent storage & avoids UI inconsistencies
    },
    description: {
      type: String,
      default: "", // prevents null checks on client side
    },
    status: {
      type: String,
      enum: ["todo", "in_progress", "done"],
      default: "todo",
      // Restricts state to known workflow -> avoids invalid states
    },
    assigned_to: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      // Required to ensure every task has ownership
    },
    project_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      // Enables grouping, filtering, and reporting by project
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

taskSchema.index({ assigned_to: 1, createdAt: -1 });
taskSchema.index({ project_id: 1 });
taskSchema.index({ status: 1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;