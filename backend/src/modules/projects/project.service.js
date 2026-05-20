import Project from "./project.model.js";
import { paginate, paginatedResponse } from "../../utils/pagination.js";

const createProject = async (data) => {
  const { name, client_id } = data;

  const project = await Project.create({
    name,
    client_id: client_id || "Internal",
  });

  return project;
};

const getAllProjects = async (query) => {
  const { page, limit, skip } = paginate(query);
  const [projects, total] = await Promise.all([
    Project.find().sort({ createdAt: -1 }).skip(skip).limit(limit),
    Project.countDocuments(),
  ]);
  return paginatedResponse(projects, total, page, limit);
};

const getProjectById = async (id) => {
  const project = await Project.findById(id);

  if (!project) throw new Error("Project not found");

  return project;
};

const updateProject = async (id, data) => {
  const project = await Project.findByIdAndUpdate(id, data, {
    new: true,
  });

  if (!project) throw new Error("Project not found");

  return project;
};

const deleteProject = async (id) => {
  const project = await Project.findByIdAndDelete(id);

  if (!project) throw new Error("Project not found");

  return;
};

export {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};