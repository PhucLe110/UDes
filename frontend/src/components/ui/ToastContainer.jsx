import React from "react";
import { useToast } from "../../context/ToastContext";

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.type === "success" && (
            <i className="fas fa-check-circle icon"></i>
          )}
          {toast.type === "error" && (
            <i className="fas fa-times-circle icon"></i>
          )}
          {toast.type === "info" && <i className="fas fa-info-circle icon"></i>}
          <span className="message">{toast.message}</span>
          {/* Optional: Close button */}
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
