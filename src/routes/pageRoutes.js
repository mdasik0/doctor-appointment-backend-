const express = require("express");
const pageController = require("../controllers/pageController");
const requirePageAuth = require("../middleware/requirePageAuth");

const router = express.Router();

router.get("/login", pageController.showLogin);
router.post("/login", pageController.login);

router.get("/register", pageController.showRegister);
router.post("/register", pageController.register);

router.get("/dashboard", requirePageAuth, pageController.dashboard);
router.get("/dashboard/users", requirePageAuth, pageController.userManagement);
router.post("/users/:id/promote", requirePageAuth, pageController.promoteUser);
router.post(
  "/users/:id/make-admin",
  requirePageAuth,
  pageController.promoteToAdmin
);
router.post(
  "/users/:id/make-patient",
  requirePageAuth,
  pageController.makePatient
);
router.post("/logout", requirePageAuth, pageController.logout);

module.exports = router;