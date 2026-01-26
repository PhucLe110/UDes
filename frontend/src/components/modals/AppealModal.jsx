import React, { useState, useEffect, useRef } from "react";
import Modal from "../ui/Modal";
import api from "../../utils/api";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";

const AppealModal = ({
  isOpen,
  onClose,
  targetId,
  type,
  warningReason,
  targetImage,
  existingAppeal,
}) => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [content, setContent] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isSending, setIsSending] = useState(false);
  const fileInputRef = useRef(null);

  const CLOUD_NAME = "dfug6xula";
  const UPLOAD_PRESET = "Udes_upload";

  useEffect(() => {
    if (isOpen) {
      if (existingAppeal && existingAppeal.content) {
        setContent(existingAppeal.content);
        if (existingAppeal.image) setPreview(existingAppeal.image);
      } else {
        setContent("");
        setPreview(null);
        setSelectedFile(null);
      }
    }
  }, [isOpen, existingAppeal]);

  const handleFileChange = (e) => {
    if (existingAppeal?.content) return;
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/auto/upload`,
        { method: "POST", body: formData },
      );
      const data = await res.json();
      return data.secure_url;
    } catch (error) {
      throw new Error("Lỗi upload minh chứng");
    }
  };

  const handleSend = async () => {
    if (!content.trim()) return showToast("error", t("commentCannotBeEmpty"));
    setIsSending(true);
    try {
      let imageUrl = "";
      if (selectedFile) imageUrl = await uploadToCloudinary(selectedFile);

      const endpoint =
        type === "user" ? "/auth/appeal" : `/designs/${targetId}/appeal`;
      await api.post(endpoint, { content, image: imageUrl });

      showToast("success", t("appealSent"));
      onClose();
    } catch (error) {
      showToast("error", error.message || "Error");
    } finally {
      setIsSending(false);
    }
  };

  const isReadOnly = !!(existingAppeal && existingAppeal.content);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isReadOnly ? t("hasAppealed") : t("appeal")}
    >
      <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-1 custom-scrollbar">
        {targetImage && (
          <div className="flex justify-center mb-4 bg-gray-100 dark:bg-gray-800 rounded p-2 border border-gray-200 dark:border-gray-700">
            <img
              src={targetImage}
              alt="Target"
              className="h-32 object-contain rounded"
            />
          </div>
        )}

        <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 text-sm text-red-700 dark:text-red-300">
          <strong>{t("reasonLabel")} </strong> {warningReason}
        </div>

        {isReadOnly && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-3 text-sm text-yellow-800 dark:text-yellow-300 font-medium">
            ⏳ {t("appealedMsg")}
          </div>
        )}

        <div>
          <p className="text-sm text-custom-secondary mb-1">
            {t("explainLabel")}
          </p>
          <textarea
            className={`w-full border p-2 rounded bg-custom-white text-custom-primary ${isReadOnly ? "opacity-70 cursor-not-allowed" : ""}`}
            rows="4"
            placeholder={t("appealPlaceholder")}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isReadOnly}
          ></textarea>
        </div>

        <div>
          <p className="text-sm text-custom-secondary mb-2">
            {t("attachLabel")}
          </p>

          {!isReadOnly && (
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                ref={fileInputRef}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current.click()}
                className="px-4 py-2 rounded-full bg-purple-100 text-purple-700 font-semibold text-sm hover:bg-purple-200 transition-colors"
              >
                {t("chooseFile")}
              </button>
              <span className="text-sm text-custom-secondary italic">
                {selectedFile ? selectedFile.name : t("noFileChosen")}
              </span>
            </div>
          )}

          {preview && (
            <div className="mt-3 relative inline-block">
              {selectedFile && selectedFile.type.startsWith("video/") ? (
                <video
                  src={preview}
                  controls
                  className="h-24 rounded border border-gray-300 dark:border-gray-600"
                />
              ) : (
                <img
                  src={preview}
                  alt="Proof"
                  className="h-24 rounded border border-gray-300 dark:border-gray-600"
                />
              )}

              {!isReadOnly && (
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setPreview(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                >
                  &times;
                </button>
              )}
            </div>
          )}
        </div>

        {!isReadOnly ? (
          <button
            onClick={handleSend}
            disabled={isSending}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-bold"
          >
            {isSending ? t("sending") : t("sendAppeal")}
          </button>
        ) : (
          <button
            onClick={onClose}
            className="w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600 font-bold"
          >
            {t("close")}
          </button>
        )}
      </div>
    </Modal>
  );
};

export default AppealModal;
