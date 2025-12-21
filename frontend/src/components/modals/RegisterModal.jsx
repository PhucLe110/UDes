import React, { useState } from "react";
import Modal from "../ui/Modal";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";

const RegisterModal = ({ isOpen, onClose, onSwitchToLogin }) => {
  const { register } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !password || !confirmPassword) {
      showToast("error", t("fillAllFields"));
      return;
    }
    if (password !== confirmPassword) {
      showToast("error", t("passwordNotMatch"));
      return;
    }

    const success = await register(name, email, password);
    if (success) {
      onSwitchToLogin(); // Switch to login after success
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("register")}>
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
            {t("email")}
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-custom rounded-md focus:ring-2 focus:ring-purple-500 bg-custom-white text-custom-primary"
          />
        </div>
        <div className="password-input-container">
          <label className="block text-sm font-medium text-custom-primary mb-2">
            {t("password")}
          </label>
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border border-custom rounded-md focus:ring-2 focus:ring-purple-500 bg-custom-white text-custom-primary"
          />
          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
          >
            <i
              className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
            ></i>
          </button>
        </div>
        <div className="password-input-container">
          <label className="block text-sm font-medium text-custom-primary mb-2">
            {t("confirmPassword")}
          </label>
          <input
            type={showPassword ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-4 py-2 border border-custom rounded-md focus:ring-2 focus:ring-purple-500 bg-custom-white text-custom-primary"
          />
        </div>
        <button
          onClick={handleSubmit}
          className="w-full bg-purple-600 text-white py-3 rounded-md hover:bg-purple-700 font-semibold"
        >
          {t("register")}
        </button>
        <p className="text-center text-sm text-custom-secondary">
          <span>{t("haveAccount")} </span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onSwitchToLogin();
            }}
            className="text-purple-600 hover:underline"
          >
            {t("loginNow")}
          </a>
        </p>
      </div>
    </Modal>
  );
};

export default RegisterModal;
