const User = require("../models/User");
const Design = require("../models/Design");
const Notification = require("../models/Notification");
const sendEmail = require("../utils/sendEmail");
const cron = require("node-cron");

// @desc    Send user notification
const warnUser = async (req, res) => {
  const { reason } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) return res.status(404).json({ message: "User not found" });

  const deleteDate = new Date();
  deleteDate.setDate(deleteDate.getDate() + 3);

  user.isWarned = true;
  user.warningReason = reason;
  user.warningDate = Date.now();
  user.scheduledDeleteDate = deleteDate;
  user.appealContent = "";
  user.appealImage = "";
  user.appealDate = undefined;

  await user.save();

  // STORE AS CODE FORMAT: WARN_USER|Reason|DeletionDate
  await Notification.create({
    recipient: user._id,
    sender: "System Admin",
    type: "system",
    message: `WARN_USER|${reason}|${deleteDate.toLocaleDateString("en-GB")}`,
  });

  const message = `
    <h1>CẢNH BÁO VI PHẠM</h1>
    <p>Chào ${user.name},</p>
    <p>Tài khoản của bạn đã bị đánh dấu vi phạm: <strong>${reason}</strong></p>
    <p style="color: red; font-weight: bold;">Tài khoản sẽ bị xóa vào ngày: ${deleteDate.toLocaleDateString("vi-VN")}</p>
    <p>Vui lòng đăng nhập và gửi kháng nghị nếu đây là nhầm lẫn.</p>
  `;

  try {
    await sendEmail({
      email: user.email,
      subject: "UDes - CẢNH BÁO TÀI KHOẢN",
      message,
    });
    res.json({ message: "Đã cảnh báo thành công (Web + Email)." });
  } catch (error) {
    res.json({
      message: "Đã cảnh báo trên Web (Lỗi gửi Email).",
      emailError: true,
    });
  }
};

// @desc    Send design warning
const warnDesign = async (req, res) => {
  const { reason } = req.body;
  const design = await Design.findById(req.params.id).populate("authorId");

  if (!design) return res.status(404).json({ message: "Design not found" });

  const deleteDate = new Date();
  deleteDate.setDate(deleteDate.getDate() + 3);

  design.isWarned = true;
  design.warningReason = reason;
  design.warningDate = Date.now();
  design.scheduledDeleteDate = deleteDate;
  design.appealContent = "";
  design.appealImage = "";
  design.appealDate = undefined;

  await design.save();

  if (design.authorId) {
    // STORE AS CODE FORMAT: WARN_DESIGN|TênDesign|LýDo|NgàyXóa
    await Notification.create({
      recipient: design.authorId._id,
      sender: "System Admin",
      type: "system",
      designId: design._id,
      message: `WARN_DESIGN|${design.title}|${reason}|${deleteDate.toLocaleDateString("en-GB")}`,
    });
  }

  if (design.authorId && design.authorId.email) {
    const message = `
      <h1>CẢNH BÁO VI PHẠM THIẾT KẾ</h1>
      <p>Thiết kế <strong>"${design.title}"</strong> vi phạm: <strong>${reason}</strong></p>
      <p style="color: red;">Xóa vào ngày: ${deleteDate.toLocaleDateString("vi-VN")}</p>
    `;
    try {
      await sendEmail({
        email: design.authorId.email,
        subject: "UDes - CẢNH BÁO THIẾT KẾ",
        message,
      });
      return res.json({ message: "Đã cảnh báo thành công." });
    } catch (e) {
      return res.json({ message: "Đã cảnh báo trên Web (Lỗi gửi Email)." });
    }
  }
  res.json({ message: "Đã cảnh báo trên Web." });
};

// @desc    Cancel warning
const cancelWarning = async (req, res) => {
  const { type, id } = req.params;

  if (type === "user") {
    const user = await User.findById(id);
    if (user) {
      user.isWarned = false;
      user.warningReason = "";
      user.warningDate = undefined;
      user.scheduledDeleteDate = undefined;
      user.appealContent = "";
      user.appealImage = "";
      user.appealDate = undefined;
      await user.save();

      await Notification.create({
        recipient: user._id,
        sender: "System Admin",
        type: "system",
        message: `CANCEL_WARN_USER`,
      });
    }
  } else {
    const design = await Design.findById(id).populate("authorId");
    if (design) {
      design.isWarned = false;
      design.warningReason = "";
      design.warningDate = undefined;
      design.scheduledDeleteDate = undefined;
      design.appealContent = "";
      design.appealImage = "";
      design.appealDate = undefined;
      await design.save();

      if (design.authorId) {
        await Notification.create({
          recipient: design.authorId._id,
          sender: "System Admin",
          type: "system",
          designId: design._id,
          message: `CANCEL_WARN_DESIGN|${design.title}`,
        });
      }
    }
  }
  res.json({ message: "Đã hủy cảnh báo." });
};

cron.schedule("0 0 * * *", async () => {
  const now = new Date();
  await User.deleteMany({ isWarned: true, scheduledDeleteDate: { $lte: now } });
  await Design.deleteMany({
    isWarned: true,
    scheduledDeleteDate: { $lte: now },
  });
});

module.exports = { warnUser, warnDesign, cancelWarning };
