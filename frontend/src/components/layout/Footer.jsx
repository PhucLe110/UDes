import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";

const Footer = ({ setActiveTab, onOpenContact, onOpenLogin }) => {
  const { t } = useLanguage();
  const { user } = useAuth();

  const handleNavClick = (tab) => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    // Với các trang static (about, guide, policy) thì ai cũng xem được, không cần check user
    if (["about", "guide", "policy"].includes(tab)) {
      setActiveTab(tab);
    } else {
      if (user) {
        setActiveTab(tab);
      } else {
        onOpenLogin();
      }
    }
  };

  return (
    <footer className="bg-gradient-to-b from-gray-900 to-black text-white pt-16 pb-8 mt-auto border-t-4 border-purple-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-4">
            <h3 className="text-3xl font-bold gradient-text inline-block">
              UDes
            </h3>
            <p className="text-gray-400 text-sm italic">
              "{t("footerSlogan")}"
            </p>
            <div className="flex items-center gap-2 text-gray-400 text-sm mt-4">
              <i className="fas fa-map-marker-alt text-purple-500"></i>
              <span>{t("address")}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <i className="fas fa-envelope text-purple-500"></i>
              <span>phucleht110@gmail.com</span>
            </div>
            <div className="flex space-x-4 mt-6">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all transform hover:-translate-y-1"
              >
                <i className="fab fa-facebook-f"></i>
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-pink-600 hover:text-white transition-all transform hover:-translate-y-1"
              >
                <i className="fab fa-instagram"></i>
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center hover:bg-blue-400 hover:text-white transition-all transform hover:-translate-y-1"
              >
                <i className="fab fa-twitter"></i>
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold text-white mb-6 border-b border-gray-700 pb-2 inline-block">
              {t("quickLinks")}
            </h4>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => handleNavClick("discover")}
                  className="text-gray-400 hover:text-purple-400 transition-colors flex items-center gap-2"
                >
                  <i className="fas fa-compass text-xs"></i> {t("discover")}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick("upload")}
                  className="text-gray-400 hover:text-purple-400 transition-colors flex items-center gap-2"
                >
                  <i className="fas fa-cloud-upload-alt text-xs"></i>{" "}
                  {t("upload")}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick("library")}
                  className="text-gray-400 hover:text-purple-400 transition-colors flex items-center gap-2"
                >
                  <i className="fas fa-book text-xs"></i> {t("library")}
                </button>
              </li>
              {user && user.role === "admin" && (
                <li>
                  <button
                    onClick={() => handleNavClick("admin")}
                    className="text-red-400 hover:text-red-300 transition-colors flex items-center gap-2 font-bold"
                  >
                    <i className="fas fa-user-shield text-xs"></i>{" "}
                    {t("adminDashboard")}
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold text-white mb-6 border-b border-gray-700 pb-2 inline-block">
              {t("help")}
            </h4>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => handleNavClick("about")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {t("aboutUs")}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick("guide")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {t("userGuides")}
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleNavClick("policy")}
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  {t("privacyPolicy")}
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenContact}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-50 transition-all flex items-center gap-2 shadow-lg hover:shadow-purple-500/50 mt-2"
                >
                  <i className="fas fa-paper-plane"></i> {t("contactUs")}
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500 text-sm">
          <p>© 2025 UDes Project. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
