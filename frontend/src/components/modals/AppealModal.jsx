import React, { useState, useEffect } from "react";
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

  // Fill with previous appeal if exists; otherwise leave empty
  const [content, setContent] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isSending, setIsSending] = useState(false);

  // Cloudinary configuration
  const CLOUD_NAME = "dfug6xula";
  const UPLOAD_PRESET = "Udes_upload";

  // Reset or load data on modal open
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
    if (existingAppeal?.content) return; // Disable editing if already submitted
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
        { method: "POST", body: formData }
      );
      const data = await res.json();
      return data.secure_url;
    } catch (error) {
      console.error("Cloudinary error:", error);
      throw new Error("Lỗi upload minh chứng");
    }
  };

  const handleSend = async () => {
    if (!content.trim()) return showToast("error", "Vui lòng nhập nội dung");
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
      showToast("error", error.message || "Lỗi gửi");
    } finally {
      setIsSending(false);
    }
  };

  const isReadOnly = !!(existingAppeal && existingAppeal.content); // Read-only mode

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isReadOnly ? "Đã gửi kháng nghị" : t("appeal")}
    >
      <div className="space-y-4 max-h-[80vh] overflow-y-auto pr-1">
        {/* Display image of the penalized entity (Design or User Avatar) */}
        {targetImage && (
          <div className="flex justify-center mb-4 bg-gray-100 rounded p-2">
            <img
              src={targetImage}
              alt="Target"
              className="h-32 object-contain rounded"
            />
          </div>
        )}

        <div className="bg-red-50 border-l-4 border-red-500 p-4 text-sm text-red-700">
          <strong>Lý do phạt:</strong> {warningReason}
        </div>

        {isReadOnly && (
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 text-sm text-yellow-800 font-medium">
            ⏳ Bạn đã gửi kháng nghị. Vui lòng chờ Admin phản hồi.
          </div>
        )}

        <div>
          <p className="text-sm text-custom-secondary mb-1">
            Nội dung giải trình:
          </p>
          <textarea
            className={`w-full border p-2 rounded bg-custom-white text-custom-primary ${
              isReadOnly ? "opacity-70 cursor-not-allowed" : ""
            }`}
            rows="4"
            placeholder={t("appealPlaceholder")}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={isReadOnly}
          ></textarea>
        </div>

        {/* Evidence image/video section */}
        <div>
          <p className="text-sm text-custom-secondary mb-2">
            Đính kèm ảnh hoặc video minh chứng:
          </p>
          {!isReadOnly && (
            <input
              type="file"
              accept="image/*, video/*"
              onChange={handleFileChange}
              className="block w-full text-sm text-gray-500..."
            />
          )}
          {preview && (
            <div className="mt-2 relative inline-block">
              {/* Check file extension or file type to render the appropriate tag */}
              {selectedFile && selectedFile.type.startsWith("video/") ? (
                <video
                  src={preview}
                  controls
                  className="h-32 rounded border border-gray-300"
                />
              ) : (
                <img
                  src={preview}
                  alt="Proof"
                  className="h-24 rounded border border-gray-300"
                />
              )}

              {!isReadOnly && (
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setPreview(null);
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
            {isSending ? "Đang gửi..." : t("sendAppeal")}
          </button>
        ) : (
          <button
            onClick={onClose}
            className="w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600 font-bold"
          >
            Đóng
          </button>
        )}
      </div>
    </Modal>
  );
};

export default AppealModal;
