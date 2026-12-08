const authService = require("../services/authService");
const userModel = require("../models/userModel");
const doctorModel = require("../models/doctorModel");
const doctorService = require("../services/doctorService");
const userService = require("../services/userService");
const jwt = require("jsonwebtoken");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 24 * 60 * 60 * 1000,
};

const showLogin = (req, res) => {
  res.render("auth/login", {
    error: null,
    message: req.query.registered
      ? "Registration successful. Please log in."
      : null,
  });
};

const showRegister = (req, res) => {
  res.render("auth/register", { error: null });
};

const register = async (req, res) => {
  try {
    const { name, email, mobile, password, confirmPassword } = req.body;

    if (!name || !email || !mobile || !password || !confirmPassword) {
      return res.status(400).render("auth/register", {
        error: "Please fill in all fields.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).render("auth/register", {
        error: "Passwords do not match.",
      });
    }

    await authService.registerUser({ name, email, mobile, password });

    return res.redirect("/login?registered=1");
  } catch (error) {
    console.error("Registration error:", error.message);

    const isDuplicate =
      error.code === "23505" ||
      error.message.toLowerCase().includes("already");

    return res.status(isDuplicate ? 409 : 500).render("auth/register", {
      error: isDuplicate
        ? "That email or mobile number is already registered."
        : "Unable to create your account. Please try again.",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).render("auth/login", {
        error: "Please enter your email and password.",
        message: null,
      });
    }

    const user = await authService.loginUser({ email, password });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, cookieOptions);

    return res.redirect("/dashboard");
  } catch (error) {
    console.error("Login error:", error.message);

    const message =
      error.message === "Account is inactive"
        ? "This account is inactive. Contact an administrator."
        : "Invalid email or password.";

    return res.status(401).render("auth/login", {
      error: message,
      message: null,
    });
  }
};

// Loads the logged-in user from the DB. Returns null (and clears the
// cookie) if the user no longer exists.
const loadCurrentUser = async (req, res) => {
  const user = await userModel.findUserById(req.user.id);

  if (!user) {
    res.clearCookie("token", cookieOptions);
  }

  return user;
};

// GET /dashboard  -> overview (stats + doctors)
const dashboard = async (req, res) => {
  try {
    const user = await loadCurrentUser(req, res);
    if (!user) return res.redirect("/login");

    const users = await userModel.findAllUsers();
    const doctors = await doctorModel.findAllDoctors();

    return res.render("dashboard/home", {
      user,
      active: "dashboard",
      stats: {
        totalUsers: users.length,
        patients: users.filter((u) => u.role === "patient").length,
        doctors: doctors.length,
        admins: users.filter((u) => u.role === "admin").length,
      },
      doctors,
    });
  } catch (error) {
    console.error("Dashboard error:", error.message);
    return res.status(500).send("Unable to load dashboard.");
  }
};

// GET /dashboard/users  -> admin-only user management
const userManagement = async (req, res) => {
  try {
    const user = await loadCurrentUser(req, res);
    if (!user) return res.redirect("/login");

    const allUsers = await userModel.findAllUsers();
    const doctors = await doctorModel.findAllDoctors();

    // Attach each doctor's profile to their user (null for non-doctors)
    const doctorByUserId = new Map(doctors.map((d) => [d.user_id, d]));

    const users = [];
    for (const u of allUsers) {
      const hasPatients =
        u.role === "doctor" ? await userModel.doctorHasPatients(u.id) : false;

      users.push({
        ...u,
        doctor: doctorByUserId.get(u.id) || null,
        hasPatients,
        canRollbackToPatient: u.role === "doctor" && !hasPatients,
      });
    }

    return res.render("dashboard/users", {
      user,
      active: "users",
      users,
      message: req.query.message || null,
      error: req.query.error || null,
    });
  } catch (error) {
    console.error("User management error:", error.message);
    return res.status(500).send("Unable to load users.");
  }
};

// ---------- Role changes from the User Management page (admin only) ----------

const usersRedirect = (res, type, text) =>
  res.redirect(`/dashboard/users?${type}=${encodeURIComponent(text)}`);

