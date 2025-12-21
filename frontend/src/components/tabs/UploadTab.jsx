import React, { useState } from "react";
import api from "../../utils/api";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";
import AIAnalysisModal from "../modals/AIAnalysisModal";

const UploadTab = ({ onUploadSuccess }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [url, setUrl] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiData, setAiData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Cloudinary configuration
  const CLOUD_NAME = "dfug6xula";
  const UPLOAD_PRESET = "Udes_upload";

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const objectUrl = URL.createObjectURL(file);
      setPreviewImage(objectUrl);
    }
  };

  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: "POST", body: formData }
      );

      if (!res.ok) {
        throw new Error(`Cloudinary Error: ${res.statusText}`);
      }

      const data = await res.json();
      return data.secure_url;
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      throw new Error("Lỗi upload ảnh lên Cloud");
    }
  };

  const compressImageForAI = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 300;
          const scaleSize = MAX_WIDTH / img.width;

          canvas.width = scaleSize < 1 ? MAX_WIDTH : img.width;
          canvas.height = scaleSize < 1 ? img.height * scaleSize : img.height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          resolve(canvas.toDataURL("image/jpeg", 0.5));
        };
      };
    });
  };

  const handleUploadClick = async () => {
    if (!title || !description || !selectedFile) {
      showToast("error", t("fillAllFields"));
      return;
    }

    setIsProcessing(true);
    try {
      const compressedBase64 = await compressImageForAI(selectedFile);

      const aiResponse = await api.post("/designs/analyze", {
        image: compressedBase64,
      });

      const { aiScore, isDuplicate, imageHash } = aiResponse.data;

      setAiData({
        title,
        description,
        url,
        image: previewImage,
        aiScore,
        isDuplicate,
        imageHash,
        rawFile: selectedFile,
      });
      setAiModalOpen(true);
    } catch (error) {
      console.error(error);
      showToast(
        "error",
        "AI Analysis Failed: " +
          (error.response?.data?.message || error.message)
      );
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApprove = async () => {
    if (!aiData) return;
    if (aiData.isDuplicate) {
      showToast("error", t("duplicateDesign"));
      return;
    }

    setIsProcessing(true);
    try {
      // Upload original image to Cloudinary
      const cloudImageUrl = await uploadToCloudinary(aiData.rawFile);

      await api.post("/designs", {
        title: aiData.title,
        description: aiData.description,
        image: cloudImageUrl,
        url: aiData.url,
        imageHash: aiData.imageHash,
        hashtags: ["new", "design", "upload"],
      });

      showToast("success", t("uploadSuccess"));
      setAiModalOpen(false);

      setTitle("");
      setDescription("");
      setUrl("");
      setSelectedFile(null);
      setPreviewImage(null);

      onUploadSuccess();
    } catch (error) {
      showToast("error", error.message || "Upload failed");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = () => {
    showToast("info", t("designRejected"));
    setAiModalOpen(false);
  };

  return (
    <div className="tab-content">
      <div className="max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-custom-primary mb-6">
          {t("uploadTitle")}
        </h2>

        <div className="bg-custom-white p-8 rounded-2xl shadow-lg border border-custom">
          {/* File Input */}
          <div className="border-dashed border-custom rounded-lg p-8 text-center mb-6">
            {previewImage ? (
              <div className="relative">
                <img
                  src={previewImage}
                  alt="Preview"
                  className="max-h-64 mx-auto rounded-lg"
                />
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setPreviewImage(null);
                  }}
                  className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 w-8 h-8 flex items-center justify-center hover:bg-red-600"
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            ) : (
              <>
                <i className="fas fa-cloud-upload-alt text-4xl text-custom-secondary mb-4"></i>
                <p className="text-custom-secondary mb-4">
                  {t("uploadInstructions")}
                </p>
                <input
                  type="file"
                  id="designUpload"
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileSelect}
                />
                <button
                  onClick={() =>
                    document.getElementById("designUpload").click()
                  }
                  className="bg-purple-600 text-white px-6 py-2 rounded-md hover:bg-purple-700"
                >
                  {t("chooseFile")}
                </button>
              </>
            )}
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-custom-primary mb-2">
                {t("designTitle")}
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-custom-primary mb-2">
                {t("designDescription")}
              </label>
              <textarea
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-medium text-custom-primary mb-2">
                URL (optional)
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
              />
            </div>
            <button
              onClick={handleUploadClick}
              disabled={isProcessing}
              className={`w-full text-white py-3 rounded-md mt-6 font-semibold flex justify-center items-center ${
                isProcessing
                  ? "bg-purple-400 cursor-not-allowed"
                  : "bg-purple-600 hover:bg-purple-700"
              }`}
            >
              {isProcessing ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>{" "}
                  {t("aiAnalysis")}...
                </>
              ) : (
                t("uploadDesign")
              )}
            </button>
          </div>
        </div>
      </div>

      <AIAnalysisModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        data={aiData}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};

export default UploadTab;
