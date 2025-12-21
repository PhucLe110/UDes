import React from "react";
import { useLanguage } from "../../context/LanguageContext";

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[6000]"
      onClick={onClose}
    >
      <div
        className="bg-custom-white p-6 rounded-xl shadow-lg max-w-sm w-[90%] text-center border border-custom"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-xl font-bold text-custom-primary mb-4">{title}</h3>
        <p className="text-custom-secondary mb-6">{message}</p>
        <div className="flex justify-center gap-3">
          <button
            className="px-5 py-2 rounded-lg font-semibold bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition"
            onClick={onClose}
          >
            {t("cancel")}
          </button>
          <button
            className="px-5 py-2 rounded-lg font-semibold bg-red-500 text-white hover:bg-red-600 transition"
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {t("confirm")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
