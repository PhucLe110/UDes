import React from "react";

const Modal = ({ isOpen, onClose, title, children, maxWidth = "max-w-md" }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 modal-animation"
      onClick={onClose}
    >
      <div
        className={`bg-custom-white rounded-2xl p-6 ${maxWidth} w-full mx-4 border border-custom`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-custom-primary">{title}</h2>
          <button
            onClick={onClose}
            className="text-custom-secondary hover:text-purple-600 text-xl"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
