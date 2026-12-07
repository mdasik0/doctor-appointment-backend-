const express = require("express");
const userController = require("../controllers/userController");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

const router = express.Router();

// TEMPORARY: any logged-in user can list/view users. Restrict to admin later.
router.get("/", authenticate, userController.getAllUsers);
router.get("/:id", authenticate, userController.getUserById);

// Admin only: change a user's role
router.put(
  "/:id/role",
  authenticate,
  authorize("admin"),
  userController.updateUserRole
);

module.exports = router;
