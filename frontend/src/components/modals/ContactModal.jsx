import React, { useState } from "react";
import Modal from "../ui/Modal";
import api from "../../utils/api";
import { useLanguage } from "../../context/LanguageContext";
import { useToast } from "../../context/ToastContext";

const ContactModal = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !message) {
      showToast("error", t("fillAllFields"));
      return;
    }

    setIsSending(true);
    try {
      await api.post("/auth/contact", { name, email, message });
      showToast("success", t("contactSent"));
      setName("");
      setEmail("");
      setMessage("");
      onClose();
    } catch (error) {
      showToast("error", "Lỗi gửi yêu cầu");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={t("contactUs")}>
      <div className="space-y-4">
        <div className="bg-purple-50 p-4 rounded-lg flex items-center gap-3 border border-purple-100">
          <div className="text-2xl text-purple-600">
            <i className="fas fa-headset"></i>
          </div>
          <p className="text-sm text-custom-secondary">
            Gửi thắc mắc hoặc báo lỗi cho chúng tôi. Phản hồi sẽ được gửi qua
            email của bạn.
          </p>
        </div>

        <div>
          <label className="text-sm font-medium text-custom-primary block mb-1">
            {t("contactName")}
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded bg-custom-white text-custom-primary"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-custom-primary block mb-1">
            {t("contactEmail")}
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2 rounded bg-custom-white text-custom-primary"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-custom-primary block mb-1">
            {t("contactMessage")}
          </label>
          <textarea
            rows="4"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full border p-2 rounded bg-custom-white text-custom-primary"
          ></textarea>
        </div>

        <button
          onClick={handleSubmit}
          disabled={isSending}
          className="w-full bg-purple-600 text-white py-2 rounded hover:bg-purple-700 font-bold flex justify-center items-center gap-2"
        >
          {isSending ? (
            <>
              <i className="fas fa-spinner fa-spin"></i> {t("sending")}
            </>
          ) : (
            <>
              <i className="fas fa-paper-plane"></i> {t("send")}
            </>
          )}
        </button>
      </div>
    </Modal>
  );
};

export default ContactModal;
