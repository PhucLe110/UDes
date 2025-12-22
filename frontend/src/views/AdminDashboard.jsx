import React, { useState, useEffect } from "react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Modal from "../components/ui/Modal";
import { useLanguage } from "../context/LanguageContext";

const AdminDashboard = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [designs, setDesigns] = useState([]);
  const [loading, setLoading] = useState(false);

  const [warnModal, setWarnModal] = useState({
    show: false,
    id: null,
    type: null,
  });
  const [warnReason, setWarnReason] = useState("");
  const [appealViewModal, setAppealViewModal] = useState({
    show: false,
    content: "",
    image: "",
    id: null,
    type: null,
  });

  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    else fetchDesigns();
  }, [activeTab]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get("/auth/users");
      setUsers(res.data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const fetchDesigns = async () => {
    setLoading(true);
    try {
      const res = await api.get("/designs?limit=1000");
      setDesigns(res.data.designs || []);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleSendWarning = async () => {
    if (!warnReason.trim()) {
      showToast("error", "Enter reason");
      return;
    }
    const { id, type } = warnModal;
    try {
      const endpoint =
        type === "user"
          ? `/auth/admin/warn/user/${id}`
          : `/auth/admin/warn/design/${id}`;
      await api.post(endpoint, { reason: warnReason });
      showToast("success", t("warnSent"));
      setWarnModal({ show: false, id: null, type: null });
      setWarnReason("");
      if (type === "user") fetchUsers();
      else fetchDesigns();
    } catch (error) {
      showToast("error", "Error");
    }
  };

  const handleCancelWarning = async (id, type) => {
    try {
      await api.post(`/auth/admin/cancel-warn/${type}/${id}`);
      showToast("success", t("warnCancelled"));
      setAppealViewModal({
        show: false,
        content: "",
        image: "",
        id: null,
        type: null,
      });
      if (type === "user") fetchUsers();
      else fetchDesigns();
    } catch (e) {
      showToast("error", "Error");
    }
  };

  if (!user || user.role !== "admin")
    return <div className="text-center py-20 text-red-500">Access Denied</div>;

  const renderStatus = (item, type) => {
    if (item.isWarned) {
      const daysLeft = Math.ceil(
        (new Date(item.scheduledDeleteDate) - new Date()) /
          (1000 * 60 * 60 * 24)
      );
      return (
        <div className="flex flex-col items-start gap-1">
          <span className="px-2 py-1 rounded text-xs bg-yellow-100 text-yellow-800 font-bold border border-yellow-300">
            ⚠ {daysLeft} {t("daysLeft")}
          </span>
          {item.appealContent ? (
            <button
              onClick={() =>
                setAppealViewModal({
                  show: true,
                  content: item.appealContent,
                  image: item.appealImage,
                  id: item._id,
                  type,
                })
              }
              className="text-xs text-purple-600 font-bold hover:underline animate-pulse"
            >
              📩 {t("viewAppeal")}
            </button>
          ) : (
            <button
              onClick={() => handleCancelWarning(item._id, type)}
              className="text-xs text-blue-600 hover:underline"
            >
              {t("cancelWarn")}
            </button>
          )}
        </div>
      );
    }
    return <span className="text-green-600 text-xs">{t("clean")}</span>;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow pt-24">
      <h1 className="text-2xl md:text-3xl font-bold text-custom-primary mb-6">
        {t("adminDashboard")}
      </h1>

      {/* New UI Tabs (Pills) */}
      <div className="flex space-x-4 mb-6">
        <button
          onClick={() => setActiveTab("users")}
          className={`px-6 py-2 rounded-full font-bold transition-all shadow-sm ${
            activeTab === "users"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300"
          }`}
        >
          {t("manageUsers")}
        </button>
        <button
          onClick={() => setActiveTab("designs")}
          className={`px-6 py-2 rounded-full font-bold transition-all shadow-sm ${
            activeTab === "designs"
              ? "bg-purple-600 text-white"
              : "bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300"
          }`}
        >
          {t("manageDesigns")}
        </button>
      </div>

      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="bg-custom-white rounded-lg shadow overflow-hidden border border-custom">
          <table className="w-full text-left">
            <thead className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm uppercase">
              <tr>
                <th className="p-4">Info</th>
                <th className="p-4">{t("status")}</th>
                <th className="p-4 text-center">{t("action")}</th>
              </tr>
            </thead>
            <tbody className="text-custom-primary text-sm">
              {activeTab === "users"
                ? users.map((u) => (
                    <tr
                      key={u._id}
                      className="border-b border-custom hover:bg-purple-400 dark:hover:bg-purple-400"
                    >
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={u.avatar}
                          className="w-10 h-10 rounded-full"
                          alt=""
                        />
                        <div>
                          <div className="font-bold">{u.name}</div>
                          <div className="text-xs text-custom-secondary">
                            {u.email}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">{renderStatus(u, "user")}</td>
                      <td className="p-4 text-center">
                        {u.role !== "admin" && !u.isWarned && (
                          <button
                            onClick={() =>
                              setWarnModal({
                                show: true,
                                id: u._id,
                                type: "user",
                              })
                            }
                            className="bg-yellow-500 text-white px-2 py-1 rounded text-xs hover:bg-yellow-600"
                          >
                            {t("warn")}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                : designs.map((d) => (
                    <tr
                      key={d._id}
                      className="border-b border-custom hover:bg-purple-400 dark:hover:bg-gray-700"
                    >
                      <td className="p-4 flex items-center gap-3">
                        <img
                          src={d.image}
                          className="w-16 h-12 rounded object-cover"
                          alt=""
                        />
                        <div>
                          <div className="font-bold truncate max-w-[200px]">
                            {d.title}
                          </div>
                          <div className="text-xs text-custom-secondary">
                            {d.author}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">{renderStatus(d, "design")}</td>
                      <td className="p-4 text-center">
                        {!d.isWarned && (
                          <button
                            onClick={() =>
                              setWarnModal({
                                show: true,
                                id: d._id,
                                type: "design",
                              })
                            }
                            className="bg-yellow-500 text-white px-2 py-1 rounded text-xs hover:bg-yellow-600"
                          >
                            {t("warn")}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={warnModal.show}
        onClose={() => setWarnModal({ show: false, id: null, type: null })}
        title={t("sendWarning")}
      >
        <div className="space-y-4">
          <textarea
            className="w-full border p-2 rounded bg-custom-white text-custom-primary"
            rows="4"
            placeholder={t("warnReasonPlaceholder")}
            value={warnReason}
            onChange={(e) => setWarnReason(e.target.value)}
          ></textarea>
          <button
            onClick={handleSendWarning}
            className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 font-bold"
          >
            {t("sendWarning")}
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={appealViewModal.show}
        onClose={() =>
          setAppealViewModal({
            show: false,
            content: "",
            image: "",
            id: null,
            type: null,
          })
        }
        title="Nội dung kháng nghị"
      >
        <div className="space-y-4">
          <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded text-sm text-custom-primary italic">
            "{appealViewModal.content}"
          </div>

          {/* Display evidence image or video */}
          {appealViewModal.image && (
            <div className="mt-2">
              <p className="text-xs text-custom-secondary mb-1">
                Minh chứng đính kèm:
              </p>
              {appealViewModal.image.match(/\.(mp4|webm|ogg|mov)$/i) ||
              appealViewModal.image.includes("/video/") ? (
                <video
                  controls
                  src={appealViewModal.image}
                  className="w-full max-h-60 rounded border border-custom"
                />
              ) : (
                <a
                  href={appealViewModal.image}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={appealViewModal.image}
                    alt="Proof"
                    className="max-h-48 rounded border border-custom cursor-pointer hover:opacity-90"
                  />
                </a>
              )}
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <button
              onClick={() =>
                handleCancelWarning(appealViewModal.id, appealViewModal.type)
              }
              className="flex-1 bg-green-600 text-white py-2 rounded hover:bg-green-700"
            >
              Chấp nhận (Gỡ phạt)
            </button>
            <button
              onClick={() =>
                setAppealViewModal({
                  show: false,
                  content: "",
                  image: "",
                  id: null,
                  type: null,
                })
              }
              className="flex-1 bg-gray-500 text-white py-2 rounded hover:bg-gray-600"
            >
              Đóng
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
