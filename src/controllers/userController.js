const userService = require("../services/userService");

// Maps known service errors to HTTP status codes
const errorStatus = {
  "User not found": 404,
  "Invalid role": 400,
  "Use POST /api/doctors to promote a user to doctor": 400,
  "Cannot promote to admin. Create an admin account instead.": 400,
  "Admin accounts cannot have their role changed": 403,
  "Doctor already has patients and cannot be rolled back. Set the account inactive instead.": 409,
};

const isValidId = (id) => Number.isInteger(Number(id)) && Number(id) > 0;

// GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    console.error("Get users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve users",
    });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await userService.getUserById(req.params.id);

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    const status = errorStatus[error.message];

    if (status) {
      return res.status(status).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Get user error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve user",
    });
  }
};

// PUT /api/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    if (!isValidId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await userService.updateUserRole({
      id: req.params.id,
      role: req.body.role,
    });

    return res.status(200).json({
      success: true,
      message: "User role updated successfully",
      data: user,
    });
  } catch (error) {
    const status = errorStatus[error.message];

    if (status) {
      return res.status(status).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update user role error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update user role",
    });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUserRole,
};
