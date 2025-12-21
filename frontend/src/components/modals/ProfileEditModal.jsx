import React, { useState, useEffect } from "react";
import Modal from "../ui/Modal";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";
import { avatars } from "../../utils/helpers";

const ProfileEditModal = ({ isOpen, onClose }) => {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [selectedAvatar, setSelectedAvatar] = useState("");

  useEffect(() => {
    if (user && isOpen) {
      setName(user.name);
      setSelectedAvatar(user.avatar);
    }
  }, [user, isOpen]);

  const handleSubmit = async () => {
    if (!name.trim()) {
      showToast("error", t("profileUpdateError"));
      return;
    }
    const success = await updateProfile(name, selectedAvatar);
    if (success) onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("editProfile")}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-custom-primary mb-2">
            {t("fullName")}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 border border-custom rounded-md focus:ring-2 focus:ring-purple-500 bg-custom-white text-custom-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-custom-primary mb-2">
            {t("selectAvatar")}
          </label>
          <div className="grid grid-cols-4 gap-4">
            {avatars.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt="Avatar option"
                onClick={() => setSelectedAvatar(url)}
                className={`w-16 h-16 rounded-full object-cover cursor-pointer hover:scale-110 transition-transform ${
                  selectedAvatar === url ? "border-4 border-purple-500" : ""
                }`}
              />
            ))}
          </div>
        </div>
        <button
          onClick={handleSubmit}
          className="w-full bg-purple-600 text-white py-3 rounded-md hover:bg-purple-700 font-semibold"
        >
          {t("saveChanges")}
        </button>
      </div>
    </Modal>
  );
};

export default ProfileEditModal;
