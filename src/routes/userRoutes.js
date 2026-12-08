const express = require("express");
const userController = require("../controllers/userController");
const authenticate = require("../middleware/authenticate");
const authorize = require("../middleware/authorize");

const router = express.Router();

router.get("/", authenticate, authorize("admin"), userController.getAllUsers);
router.get("/:id", authenticate, authorize("admin"), userController.getUserById);

// Admin only: change a user's role
router.put(
  "/:id/role",
  authenticate,
  authorize("admin"),
  userController.updateUserRole
);

module.exports = router;
