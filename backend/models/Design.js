const mongoose = require("mongoose");

const CommentSchema = new mongoose.Schema({
  author: { type: String, required: true },
  text: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const DesignSchema = new mongoose.Schema({
  title: { type: String, required: true },
  title_en: String,
  title_jp: String,
  description: { type: String, required: true },
  description_en: String,
  description_jp: String,
  author: { type: String, required: true },
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  likes: { type: Number, default: 0 },
  comments: [CommentSchema],
  image: { type: String, required: true },
  imageHash: { type: String, default: "" },
  hashtags: [String],
  aiScore: { type: Number, default: 0 },
  url: { type: String, default: "" },

  isWarned: { type: Boolean, default: false },
  warningReason: { type: String, default: "" },
  warningDate: { type: Date },
  scheduledDeleteDate: { type: Date },

  // --- CẬP NHẬT: Thêm ảnh kháng nghị ---
  appealContent: { type: String, default: "" },
  appealImage: { type: String, default: "" }, // Link ảnh minh chứng
  appealDate: { type: Date },

  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Design", DesignSchema);
