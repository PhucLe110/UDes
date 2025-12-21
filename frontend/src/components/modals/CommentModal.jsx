import React, { useState, useEffect } from "react";
import Modal from "../ui/Modal";
import api from "../../utils/api";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";
import { formatTimeAgo } from "../../utils/helpers";

const CommentModal = ({ isOpen, onClose, designId }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const { showToast } = useToast();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    if (isOpen && designId) {
      loadComments();
    }
  }, [isOpen, designId]);

  const loadComments = async () => {
    try {
      const res = await api.get(`/designs/${designId}`);
      setComments(res.data.comments || []);
    } catch (error) {
      console.error(error);
    }
  };

  const handleSend = async () => {
    if (!text.trim()) {
      showToast("error", t("commentCannotBeEmpty"));
      return;
    }
    try {
      const res = await api.post(`/designs/${designId}/comments`, { text });
      setComments([...comments, res.data]);
      setText("");
    } catch (error) {
      showToast("error", "Failed to add comment");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("comments")}>
      <div className="comment-section mb-4 p-4 border border-custom rounded-lg h-[250px]">
        {comments.length === 0 ? (
          <p className="text-custom-secondary text-sm">{t("noComments")}</p>
        ) : (
          comments.map((c) => (
            <div key={c._id} className="flex items-start gap-3 mb-2">
              <div className="w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0">
                {c.author.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-custom-primary">
                  {c.author}
                </p>
                <p className="text-sm text-custom-secondary">{c.text}</p>
                <span className="text-xs text-custom-secondary">
                  {formatTimeAgo(c.timestamp, language)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t("commentPlaceholder")}
          className="flex-1 px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
        />
        <button
          onClick={handleSend}
          className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700"
        >
          {t("send")}
        </button>
      </div>
    </Modal>
  );
};

export default CommentModal;