const isSelf = (req) => Number(req.user.id) === Number(req.params.id);

const SERVICE_ERRORS = [
  "User not found",
  "User is already a doctor",
  "Admin accounts cannot be changed to doctor",
  "Admin accounts cannot have their role changed",
  "Email is already registered",
  "Name, email, mobile, and password are required",
  "Password must be at least 6 characters",
  "Doctor already has patients and cannot be rolled back. Set the account inactive instead.",
  "You cannot change your own active status",
  "User is already active",
  "User is already inactive",
];

// Patient (or non-doctor) -> doctor. Never promotes signup users to admin.
const promoteUser = async (req, res) => {
  try {
    if (isSelf(req)) {
      return usersRedirect(res, "error", "You can't change your own role.");
    }

    const { specialization, qualification, bio } = req.body;

    if (!specialization || !specialization.trim()) {
      return usersRedirect(res, "error", "Specialization is required.");
    }

    await doctorService.createDoctor({
      userId: req.params.id,
      specialization: specialization.trim(),
      qualification: qualification || null,
      experienceYears: Number(req.body.experienceYears) || 0,
      consultationFee: Number(req.body.consultationFee) || 0,
      bio: bio || null,
    });

    return usersRedirect(res, "message", "User is now a doctor.");
  } catch (error) {
    console.error("Promote to doctor error:", error.message);

    return usersRedirect(
      res,
      "error",
      SERVICE_ERRORS.includes(error.message)
        ? error.message
        : "Unable to change this user's role."
    );
  }
};

// Create a brand-new admin account (not a promotion of an existing user).
const createAdmin = async (req, res) => {
  try {
    const { name, email, mobile, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return usersRedirect(res, "error", "Passwords do not match.");
    }

    const admin = await userService.createAdminUser({
      name,
      email,
      mobile,
      password,
    });

    return usersRedirect(
      res,
      "message",
      `Admin account created for ${admin.name}.`
    );
  } catch (error) {
    console.error("Create admin error:", error.message);

    return usersRedirect(
      res,
      "error",
      SERVICE_ERRORS.includes(error.message)
        ? error.message
        : "Unable to create admin account."
    );
  }
};

// Doctor -> patient only when the doctor has no patients yet.
const makePatient = async (req, res) => {
  try {
    if (isSelf(req)) {
      return usersRedirect(res, "error", "You can't change your own role.");
    }

    const target = await userModel.findUserById(req.params.id);

    if (!target) {
      return usersRedirect(res, "error", "User not found");
    }

    if (target.role === "admin") {
      return usersRedirect(
        res,
        "error",
        "Admin accounts cannot have their role changed"
      );
    }

    if (target.role === "patient") {
      return usersRedirect(res, "error", "User is already a patient.");
    }

    await userService.updateUserRole({ id: target.id, role: "patient" });

    return usersRedirect(res, "message", `${target.name} is now a patient.`);
  } catch (error) {
    console.error("Make patient error:", error.message);
    return usersRedirect(
      res,
      "error",
      SERVICE_ERRORS.includes(error.message)
        ? error.message
        : "Unable to change this user's role."
    );
  }
};

// Active users can log in; inactive users keep data but cannot authenticate.
const setUserActiveStatus = async (req, res) => {
  try {
    const isActive = req.body.isActive === "true" || req.body.isActive === true;

    const target = await userService.setUserActive({
      id: req.params.id,
      isActive,
      actorId: req.user.id,
    });

    return usersRedirect(
      res,
      "message",
      `${target.name} is now ${isActive ? "active" : "inactive"}.`
    );
  } catch (error) {
    console.error("Set active status error:", error.message);
    return usersRedirect(
      res,
      "error",
      SERVICE_ERRORS.includes(error.message)
        ? error.message
        : "Unable to update account status."
    );
  }
};

const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  });

  return res.redirect("/login");
};

module.exports = {
  showLogin,
  showRegister,
  register,
  login,
  dashboard,
  userManagement,
  promoteUser,
  createAdmin,
  makePatient,
  setUserActiveStatus,
  logout,
};