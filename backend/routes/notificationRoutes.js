const express = require("express");
const {
  getMyNotifications,
  markAsRead,
  markOneRead,
} = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

router.get("/", protect, getMyNotifications);
router.put("/read", protect, markAsRead);
router.put("/:id/read", protect, markOneRead);

module.exports = router;
