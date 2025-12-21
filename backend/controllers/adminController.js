const User = require("../models/User");
const Design = require("../models/Design");
const Notification = require("../models/Notification");
const sendEmail = require("../utils/sendEmail");
const cron = require("node-cron");

// @desc    Gửi cảnh báo User
const warnUser = async (req, res) => {
  const { reason } = req.body;
  const user = await User.findById(req.params.id);

  if (!user) return res.status(404).json({ message: "User not found" });

  // 1. Lưu DB User
  const deleteDate = new Date();
  deleteDate.setDate(deleteDate.getDate() + 3);

  user.isWarned = true;
  user.warningReason = reason;
  user.warningDate = Date.now();
  user.scheduledDeleteDate = deleteDate;
  // Reset trạng thái kháng nghị
  user.appealContent = "";
  user.appealDate = undefined;

  await user.save();

  // 2. Tạo thông báo trên Web
  await Notification.create({
    recipient: user._id,
    sender: "System Admin",
    type: "system",
    message: `CẢNH BÁO TÀI KHOẢN: Vi phạm "${reason}". Bấm vào đây để kháng nghị.`,
  });

  // 3. Gửi Email
  const message = `
    <h1>CẢNH BÁO VI PHẠM</h1>
    <p>Chào ${user.name},</p>
    <p>Tài khoản của bạn đã bị đánh dấu vi phạm với lý do:</p>
    <blockquote style="background: #f9f9f9; padding: 10px; border-left: 5px solid red;">
      ${reason}
    </blockquote>
    <p style="color: red; font-weight: bold;">
      Tài khoản của bạn sẽ bị xóa vĩnh viễn vào ngày: ${deleteDate.toLocaleDateString(
        "vi-VN"
      )}
    </p>
    <p>Vui lòng đăng nhập và gửi kháng nghị nếu đây là nhầm lẫn.</p>
  `;

  try {
    await sendEmail({
      email: user.email,
      subject: "UDes - CẢNH BÁO XÓA TÀI KHOẢN",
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

// @desc    Gửi cảnh báo Design
const warnDesign = async (req, res) => {
  const { reason } = req.body;
  const design = await Design.findById(req.params.id).populate("authorId");

  if (!design) return res.status(404).json({ message: "Design not found" });

  // 1. Lưu DB Design
  const deleteDate = new Date();
  deleteDate.setDate(deleteDate.getDate() + 3);

  design.isWarned = true;
  design.warningReason = reason;
  design.warningDate = Date.now();
  design.scheduledDeleteDate = deleteDate;
  // Reset kháng nghị cũ
  design.appealContent = "";
  design.appealDate = undefined;

  await design.save();

  // 2. Tạo thông báo Web
  if (design.authorId) {
    await Notification.create({
      recipient: design.authorId._id,
      sender: "System Admin",
      type: "system",
      designId: design._id,
      message: `CẢNH BÁO THIẾT KẾ: Bài viết "${design.title}" vi phạm "${reason}". Bấm vào đây để kháng nghị.`,
    });
  }

  // 3. Gửi Email
  if (design.authorId && design.authorId.email) {
    const message = `
      <h1>CẢNH BÁO VI PHẠM THIẾT KẾ</h1>
      <p>Thiết kế <strong>"${
        design.title
      }"</strong> của bạn bị báo cáo vi phạm:</p>
      <blockquote style="background: #f9f9f9; padding: 10px; border-left: 5px solid red;">
        ${reason}
      </blockquote>
      <p style="color: red; font-weight: bold;">
        Thiết kế này sẽ bị xóa vào ngày: ${deleteDate.toLocaleDateString(
          "vi-VN"
        )}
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

// @desc    Hủy cảnh báo
const cancelWarning = async (req, res) => {
  const { type, id } = req.params;

  if (type === "user") {
    const user = await User.findById(id);
    if (user) {
      user.isWarned = false;
      user.warningReason = "";
      user.warningDate = undefined;
      user.scheduledDeleteDate = undefined;

      // Reset kháng nghị
      user.appealContent = "";
      user.appealImage = ""; // Xóa ảnh
      user.appealDate = undefined;

      await user.save();

      await Notification.create({
        recipient: user._id,
        sender: "System Admin",
        type: "system",
        message: `TIN VUI: Kháng nghị của bạn đã được chấp nhận. Cảnh báo đã được gỡ bỏ.`,
      });
    }
  } else {
    const design = await Design.findById(id).populate("authorId");
    if (design) {
      design.isWarned = false;
      design.warningReason = "";
      design.warningDate = undefined;
      design.scheduledDeleteDate = undefined;

      // Reset kháng nghị
      design.appealContent = "";
      design.appealImage = ""; // Xóa ảnh
      design.appealDate = undefined;

      await design.save();

      if (design.authorId) {
        await Notification.create({
          recipient: design.authorId._id,
          sender: "System Admin",
          type: "system",
          designId: design._id,
          message: `TIN VUI: Kháng nghị cho thiết kế "${design.title}" đã được chấp nhận.`,
        });
      }
    }
  }
  res.json({ message: "Đã hủy cảnh báo." });
};

// --- CRON JOB ---
cron.schedule("0 0 * * *", async () => {
  console.log("----- CRON JOB: Checking for expired warnings -----");
  const now = new Date();

  const expiredUsers = await User.find({
    isWarned: true,
    scheduledDeleteDate: { $lte: now },
  });

  if (expiredUsers.length > 0) {
    for (const u of expiredUsers) {
      await u.deleteOne();
      console.log(`Auto deleted user: ${u.email}`);
    }
  }

  const expiredDesigns = await Design.find({
    isWarned: true,
    scheduledDeleteDate: { $lte: now },
  });

  if (expiredDesigns.length > 0) {
    for (const d of expiredDesigns) {
      await d.deleteOne();
      console.log(`Auto deleted design: ${d.title}`);
    }
  }
});

module.exports = { warnUser, warnDesign, cancelWarning };
