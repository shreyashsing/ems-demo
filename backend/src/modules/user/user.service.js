import bcrypt from "bcryptjs";
import User from "./user.model.js";
import { paginate, paginatedResponse } from "../../utils/pagination.js";

const createEmployee = async (data) => {
  const { name, email, password } = data;

  const exists = await User.findOne({ email });
  if (exists) throw new Error("Email already exists");

  const hashed = await bcrypt.hash(password, 10);

  const user = await User.create({
    name,
    email,
    password: hashed,
    role: "employee",
  });

  return user;
};

const getAllEmployees = async (query) => {
  const { page, limit, skip } = paginate(query);
  const filter = { role: "employee" };
  const [employees, total] = await Promise.all([
    User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  return paginatedResponse(employees, total, page, limit);
};

const getEmployeeById = async (id) => {
  const user = await User.findOne({
    _id: id,
    role: "employee",
  }).select("-password");

  if (!user) throw new Error("Employee not found");

  return user;
};

const updateEmployee = async (id, data) => {
  const user = await User.findOneAndUpdate(
    { _id: id, role: "employee" },
    data,
    { new: true }
  ).select("-password");

  if (!user) throw new Error("Employee not found");

  return user;
};

const deleteEmployee = async (id) => {
  const user = await User.findOneAndDelete({
    _id: id,
    role: "employee",
  });

  if (!user) throw new Error("Employee not found");

  return;
};

export {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
};