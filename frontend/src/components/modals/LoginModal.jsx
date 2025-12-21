import React, { useState } from "react";
import Modal from "../ui/Modal";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";

const LoginModal = ({
  isOpen,
  onClose,
  onSwitchToRegister,
  onSwitchToForgot,
}) => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (!email || !password) {
      showToast("error", t("fillAllFields"));
      return;
    }
    const success = await login(email, password);
    if (success) {
      onClose();
      setEmail("");
      setPassword("");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("login")}>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-custom-primary mb-2">
            {t("email")}
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 border border-custom rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-custom-white text-custom-primary"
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
            className="w-full px-4 py-2 border border-custom rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-custom-white text-custom-primary"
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
        <div className="flex justify-between text-sm">
          <label className="flex items-center text-custom-secondary">
            <input type="checkbox" className="mr-2" />
            <span>{t("rememberMe")}</span>
          </label>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onSwitchToForgot();
            }}
            className="text-purple-600 hover:underline"
          >
            {t("forgotPassword")}
          </a>
        </div>
        <button
          onClick={handleSubmit}
          className="w-full bg-purple-600 text-white py-3 rounded-md hover:bg-purple-700 font-semibold"
        >
          {t("login")}
        </button>
        <p className="text-center text-sm text-custom-secondary">
          <span>{t("noAccount")} </span>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onSwitchToRegister();
            }}
            className="text-purple-600 hover:underline"
          >
            {t("registerNow")}
          </a>
        </p>
      </div>
    </Modal>
  );
};

export default LoginModal;
