import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

const DesignCard = ({
  design,
  context, // 'library', 'discover', 'featured'
  onLike,
  onSave,
  onComment,
  onDelete,
  onClick,
  onZoom,
}) => {
  const { t, language } = useLanguage();
  const { user, likedDesigns, savedDesigns } = useAuth();

  const title = design[`title_${language}`] || design.title;
  const description = design[`description_${language}`] || design.description;

  const isMyDesign = user && design.authorId === user._id;
  const isLiked = user && likedDesigns.some((d) => d._id === design._id);
  const isSaved = user && savedDesigns.some((d) => d._id === design._id);
  const showOverlay = user !== null;

  const handleAction = (e, action) => {
    e.stopPropagation();
    action();
  };

  return (
    <div
      className="design-card bg-custom-white rounded-2xl shadow-lg overflow-hidden stagger-item border border-custom cursor-pointer"
      style={{ transform: "translateY(0)" }} // Reset transform base, hover handled by CSS
      onClick={() => onClick(design._id)}
    >
      <div className="relative group">
        <img
          src={design.image}
          alt={title}
          className="w-full h-48 object-cover"
        />

        {/* Overlay */}
        {showOverlay && (
          <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
            {design.url && design.url.trim() !== "" && (
              <a
                href={design.url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="bg-white text-black px-3 py-1 rounded hover:bg-gray-200"
              >
                Visit Site
              </a>
            )}
            <button
              onClick={(e) => handleAction(e, () => onZoom(design.image))}
              className="bg-white text-black px-3 py-1 rounded hover:bg-gray-200"
            >
              Zoom
            </button>
          </div>
        )}

        {/* Badge in Library */}
        {context === "library" && (isMyDesign || isLiked || isSaved) && (
          <div className="absolute top-3 right-3 bg-purple-600 text-white px-2 py-1 rounded-full text-xs">
            {isMyDesign
              ? t("yourDesign")
              : isLiked
              ? t("liked")
              : isSaved
              ? t("saved")
              : ""}
          </div>
        )}
      </div>

      <div className="p-4">
        <h3 className="font-semibold text-lg text-custom-primary mb-2 truncate">
          {title}
        </h3>
        <p className="text-custom-secondary text-sm mb-3 truncate">
          {description}
        </p>
        <div className="flex justify-between items-center mb-3">
          <span className="text-sm text-custom-secondary truncate max-w-[120px]">
            {t("by")}: {design.author}
          </span>
          <div className="flex space-x-4">
            {/* Like Button */}
            <button
              onClick={(e) => handleAction(e, () => onLike(design._id))}
              className={`like-button ${isLiked ? "liked" : ""}`}
            >
              <i
                className={`fas fa-heart ${
                  isLiked ? "text-red-500" : "text-custom-secondary"
                }`}
              ></i>
              <span className="text-sm ml-1">{design.likes}</span>
            </button>

            {/* Save Button */}
            <button
              onClick={(e) => handleAction(e, () => onSave(design._id))}
              className={`save-button ${isSaved ? "saved" : ""}`}
            >
              <i
                className={`fas fa-bookmark ${
                  isSaved ? "text-yellow-500" : "text-custom-secondary"
                }`}
              ></i>
            </button>

            {/* Comment Button */}
            <button
              onClick={(e) => handleAction(e, () => onComment(design._id))}
              className="comment-button text-custom-secondary hover:text-purple-600"
            >
              <i className="fas fa-comment"></i>
              <span className="text-sm ml-1">
                {design.comments ? design.comments.length : 0}
              </span>
            </button>

            {/* Delete Button (Library Only) */}
            {isMyDesign && context === "library" && (
              <button
                onClick={(e) => handleAction(e, () => onDelete(design._id))}
                className="delete-button text-red-500 hover:text-red-700 ml-2"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesignCard;
