const userModel = require("../models/userModel");

const VALID_ROLES = ["patient", "doctor", "admin"];

const getAllUsers = async () => {
  return userModel.findAllUsers();
};

const getUserById = async (id) => {
  const user = await userModel.findUserById(id);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

const updateUserRole = async ({ id, role }) => {
  if (!VALID_ROLES.includes(role)) {
    throw new Error("Invalid role");
  }

  // A doctor needs a profile, so promotion goes through POST /api/doctors
  if (role === "doctor") {
    throw new Error("Use POST /api/doctors to promote a user to doctor");
  }

  const existing = await userModel.findUserById(id);

  if (!existing) {
    throw new Error("User not found");
  }

  return userModel.updateUserRole(id, role);
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
};
