const bcrypt = require("bcryptjs");
const userModel = require("../models/userModel");

// Roles that may be assigned by changing an existing signup user.
// Admin is never one of these — admins are created, not promoted.
const CHANGEABLE_ROLES = ["patient", "doctor"];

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
  if (!CHANGEABLE_ROLES.includes(role)) {
    throw new Error(
      role === "admin"
        ? "Cannot promote to admin. Create an admin account instead."
        : "Invalid role"
    );
  }

  // A doctor needs a profile, so promotion goes through POST /api/doctors
  if (role === "doctor") {
    throw new Error("Use POST /api/doctors to promote a user to doctor");
  }

  const existing = await userModel.findUserById(id);

  if (!existing) {
    throw new Error("User not found");
  }

  // Existing admins are locked — change them only in the DB if needed
  if (existing.role === "admin") {
    throw new Error("Admin accounts cannot have their role changed");
  }

  // Doctor with patients cannot be rolled back to patient — deactivate instead
  if (existing.role === "doctor" && role === "patient") {
    const hasPatients = await userModel.doctorHasPatients(existing.id);

    if (hasPatients) {
      throw new Error(
        "Doctor already has patients and cannot be rolled back. Set the account inactive instead."
      );
    }
  }

  return userModel.updateUserRole(id, role);
};

const setUserActive = async ({ id, isActive, actorId }) => {
  if (Number(id) === Number(actorId)) {
    throw new Error("You cannot change your own active status");
  }

  const existing = await userModel.findUserById(id);

  if (!existing) {
    throw new Error("User not found");
  }

  if (existing.is_active === isActive) {
    throw new Error(
      isActive ? "User is already active" : "User is already inactive"
    );
  }

  return userModel.setUserActive(id, isActive);
};

// Creates a brand-new admin account (not a promotion of a signup user).
const createAdminUser = async ({ name, email, mobile, password }) => {
  if (!name || !email || !mobile || !password) {
    throw new Error("Name, email, mobile, and password are required");
  }

  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  const existing = await userModel.findUserByEmail(email);

  if (existing) {
    throw new Error("Email is already registered");
  }

  const passwordHash = await bcrypt.hash(password, 10);

  return userModel.createUser({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    mobile: mobile.trim(),
    passwordHash,
    role: "admin",
  });
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
  setUserActive,
  createAdminUser,
};
