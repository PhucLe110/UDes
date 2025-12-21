import React from "react";
import { useLanguage } from "../context/LanguageContext";

const AboutUs = ({ onBack }) => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 pb-12 transition-colors duration-300">
      {/* 1. Hero Section */}
      <div className="relative bg-gradient-to-br from-purple-900 to-indigo-900 text-white py-24 px-4 overflow-hidden mb-12 shadow-xl">
        <div className="absolute inset-0 opacity-20 mix-blend-overlay">
          <img
            src="https://images.unsplash.com/photo-1558655146-d09347e92766?q=80&w=2000&auto=format&fit=crop"
            alt="Background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="relative max-w-4xl mx-auto text-center z-10">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight drop-shadow-lg">
            {t("aboutHeroTitle")}
          </h1>
          <p className="text-xl md:text-2xl text-purple-100 font-light leading-relaxed max-w-2xl mx-auto drop-shadow-md">
            {t("aboutHeroSub")}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 2. Story Section */}
        <div className="flex flex-col md:flex-row items-center gap-12 mb-20">
          <div className="md:w-1/2">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=800&auto=format&fit=crop"
                alt="Our Story"
                className="relative rounded-2xl shadow-2xl transform transition-transform duration-500 border border-gray-200 dark:border-gray-700"
              />
            </div>
          </div>
          <div className="md:w-1/2">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-12 h-1 bg-purple-600 rounded"></span>
              <h2 className="text-purple-600 dark:text-purple-400 font-bold uppercase tracking-widest text-sm">
                Câu chuyện
              </h2>
            </div>
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
              {t("storyTitle")}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-8 text-justify">
              {t("storyContent")}
            </p>

            {/* Stats */}
            <div className="bg-purple-50 dark:bg-purple-900/10 rounded-xl p-6 border border-purple-100 dark:border-purple-800">
              <div className="grid grid-cols-3 gap-6 text-center">
                <div>
                  <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-1">
                    10K+
                  </div>
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {t("statUsers")}
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                    50K+
                  </div>
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {t("statDesigns")}
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-pink-600 dark:text-pink-400 mb-1">
                    5+
                  </div>
                  <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    {t("statCountries")}
                  </div>
                </div>
              </div>

              {/* --- CẬP NHẬT: THÊM DÒNG MỤC TIÊU --- */}
              <div className="text-center mt-4 pt-4 border-t border-purple-200 dark:border-purple-700">
                <span className="inline-block px-4 py-1 bg-white dark:bg-gray-800 text-purple-600 dark:text-purple-300 rounded-full text-xs font-bold tracking-widest shadow-sm border border-purple-100 dark:border-gray-600">
                  ⭐ {t("targetLabel")}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Core Values */}
        <div className="mb-24">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Giá Trị Cốt Lõi
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border-b-4 border-purple-500 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center text-3xl mb-6 shadow-sm">
                <i className="fas fa-lightbulb"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {t("val1Title")}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {t("val1Desc")}
              </p>
            </div>
            {/* Card 2 */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border-b-4 border-blue-500 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-3xl mb-6 shadow-sm">
                <i className="fas fa-shield-alt"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {t("val2Title")}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {t("val2Desc")}
              </p>
            </div>
            {/* Card 3 */}
            <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border-b-4 border-pink-500 hover:-translate-y-2 transition-transform duration-300">
              <div className="w-16 h-16 bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400 rounded-full flex items-center justify-center text-3xl mb-6 shadow-sm">
                <i className="fas fa-users"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                {t("val3Title")}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {t("val3Desc")}
              </p>
            </div>
          </div>
        </div>

        {/* 4. Back Button */}
        <div className="text-center pb-10">
          <button
            onClick={onBack}
            className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-white transition-all duration-200 bg-gray-900 dark:bg-gray-700 hover:bg-gray-800 dark:hover:bg-gray-600 rounded-full focus:outline-none shadow-lg hover:shadow-xl"
          >
            <i className="fas fa-arrow-left mr-2 transition-transform group-hover:-translate-x-1"></i>
            {t("backHome")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AboutUs;
