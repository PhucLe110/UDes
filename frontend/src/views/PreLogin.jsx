import React, { useEffect, useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import api from "../utils/api";
import DesignCard from "../components/designs/DesignCard";

const PreLogin = ({ onOpenRegister, onOpenLogin, onZoom }) => {
  const { t } = useLanguage();
  const [featuredDesigns, setFeaturedDesigns] = useState([]);

  useEffect(() => {
    // Load featured designs
    api
      .get("/designs")
      .then((res) => {
        const all = res.data.designs || [];
        // Sort by likes desc, take 6
        const sorted = all.sort((a, b) => b.likes - a.likes).slice(0, 6);
        setFeaturedDesigns(sorted);
      })
      .catch((err) => console.error(err));
  }, []);

  const scrollToFeatures = () => {
    document
      .getElementById("featuresSection")
      .scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div id="preLoginView" className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <div className="hero-section flex-grow flex items-center justify-center">
        <div className="text-center px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 slide-in">
            Nền tảng chia sẻ{" "}
            <span className="gradient-text">thiết kế sáng tạo</span>
          </h1>
          <p className="text-xl text-purple-100 mb-8 max-w-3xl mx-auto slide-in">
            {t("heroSubtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center slide-in">
            <button
              onClick={onOpenRegister}
              className="bg-white text-purple-600 px-8 py-4 rounded-full font-semibold text-lg hover:bg-purple-50 transition duration-300 transform hover:scale-105"
            >
              {t("getStarted")}
            </button>
            <button
              onClick={scrollToFeatures}
              className="border-2 border-white text-white px-8 py-4 rounded-full font-semibold text-lg hover:bg-white hover:text-purple-600 transition duration-300"
            >
              {t("feature")}
            </button>
          </div>
        </div>
      </div>

      {/* Featured Designs */}
      <div id="featuredDesigns" className="bg-custom-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-custom-primary mb-16">
            {t("featuredDesigns")}
          </h2>
          <div className="grid md:grid-cols-3 gap-8" id="featuredGrid">
            {featuredDesigns.map((design) => (
              <DesignCard
                key={design._id}
                design={design}
                context="featured"
                onClick={onOpenLogin} // Trigger login on click
                onLike={onOpenLogin}
                onSave={onOpenLogin}
                onComment={onOpenLogin}
                onZoom={onZoom}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div id="featuresSection" className="bg-custom-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-custom-primary mb-16">
            {t("featureTitle")}
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="floating-card bg-gradient-to-br from-purple-50 to-blue-50 p-8 rounded-2xl shadow-lg">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center text-white text-2xl mb-4">
                <i className="fas fa-cloud-upload-alt"></i>
              </div>
              <h3 className="text-xl font-semibold text-custom-primary mb-4">
                {t("feature1Title")}
              </h3>
              <p className="text-custom-secondary">{t("feature1Desc")}</p>
            </div>
            <div
              className="floating-card bg-gradient-to-br from-green-50 to-teal-50 p-8 rounded-2xl shadow-lg"
              style={{ animationDelay: "2s" }}
            >
              <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-teal-400 rounded-full flex items-center justify-center text-white text-2xl mb-4">
                <i className="fas fa-robot"></i>
              </div>
              <h3 className="text-xl font-semibold text-custom-primary mb-4">
                {t("feature2Title")}
              </h3>
              <p className="text-custom-secondary">{t("feature2Desc")}</p>
            </div>
            <div
              className="floating-card bg-gradient-to-br from-orange-50 to-red-50 p-8 rounded-2xl shadow-lg"
              style={{ animationDelay: "4s" }}
            >
              <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-red-400 rounded-full flex items-center justify-center text-white text-2xl mb-4">
                <i className="fas fa-heart"></i>
              </div>
              <h3 className="text-xl font-semibold text-custom-primary mb-4">
                {t("feature3Title")}
              </h3>
              <p className="text-custom-secondary">{t("feature3Desc")}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreLogin;
