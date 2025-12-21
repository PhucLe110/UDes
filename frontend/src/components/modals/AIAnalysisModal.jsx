import React from "react";
import Modal from "../ui/Modal";
import { useLanguage } from "../../context/LanguageContext";

const AIAnalysisModal = ({ isOpen, onClose, data, onApprove, onReject }) => {
  const { t } = useLanguage();

  if (!data) return null;

  const { image, aiScore } = data;
  const isDuplicate = aiScore === 0;

  const bgGradient = isDuplicate
    ? "linear-gradient(135deg, #ff4757 0%, #ff6b81 100%)"
    : "linear-gradient(135deg, var(--primary-color) 0%, var(--secondary-color) 100%)";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("aiAnalysis")}
      maxWidth="max-w-2xl"
    >
      <div className="mb-4">
        <img
          src={image}
          alt="Analyzed Design"
          className="w-full h-48 object-contain rounded-lg bg-gray-100 mb-4"
        />
      </div>
      <div
        className="p-4 rounded-lg text-white mb-4"
        style={{ background: bgGradient }}
      >
        <p>
          🌱 <strong>{t("aiCreativity")}</strong>
          <span> {aiScore}%</span> -<span> {t("aiCreativityDesc")}</span>
        </p>
        <p>
          🎨 <strong>{t("aiColors")}</strong>
          <span> {t("aiColorsDesc")}</span>
        </p>
        <p>
          ⚡ <strong>{t("aiSuggestions")}</strong>
          <span>
            {" "}
            {isDuplicate ? t("aiSuggestionDuplicate") : t("aiSuggestionsDesc")}
          </span>
        </p>
        <p>
          ✅ <strong>{t("aiResult")}</strong>
          <span>
            {" "}
            {isDuplicate ? t("aiResultDuplicate") : t("aiResultSuccess")}
          </span>
        </p>
      </div>
      <div className="flex gap-2">
        <button
          onClick={onApprove}
          className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700"
        >
          {t("approve")}
        </button>
        <button
          onClick={onReject}
          className="bg-red-600 text-white px-3 py-2 rounded-md hover:bg-red-700"
        >
          {t("reject")}
        </button>
        <button
          onClick={onClose}
          className="bg-gray-600 text-white px-3 py-2 rounded-md hover:bg-gray-700"
        >
          {t("close")}
        </button>
      </div>
    </Modal>
  );
};

export default AIAnalysisModal;
