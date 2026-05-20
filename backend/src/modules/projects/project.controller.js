// modules/projects/project.controller.js
import * as service from "./project.service.js";

const createProject = async (req, res) => {
  try {
    const data = await service.createProject(req.body);

    res.status(201).json({
      success: true,
      message: "Project created",
      data,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllProjects = async (req, res) => {
  try {
    const data = await service.getAllProjects(req.query);

    res.json({
      success: true,
      ...data,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getProjectById = async (req, res) => {
  try {
    const data = await service.getProjectById(req.params.id);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const updateProject = async (req, res) => {
  try {
    const data = await service.updateProject(
      req.params.id,
      req.body
    );

    res.json({
      success: true,
      message: "Project updated",
      data,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteProject = async (req, res) => {
  try {
    await service.deleteProject(req.params.id);

    res.json({
      success: true,
      message: "Project deleted",
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
};