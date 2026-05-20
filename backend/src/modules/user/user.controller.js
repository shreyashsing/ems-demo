import * as service from "./user.service.js";

const createEmployee = async (req, res) => {
  try {
    const data = await service.createEmployee(req.body);

    res.status(201).json({
      success: true,
      message: "Employee created",
      data,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const getAllEmployees = async (req, res) => {
  try {
    const data = await service.getAllEmployees(req.query);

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

const getEmployeeById = async (req, res) => {
  try {
    const data = await service.getEmployeeById(req.params.id);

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

const updateEmployee = async (req, res) => {
  try {
    const data = await service.updateEmployee(
      req.params.id,
      req.body
    );

    res.json({
      success: true,
      message: "Employee updated",
      data,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteEmployee = async (req, res) => {
  try {
    await service.deleteEmployee(req.params.id);

    res.json({
      success: true,
      message: "Employee deleted",
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};