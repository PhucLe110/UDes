const User = require("../models/User");
const Design = require("../models/Design");
const Notification = require("../models/Notification");
const sendEmail = require("../utils/sendEmail");
const cron = require("node-cron");

// @desc    Send user warning
// @route   POST /api/admin/warn/user/:id
const warnUser = async (req, res) => {
  const { reason } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) return res.status(404).json({ message: "User not found" });

  const deleteDate = new Date();
  deleteDate.setDate(deleteDate.getDate() + 3); // Delete after 3 days

  // Update status
  user.isWarned = true;
  user.warningReason = reason;
  user.warningDate = Date.now();
  user.scheduledDeleteDate = deleteDate;
  user.appealContent = "";
  user.appealImage = "";
  user.appealDate = undefined;

  await user.save();

  // Create web notification
  await Notification.create({
    recipient: user._id,
    sender: "System Admin",
    type: "system",
    message: `WARN_USER|${reason}|${deleteDate.toLocaleDateString("en-GB")}`,
  });

  // Send email
  const message = `
    <h1>CẢNH BÁO VI PHẠM</h1>
    <p>Chào ${user.name},</p>
    <p>Tài khoản của bạn đã bị đánh dấu vi phạm với lý do:</p>
    <blockquote style="background: #f9f9f9; padding: 10px; border-left: 5px solid red;">
      ${reason}
    </blockquote>
    <p style="color: red; font-weight: bold;">
      Tài khoản của bạn sẽ bị xóa vĩnh viễn vào ngày: ${deleteDate.toLocaleDateString("vi-VN")}
    </p>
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
    console.error("Lỗi gửi email:", error.message);
    res.json({
      message: "Đã cảnh báo trên Web thành công (Nhưng không gửi được Email).",
      emailError: true,
    });
  }
};

// @desc    Send design warning
// @route   POST /api/admin/warn/design/:id
const warnDesign = async (req, res) => {
  const { reason } = req.body;
  const design = await Design.findById(req.params.id).populate("authorId");

  if (!design) return res.status(404).json({ message: "Design not found" });

  const deleteDate = new Date();
  deleteDate.setDate(deleteDate.getDate() + 3);

  // Update status
  design.isWarned = true;
  design.warningReason = reason;
  design.warningDate = Date.now();
  design.scheduledDeleteDate = deleteDate;
  design.appealContent = "";
  design.appealImage = "";
  design.appealDate = undefined;

  await design.save();

  // Create web notification
  if (design.authorId) {
    await Notification.create({
      recipient: design.authorId._id,
      sender: "System Admin",
      type: "system",
      designId: design._id,
      message: `WARN_DESIGN|${design.title}|${reason}|${deleteDate.toLocaleDateString("en-GB")}`,
    });
  }

  // Send email
  if (design.authorId && design.authorId.email) {
    const message = `
      <h1>CẢNH BÁO VI PHẠM THIẾT KẾ</h1>
      <p>Thiết kế <strong>"${design.title}"</strong> của bạn bị báo cáo vi phạm:</p>
      <blockquote style="background: #f9f9f9; padding: 10px; border-left: 5px solid red;">
        ${reason}
      </blockquote>
      <p style="color: red; font-weight: bold;">
        Thiết kế này sẽ bị xóa vào ngày: ${deleteDate.toLocaleDateString("vi-VN")}
      </p>
      <p>Vui lòng đăng nhập và gửi kháng nghị nếu có khiếu nại.</p>
    `;
    try {
      await sendEmail({
        email: design.authorId.email,
        subject: "UDes - CẢNH BÁO XÓA THIẾT KẾ",
        message,
      });
      return res.json({ message: "Đã cảnh báo thành công (Web + Email)." });
    } catch (e) {
      console.error("Lỗi gửi email:", e.message);
      return res.json({
        message: "Đã cảnh báo trên Web thành công (Email không gửi được).",
        emailError: true,
      });
    }
  } else {
    res.json({ message: "Đã cảnh báo trên Web (User này không có Email)." });
  }
};

// @desc    Cancel warning
// @route   POST /api/admin/cancel-warn/:type/:id
const cancelWarning = async (req, res) => {
  const { type, id } = req.params;

  if (type === "user") {
    const user = await User.findById(id);
    if (user) {
      user.isWarned = false;
      user.warningReason = "";
      user.warningDate = undefined;
      user.scheduledDeleteDate = undefined;
      // Delete appeal content
      user.appealContent = "";
      user.appealImage = "";
      user.appealDate = undefined;
      await user.save();

      // Web notification: Good news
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
      // Delete appeal content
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

// =========================================================
// AUTOMATED CLEANUP SYSTEM (CLEANUP SYSTEM)
// =========================================================

const runCleanupTask = async () => {
  const now = new Date();
  console.log(
    `[${now.toISOString()}] 🧹 Running cleanup task (Auto Delete)...`,
  );

  try {
    // 1. Find expired users
    const expiredUsers = await User.find({
      isWarned: true,
      scheduledDeleteDate: { $lte: now },
    });

    if (expiredUsers.length > 0) {
      console.log(`Found ${expiredUsers.length} expired users to delete.`);
      for (const u of expiredUsers) {
        await u.deleteOne();
        console.log(`❌ Auto deleted user: ${u.email}`);
      }
    }

    // 2. Find expired designs
    const expiredDesigns = await Design.find({
      isWarned: true,
      scheduledDeleteDate: { $lte: now },
    });

    if (expiredDesigns.length > 0) {
      console.log(`Found ${expiredDesigns.length} expired designs to delete.`);
      for (const d of expiredDesigns) {
        await d.deleteOne();
        console.log(`❌ Auto deleted design: ${d.title}`);
      }
    }
  } catch (error) {
    console.error("Cleanup task error:", error);
  }
};

// 1. Run immediately when the server starts (to handle overdue cases while the server was down)
runCleanupTask();

// 2. Schedule to run daily at 00:00
cron.schedule("0 0 * * *", () => {
  runCleanupTask();
});

module.exports = { warnUser, warnDesign, cancelWarning };
