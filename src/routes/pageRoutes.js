const express = require("express");
const pageController = require("../controllers/pageController");
const requirePageAuth = require("../middleware/requirePageAuth");
const requirePageRole = require("../middleware/requirePageRole");

const router = express.Router();

const requireAdmin = [requirePageAuth, requirePageRole("admin")];

router.get("/login", pageController.showLogin);
router.post("/login", pageController.login);

router.get("/register", pageController.showRegister);
router.post("/register", pageController.register);

router.get("/dashboard", requirePageAuth, pageController.dashboard);
router.get("/dashboard/users", ...requireAdmin, pageController.userManagement);
router.post("/users/create-admin", ...requireAdmin, pageController.createAdmin);
router.post("/users/:id/promote", ...requireAdmin, pageController.promoteUser);
router.post(
  "/users/:id/make-patient",
  ...requireAdmin,
  pageController.makePatient
);
router.post(
  "/users/:id/active",
  ...requireAdmin,
  pageController.setUserActiveStatus
);
router.post("/logout", requirePageAuth, pageController.logout);

module.exports = router;