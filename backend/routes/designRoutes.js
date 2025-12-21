const express = require("express");
const {
  getDesigns,
  getDesignById,
  uploadDesign,
  analyzeDesignAI,
  updateDesign,
  deleteDesign,
  addComment,
  updateComment,
  deleteComment,
  submitDesignAppeal,
} = require("../controllers/designController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();

router.post("/analyze", protect, analyzeDesignAI);
router.route("/").get(getDesigns).post(protect, uploadDesign);
router
  .route("/:id")
  .get(getDesignById)
  .put(protect, updateDesign)
  .delete(protect, deleteDesign);
router.route("/:id/comments").post(protect, addComment);
router
  .route("/:designId/comments/:commentId")
  .put(protect, updateComment)
  .delete(protect, deleteComment);
router.post("/:id/appeal", protect, submitDesignAppeal); // Kháng nghị Design

module.exports = router;
