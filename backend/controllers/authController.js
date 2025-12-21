const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const sendEmail = require("../utils/sendEmail");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });
};

const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please enter all fields" });
  }

  const userExists = await User.findOne({ email });

  if (userExists) {
    return res.status(400).json({ message: "User already exists" });
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: "Invalid user data" });
  }
};

const loginUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: user.role,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: "Invalid credentials" });
  }
};

const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

const updateUserProfile = async (req, res) => {
  const user = await User.findById(req.user.id);

  if (user) {
    user.name = req.body.name || user.name;
    user.avatar = req.body.avatar || user.avatar;

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      avatar: updatedUser.avatar,
      token: generateToken(updatedUser._id),
    });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

const forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (!user) {
    return res
      .status(404)
      .json({ message: "Email không tồn tại trong hệ thống" });
  }

  const resetToken = Math.floor(100000 + Math.random() * 900000).toString();

  user.resetPasswordToken = resetToken;
  user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  await user.save();

  const message = `
    <h1>Yêu cầu đặt lại mật khẩu</h1>
    <p>Mã xác nhận (OTP) của bạn là:</p>
    <h2 style="color: purple; letter-spacing: 5px;">${resetToken}</h2>
    <p>Mã này sẽ hết hạn sau 10 phút.</p>
  `;

  try {
    await sendEmail({
      email: user.email,
      subject: "UDes - Mã xác nhận đặt lại mật khẩu",
      message,
    });

    res.json({ message: "Email sent" });
  } catch (error) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    console.error(error);
    res.status(500).json({ message: "Không thể gửi email. Vui lòng thử lại." });
  }
};

const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const user = await User.findOne({
    email,
    resetPasswordToken: otp,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res
      .status(400)
      .json({ message: "Mã OTP không đúng hoặc đã hết hạn" });
  }

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();

  res.json({ message: "Mật khẩu đã được đặt lại thành công" });
};

const submitAppeal = async (req, res) => {
  const { content, image } = req.body;
  const user = await User.findById(req.user.id);

  if (user) {
    user.appealContent = content;
    user.appealImage = image || "";
    user.appealDate = Date.now();
    await user.save();
    res.json({ message: "Đã gửi kháng nghị thành công" });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

const getAllUsers = async (req, res) => {
  const users = await User.find({});
  res.json(users);
};

const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    await user.deleteOne();
    res.json({ message: "User removed" });
  } else {
    res.status(404).json({ message: "User not found" });
  }
};

// --- HÀM MỚI: CONTACT SUPPORT ---
const contactSupport = async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ message: "Vui lòng nhập đủ thông tin" });
  }

  const emailContent = `
    <h2>YÊU CẦU HỖ TRỢ TỪ UDES</h2>
    <p><strong>Người gửi:</strong> ${name}</p>
    <p><strong>Email phản hồi:</strong> ${email}</p>
    <hr />
    <h3>Nội dung:</h3>
    <p style="background: #f4f4f4; padding: 15px; border-radius: 5px;">${message}</p>
  `;

  try {
    await sendEmail({
      email: process.env.EMAIL_USER,
      subject: `[UDes Support] Tin nhắn từ ${name}`,
      message: emailContent,
    });

    res.json({ message: "Đã gửi yêu cầu hỗ trợ thành công!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi gửi mail hỗ trợ" });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  updateUserProfile,
  forgotPassword,
  resetPassword,
  submitAppeal,
  getAllUsers,
  deleteUser,
  contactSupport,
};
