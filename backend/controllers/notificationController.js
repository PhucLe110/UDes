const Notification = require("../models/Notification");

const getMyNotifications = async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user.id })
    .sort({ createdAt: -1 })
    .limit(20);
  res.json(notifications);
};

const markAsRead = async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user.id, isRead: false },
    { isRead: true }
  );
  res.json({ message: "Updated" });
};

const markOneRead = async (req, res) => {
  try {
    await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Error" });
  }
};

module.exports = { getMyNotifications, markAsRead, markOneRead };
