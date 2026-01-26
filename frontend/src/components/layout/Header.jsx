import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useTheme } from "../../context/ThemeContext";
import { formatTimeAgo } from "../../utils/helpers";
import { useToast } from "../../context/ToastContext";
import api from "../../utils/api";

const Header = ({
  activeTab,
  setActiveTab,
  onOpenLogin,
  onOpenRegister,
  onOpenProfile,
  onOpenDetail,
  onOpenAdmin,
  onOpenAppeal,
}) => {
  const { user, logout } = useAuth();
  const { t, changeLanguage, language } = useLanguage();
  const { toggleDarkMode } = useTheme();
  const { showToast } = useToast();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const notifTimeoutRef = useRef(null);

  // --- NOTIFICATION TRANSLATION FUNCTION ---
  const getTranslatedMessage = (msg) => {
    if (!msg) return "";

    if (!msg.includes("|")) return msg;

    const parts = msg.split("|");
    const type = parts[0];

    switch (type) {
      case "LIKE":
        return t("notif_like")
          .replace("{user}", parts[1])
          .replace("{design}", parts[2]);
      case "COMMENT":
        return t("notif_comment")
          .replace("{user}", parts[1])
          .replace("{design}", parts[2]);
      case "WARN_USER":
        return t("notif_warn_user")
          .replace("{reason}", parts[1])
          .replace("{date}", parts[2]);
      case "WARN_DESIGN":
        return t("notif_warn_design")
          .replace("{design}", parts[1])
          .replace("{reason}", parts[2])
          .replace("{date}", parts[3]);
      case "CANCEL_WARN_USER":
        return t("notif_cancel_warn_user");
      case "CANCEL_WARN_DESIGN":
        return t("notif_cancel_warn_design").replace("{design}", parts[1]);
      default:
        return msg;
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 5000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/notifications");
      setNotifications(res.data);
      const unread = res.data.filter((n) => !n.isRead).length;
      setUnreadCount(unread);
    } catch (e) {}
  };

  const handleNotificationEnter = () => {
    if (notifTimeoutRef.current) clearTimeout(notifTimeoutRef.current);
    setShowNotifications(true);
  };

  const handleNotificationLeave = () => {
    notifTimeoutRef.current = setTimeout(() => {
      setShowNotifications(false);
    }, 300);
  };

  const markAllRead = async () => {
    try {
      await api.put("/notifications/read");
      const updated = notifications.map((n) => ({ ...n, isRead: true }));
      setNotifications(updated);
      setUnreadCount(0);
      showToast("success", t("allNotificationsRead"));
    } catch (e) {}
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.isRead) {
      try {
        api.put(`/notifications/${notif._id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n._id === notif._id ? { ...n, isRead: true } : n)),
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (e) {}
    }

    const isWarning =
      notif.message.includes("CẢNH BÁO") || notif.message.startsWith("WARN_");

    if (isWarning) {
      const isDesign =
        notif.message.includes("THIẾT KẾ") ||
        notif.message.startsWith("WARN_DESIGN") ||
        notif.designId;
      const type = isDesign ? "design" : "user";
      const targetId = notif.designId || user._id;

      try {
        let targetImage = "";
        let existingAppeal = null;

        if (type === "design") {
          const res = await api.get(`/designs/${targetId}`);
          const design = res.data;
          targetImage = design.image;
          if (design.appealContent) {
            existingAppeal = {
              content: design.appealContent,
              image: design.appealImage,
            };
          }
        } else {
          const res = await api.get("/auth/profile");
          const userData = res.data;
          targetImage = userData.avatar;
          if (userData.appealContent) {
            existingAppeal = {
              content: userData.appealContent,
              image: userData.appealImage,
            };
          }
        }
        // Use the getTranslatedMessage function to retrieve the standardized content for display in the modal
        const displayMsg = getTranslatedMessage(notif.message);
        onOpenAppeal(targetId, type, displayMsg, targetImage, existingAppeal);
        setShowNotifications(false);
      } catch (error) {
        const displayMsg = getTranslatedMessage(notif.message);
        onOpenAppeal(targetId, type, displayMsg, "", null);
        setShowNotifications(false);
      }
    } else if (notif.designId) {
      onOpenDetail(notif.designId);
      setShowNotifications(false);
    }
  };

  const handleLogoClick = (e) => {
    e.preventDefault();
    if (user) setActiveTab("discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!user) {
    return (
      <nav className="header-pre-login fixed w-full top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <a
                href="#"
                onClick={handleLogoClick}
                className="text-2xl font-bold gradient-text mr-10 cursor-pointer"
              >
                UDes
              </a>
              <div className="hidden md:block">
                <div className="flex space-x-4">
                  {["discover", "upload", "library"].map((tab) => (
                    <button
                      key={tab}
                      onClick={onOpenLogin}
                      className="tab px-3 py-2 rounded-md text-sm font-medium text-white hover:text-purple-200"
                    >
                      {t(tab)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 hidden md:flex">
              <select
                value={language}
                onChange={(e) => changeLanguage(e.target.value)}
                className="language-selector px-3 py-2 rounded-md text-sm bg-transparent text-white border border-white/20 cursor-pointer"
              >
                <option value="vi" className="text-black bg-white">
                  🇻🇳 Tiếng Việt
                </option>
                <option value="jp" className="text-black bg-white">
                  🇯🇵 日本語
                </option>
                <option value="en" className="text-black bg-white">
                  🇺🇸 English
                </option>
              </select>
              <button
                onClick={toggleDarkMode}
                className="theme-toggle px-3 py-2 rounded-md text-sm text-white border border-white/20 hover:bg-white/10"
              >
                <i className="fas fa-moon"></i>
              </button>
              <button
                onClick={onOpenRegister}
                className="border-2 border-white text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-white hover:text-purple-600 transition"
              >
                {t("register")}
              </button>
              <button
                onClick={onOpenLogin}
                className="bg-white text-purple-600 px-4 py-2 rounded-md text-sm font-medium hover:bg-purple-100 transition"
              >
                {t("login")}
              </button>
            </div>
            <div className="md:hidden flex items-center">
              <button
                className="hamburger-menu text-white text-2xl"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                <i className="fas fa-bars"></i>
              </button>
            </div>
          </div>
        </div>
        <div className={`mobile-menu ${mobileMenuOpen ? "active" : ""}`}></div>
      </nav>
    );
  }

  return (
    <nav className="header-post-login fixed w-full top-0 z-40 border-b border-custom">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <a
              href="#"
              onClick={handleLogoClick}
              className="text-2xl font-bold gradient-text mr-10 cursor-pointer"
            >
              UDes
            </a>
            <div className="hidden md:block">
              <div className="flex space-x-4">
                {["discover", "upload", "library"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`tab px-3 py-2 rounded-md text-sm font-medium hover:text-purple-600 ${activeTab === tab ? "text-purple-600" : "text-custom-primary"}`}
                  >
                    {t(tab)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4 hidden md:flex">
            {user.role === "admin" && (
              <button
                onClick={onOpenAdmin}
                className="bg-red-500 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-red-600 flex items-center gap-1"
              >
                <i className="fas fa-user-shield"></i> Admin
              </button>
            )}

            <select
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="language-selector px-3 py-2 rounded-md text-sm text-custom-primary bg-custom-white border-custom cursor-pointer"
            >
              <option
                value="vi"
                className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white"
              >
                🇻🇳 Tiếng Việt
              </option>
              <option
                value="jp"
                className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white"
              >
                🇯🇵 日本語
              </option>
              <option
                value="en"
                className="bg-white text-gray-900 dark:bg-gray-800 dark:text-white"
              >
                🇺🇸 English
              </option>
            </select>

            <button
              onClick={toggleDarkMode}
              className="theme-toggle px-3 py-2 rounded-md text-sm text-custom-primary bg-custom-white border-custom hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <i className="fas fa-moon"></i>
            </button>

            <div
              className="relative"
              onMouseEnter={handleNotificationEnter}
              onMouseLeave={handleNotificationLeave}
            >
              <button
                id="notificationBtn"
                className="p-2 text-custom-secondary hover:text-purple-600 relative"
              >
                <i className="fas fa-bell"></i>
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full text-xs w-4 h-4 flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifications && (
                <div
                  id="notificationPanel"
                  className="notification-panel active bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 shadow-xl"
                >
                  <div className="p-4">
                    <h4 className="font-semibold text-custom-primary mb-3 text-lg">
                      {t("notifications")}
                    </h4>
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
                      {notifications.length === 0 ? (
                        <p className="text-sm text-custom-secondary text-center py-8 opacity-70">
                          {t("noNewNotifications")}
                        </p>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            className={`p-3 rounded-lg cursor-pointer border transition-all duration-200 ${notif.isRead ? "bg-gray-50 dark:bg-[#1e1e1e] border-transparent dark:border-gray-800" : "bg-blue-50 dark:bg-slate-700 border-l-4 border-l-blue-500 border-y-transparent border-r-transparent"} hover:bg-gray-100 dark:hover:bg-gray-800`}
                            onClick={() => handleNotificationClick(notif)}
                          >
                            <p
                              className={`text-sm font-medium leading-snug mb-1.5 ${notif.isRead ? "text-gray-600 dark:text-gray-300" : "text-gray-900 dark:text-white font-bold"}`}
                            >
                              {getTranslatedMessage(notif.message)}
                            </p>
                            <span
                              className={`text-xs block ${notif.isRead ? "text-gray-400 dark:text-gray-500" : "text-blue-600 dark:text-blue-300"}`}
                            >
                              {formatTimeAgo(notif.createdAt, language)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                    {notifications.length > 0 && (
                      <button
                        onClick={markAllRead}
                        className="mt-4 w-full bg-purple-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-purple-700 transition-colors shadow-md"
                      >
                        {t("markAllRead")}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <div
                className="w-8 h-8 rounded-full cursor-pointer overflow-hidden border border-purple-600"
                onClick={onOpenProfile}
              >
                <img
                  src={user.avatar}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-sm text-custom-secondary hidden lg:block">
                {user.name}
              </div>
            </div>
            <button
              onClick={logout}
              className="bg-purple-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-purple-700"
            >
              {t("logout")}
            </button>
          </div>
          <div className="md:hidden flex items-center">
            <button
              className="hamburger-menu text-custom-primary text-2xl"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              <i className="fas fa-bars"></i>
            </button>
          </div>
        </div>
      </div>
      <div className={`mobile-menu ${mobileMenuOpen ? "active" : ""}`}>
        {["discover", "upload", "library"].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setMobileMenuOpen(false);
            }}
            className="tab text-custom-primary hover:bg-gray-100"
          >
            {t(tab)}
          </button>
        ))}
        {user.role === "admin" && (
          <button
            onClick={() => {
              onOpenAdmin();
              setMobileMenuOpen(false);
            }}
            className="text-red-500 hover:bg-gray-100 font-bold"
          >
            {t("adminDashboard")}
          </button>
        )}
        <select
          value={language}
          onChange={(e) => {
            changeLanguage(e.target.value);
            setMobileMenuOpen(false);
          }}
          className="language-selector text-custom-primary"
        >
          <option value="vi">🇻🇳 Tiếng Việt</option>
          <option value="jp">🇯🇵 日本語</option>
          <option value="en">🇺🇸 English</option>
        </select>
        <button
          onClick={() => {
            toggleDarkMode();
            setMobileMenuOpen(false);
          }}
          className="theme-toggle text-custom-primary"
        >
          <span>
            <i className="fas fa-moon"></i>
          </span>{" "}
          <span>{t("darkMode")}</span>
        </button>
        <button
          onClick={() => {
            onOpenProfile();
            setMobileMenuOpen(false);
          }}
          className="text-custom-primary hover:bg-gray-100"
        >
          {t("editProfile")}
        </button>
        <button
          onClick={() => {
            logout();
            setMobileMenuOpen(false);
          }}
          className="text-custom-primary hover:bg-gray-100"
        >
          {t("logout")}
        </button>
      </div>
    </nav>
  );
};

export default Header;
