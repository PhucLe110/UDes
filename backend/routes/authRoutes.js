const express = require("express");
const {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  resetPassword,
  forgotPassword,
  getAllUsers,
  deleteUser,
  submitAppeal,
  contactSupport,
} = require("../controllers/authController");
const {
  warnUser,
  warnDesign,
  cancelWarning,
} = require("../controllers/adminController");
const { protect, admin } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);
router.post("/appeal", protect, submitAppeal);
router.post("/contact", contactSupport); // Route mới cho liên hệ

// Admin Routes
router.get("/users", protect, admin, getAllUsers);
router.delete("/users/:id", protect, admin, deleteUser);
router.post("/admin/warn/user/:id", protect, admin, warnUser);
router.post("/admin/warn/design/:id", protect, admin, warnDesign);
router.post("/admin/cancel-warn/:type/:id", protect, admin, cancelWarning);

module.exports = router;
