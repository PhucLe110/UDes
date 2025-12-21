const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: {
    type: String,
    default:
      "https://i.pinimg.com/1200x/a0/5c/bb/a05cbbae51343d0449fa60b8b4f392bc.jpg",
  },
  role: { type: String, enum: ["user", "admin"], default: "user" },

  resetPasswordToken: String,
  resetPasswordExpire: Date,

  isWarned: { type: Boolean, default: false },
  warningReason: { type: String, default: "" },
  warningDate: { type: Date },
  scheduledDeleteDate: { type: Date },

  // --- CẬP NHẬT: Thêm ảnh kháng nghị ---
  appealContent: { type: String, default: "" },
  appealImage: { type: String, default: "" },
  appealDate: { type: Date },

  createdAt: { type: Date, default: Date.now },
});

UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);
