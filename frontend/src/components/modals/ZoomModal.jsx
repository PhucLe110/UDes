import React, { useState } from "react";

const ZoomModal = ({ isOpen, imageSrc, onClose }) => {
  const [scale, setScale] = useState(1);

  if (!isOpen || !imageSrc) return null;

  const toggleZoom = (e) => {
    e.stopPropagation();
    setScale(scale === 1 ? 2 : 1);
  };

  const handleClose = () => {
    setScale(1);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[5500]"
      onClick={handleClose}
    >
      <img
        src={imageSrc}
        alt="Zoomed"
        className="max-w-full max-h-full object-contain transition-transform duration-300"
        style={{
          transform: `scale(${scale})`,
          cursor: scale === 1 ? "zoom-in" : "zoom-out",
        }}
        onClick={toggleZoom}
      />
      <button
        onClick={handleClose}
        className="absolute top-4 right-4 text-white text-3xl hover:text-gray-300"
      >
        &times;
      </button>
    </div>
  );
};

export default ZoomModal;
