import React, { useState } from "react";
import Modal from "../ui/Modal";
import api from "../../utils/api";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";

const ForgotPasswordModal = ({ isOpen, onClose, onSwitchToLogin }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleSendCode = async () => {
    if (!email) {
      showToast("error", t("enterEmailForCode"));
      return;
    }
    try {
      showToast("info", t("sendingEmail"));
      await api.post("/auth/forgot-password", { email });
      showToast("success", t("otpSent"));
      setStep(2);
    } catch (error) {
      showToast("error", error.response?.data?.message || t("invalidEmail"));
    }
  };

  const handleReset = async () => {
    if (!resetCode || !newPassword || !confirmNewPassword) {
      showToast("error", t("fillAllFields"));
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showToast("error", t("passwordNotMatch"));
      return;
    }
    try {
      await api.post("/auth/reset-password", {
        email,
        otp: resetCode,
        newPassword,
      });
      showToast("success", t("resetPasswordSuccess"));
      onSwitchToLogin();
      setStep(1);
      setEmail("");
      setResetCode("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      showToast("error", error.response?.data?.message || t("invalidCode"));
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("forgotPassword")}>
      {step === 1 ? (
        <div className="space-y-4">
          <p className="text-custom-secondary text-sm">
            {t("enterEmailForCode")}
          </p>
          <div>
            <label className="block text-sm font-medium text-custom-primary mb-2">
              {t("email")}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
            />
          </div>
          <button
            onClick={handleSendCode}
            className="w-full bg-purple-600 text-white py-3 rounded-md hover:bg-purple-700 font-semibold"
          >
            {t("sendVerificationCode")}
          </button>
          <p className="text-center text-sm text-custom-secondary">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                onSwitchToLogin();
              }}
              className="text-purple-600 hover:underline"
            >
              {t("backToLogin")}
            </a>
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-custom-secondary text-sm">
            {t("codeSentEnterNewPassword")}
          </p>
          <div>
            <label className="block text-sm font-medium text-custom-primary mb-2">
              {t("verificationCode")}
            </label>
            <input
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              className="w-full px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
            />
          </div>
          <div className="password-input-container">
            <label className="block text-sm font-medium text-custom-primary mb-2">
              {t("newPassword")}
            </label>
            <input
              type={showPassword ? "text" : "password"}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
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
              {t("confirmNewPassword")}
            </label>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="w-full px-4 py-2 border border-custom rounded-md bg-custom-white text-custom-primary"
            />
          </div>
          <button
            onClick={handleReset}
            className="w-full bg-purple-600 text-white py-3 rounded-md hover:bg-purple-700 font-semibold"
          >
            {t("resetPassword")}
          </button>
        </div>
      )}
    </Modal>
  );
};

export default ForgotPasswordModal;
