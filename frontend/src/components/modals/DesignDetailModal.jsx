import React, { useState, useEffect } from "react";
import Modal from "../ui/Modal";
import api from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";
import { formatTimeAgo } from "../../utils/helpers";
import ConfirmationModal from "../ui/ConfirmationModal";

const DesignDetailModal = ({ isOpen, onClose, designId, onZoom }) => {
  const { user, updateLocalUserStorage, likedDesigns, savedDesigns } =
    useAuth();
  const { t, language } = useLanguage();
  const { showToast } = useToast();

  const [design, setDesign] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentInput, setCommentInput] = useState("");
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editInput, setEditInput] = useState("");

  // Confirmation State for deleting comment
  const [confirmDelete, setConfirmDelete] = useState({
    show: false,
    commentId: null,
  });

  useEffect(() => {
    if (isOpen && designId) {
      loadDesign();
    } else {
      setDesign(null);
      setComments([]);
    }
  }, [isOpen, designId]);

  const loadDesign = async () => {
    try {
      const res = await api.get(`/designs/${designId}`);
      setDesign(res.data);
      // Sort comments by timestamp
      const sortedComments =
        res.data.comments?.sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        ) || [];
      setComments(sortedComments);
    } catch (error) {
      console.error(error);
      showToast("error", "Cannot load design details");
    }
  };

  const handleLike = async () => {
    if (!user || !design) return;
    const isLiked = likedDesigns.some((d) => d._id === design._id);
    const newLikes = isLiked ? design.likes - 1 : design.likes + 1;

    try {
      await api.put(`/designs/${design._id}`, { likes: newLikes });
      setDesign({ ...design, likes: newLikes });
      updateLocalUserStorage("likes", design._id, isLiked ? "remove" : "add");
    } catch (error) {
      showToast("error", "Update like failed");
    }
  };

  const handleSave = () => {
    if (!user || !design) return;
    const isSaved = savedDesigns.some((d) => d._id === design._id);
    updateLocalUserStorage("saved", design._id, isSaved ? "remove" : "add");
  };

  const handleAddComment = async () => {
    if (!commentInput.trim()) {
      showToast("error", t("commentCannotBeEmpty"));
      return;
    }
    try {
      const res = await api.post(`/designs/${designId}/comments`, {
        text: commentInput,
      });
      // API returns the new comment
      setComments([...comments, res.data]);
      setCommentInput("");
    } catch (error) {
      showToast("error", "Failed to add comment");
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editInput.trim()) {
      showToast("error", t("commentCannotBeEmpty"));
      return;
    }
    try {
      const res = await api.put(`/designs/${designId}/comments/${commentId}`, {
        text: editInput,
      });
      // Update local list
      setComments(comments.map((c) => (c._id === commentId ? res.data : c)));
      setEditingCommentId(null);
    } catch (error) {
      showToast("error", error.response?.data?.message || "Failed to edit");
    }
  };

  const handleDeleteComment = async () => {
    const { commentId } = confirmDelete;
    try {
      await api.delete(`/designs/${designId}/comments/${commentId}`);
      setComments(comments.filter((c) => c._id !== commentId));
      showToast("success", t("commentDeleted"));
    } catch (error) {
      showToast("error", error.response?.data?.message || "Failed to delete");
    }
  };

  if (!design) return null;

  const isLiked = user && likedDesigns.some((d) => d._id === design._id);
  const isSaved = user && savedDesigns.some((d) => d._id === design._id);
  const title = design[`title_${language}`] || design.title;
  const description = design[`description_${language}`] || design.description;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="max-w-3xl">
      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: Image & Info */}
        <div>
          <img
            src={design.image}
            alt={title}
            className="w-full h-auto rounded-lg mb-4 cursor-zoom-in object-contain max-h-[500px]"
            onClick={() => onZoom && onZoom(design.image)}
          />
          <p className="text-custom-secondary text-sm mb-2">
            <span className="font-semibold">{t("by")}:</span> {design.author}
          </p>
          <p className="text-custom-primary mb-4">{description}</p>

          {design.url && (
            <div className="mb-3">
              <a
                href={design.url}
                target="_blank"
                rel="noreferrer"
                className="inline-block bg-purple-600 text-white px-4 py-1 rounded-md hover:bg-purple-700"
              >
                Visit Site
              </a>
            </div>
          )}

          <div className="flex items-center space-x-4">
            <button
              onClick={handleLike}
              className={`like-button ${
                isLiked
                  ? "liked text-red-500"
                  : "text-custom-secondary hover:text-red-500"
              }`}
            >
              <i
                className={`fas fa-heart ${isLiked ? "text-red-500" : ""}`}
              ></i>
              <span className="ml-1 text-custom-primary">{design.likes}</span>
            </button>
            <button
              onClick={handleSave}
              className={`save-button ${
                isSaved
                  ? "saved text-yellow-500"
                  : "text-custom-secondary hover:text-yellow-500"
              }`}
            >
              <i
                className={`fas fa-bookmark ${
                  isSaved ? "text-yellow-500" : ""
                }`}
              ></i>
            </button>
            <div className="text-custom-secondary">
              <i className="fas fa-comment"></i>
              <span className="ml-1">{comments.length}</span>
            </div>
          </div>
        </div>

        {/* Right: Comments */}
        <div>
          <h4 className="font-semibold text-custom-primary mb-3">
            {t("comments")}
          </h4>
          <div className="comment-section mb-4 p-4 border border-custom rounded-lg h-[300px]">
            {comments.length === 0 ? (
              <p className="text-custom-secondary text-sm">{t("noComments")}</p>
            ) : (
              comments.map((comment) => {
                const isMyComment = user && comment.author === user.name;
                const timeDiff =
                  (new Date() - new Date(comment.timestamp)) / 60000;
                const canEdit = isMyComment && timeDiff <= 5;
                const isEditing = editingCommentId === comment._id;

                return (
                  <div
                    key={comment._id}
                    className="flex items-start gap-3 mb-3"
                  >
                    <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white text-sm flex-shrink-0">
                      {comment.author.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-custom-primary">
                        {comment.author}
                      </p>

                      {isEditing ? (
                        <div className="flex gap-2 mt-1">
                          <input
                            type="text"
                            value={editInput}
                            onChange={(e) => setEditInput(e.target.value)}
                            className="w-full px-2 py-1 border border-custom rounded text-sm bg-custom-white text-custom-primary"
                          />
                          <button
                            onClick={() => handleEditComment(comment._id)}
                            className="text-xs text-blue-500"
                          >
                            {t("saveComment")}
                          </button>
                          <button
                            onClick={() => setEditingCommentId(null)}
                            className="text-xs text-gray-500"
                          >
                            {t("cancel")}
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-custom-secondary">
                          {comment.text}
                        </p>
                      )}

                      <span className="text-xs text-custom-secondary block mt-1">
                        {formatTimeAgo(comment.timestamp, language)}
                      </span>

                      {isMyComment && !isEditing && (
                        <div className="flex gap-2 mt-1">
                          {canEdit && (
                            <button
                              onClick={() => {
                                setEditingCommentId(comment._id);
                                setEditInput(comment.text);
                              }}
                              className="text-xs text-blue-500 hover:underline"
                            >
                              {t("editComment")}
                            </button>
                          )}
                          <button
                            onClick={() =>
                              setConfirmDelete({
                                show: true,
                                commentId: comment._id,
                              })
                            }
                            className="text-xs text-red-500 hover:underline"
                          >
                            {t("deleteComment")}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder={t("commentPlaceholder")}
              className="flex-1 px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
            />
            <button
              onClick={handleAddComment}
              className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700"
            >
              {t("send")}
            </button>
          </div>
        </div>
      </div>

      {/* Nested Modal for Delete Confirmation */}
      <ConfirmationModal
        isOpen={confirmDelete.show}
        onClose={() => setConfirmDelete({ show: false, commentId: null })}
        onConfirm={handleDeleteComment}
        title={t("confirmDeleteCommentTitle")}
        message={t("confirmDeleteCommentMessage")}
      />
    </Modal>
  );
};

export default DesignDetailModal;
