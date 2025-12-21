import React from "react";
import { useLanguage } from "../context/LanguageContext";

const PrivacyPolicy = ({ onBack }) => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 pb-12 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header Block */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl p-12 text-white text-center shadow-xl mb-12 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
          <div className="relative z-10">
            <i className="fas fa-shield-virus text-6xl mb-6 opacity-90 drop-shadow-md"></i>
            <h1 className="text-4xl font-bold mb-4 tracking-wide">
              {t("policyHeroTitle")}
            </h1>
            <p className="text-lg opacity-90 max-w-2xl mx-auto font-light">
              {t("policyHeroSub")}
            </p>
          </div>
        </div>

        {/* Content Block */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden divide-y divide-gray-100 dark:divide-gray-700">
          {/* Section 1 */}
          <div className="p-8 group">
            <div className="flex gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-database"></i>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {t("pol1Title")}
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-justify">
                  {t("pol1Content")}
                </p>
              </div>
            </div>
          </div>

          {/* Section 2 */}
          <div className="p-8 group">
            <div className="flex gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-copyright"></i>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {t("pol2Title")}
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-justify">
                  {t("pol2Content")}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3 */}
          <div className="p-8 group">
            <div className="flex gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-fingerprint"></i>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {t("pol3Title")}
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-justify">
                  {t("pol3Content")}
                </p>
              </div>
            </div>
          </div>

          {/* Section 4*/}
          <div className="p-8 group">
            <div className="flex gap-6 items-start">
              <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center text-2xl shrink-0 group-hover:scale-110 transition-transform duration-300">
                <i className="fas fa-handshake-slash"></i>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                  {t("pol4Title")}
                </h2>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-justify">
                  {t("pol4Content")}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 text-center pb-10">
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            Cập nhật lần cuối: 21/12/2025
          </p>
          <button
            onClick={onBack}
            className="text-gray-600 dark:text-gray-300 hover:text-emerald-600 dark:hover:text-emerald-400 font-bold flex items-center justify-center gap-2 mx-auto transition-colors px-6 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <i className="fas fa-arrow-left"></i> {t("backHome")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
