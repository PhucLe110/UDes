import React from "react";
import { useLanguage } from "../context/LanguageContext";

const UserGuide = ({ onBack }) => {
  const { t } = useLanguage();

  const steps = [
    {
      id: 1,
      title: t("gStep1"),
      desc: t("gStep1Desc"),
      icon: "fa-user-plus",
      color: "text-blue-500",
      bg: "bg-blue-100 dark:bg-blue-900/30", // Nền icon tối
      img: "https://cdn-icons-png.flaticon.com/512/3135/3135715.png",
    },
    {
      id: 2,
      title: t("gStep2"),
      desc: t("gStep2Desc"),
      icon: "fa-robot",
      color: "text-purple-500",
      bg: "bg-purple-100 dark:bg-purple-900/30",
      img: "https://cdn-icons-png.flaticon.com/512/2103/2103633.png",
    },
    {
      id: 3,
      title: t("gStep3"),
      desc: t("gStep3Desc"),
      icon: "fa-layer-group",
      color: "text-green-500",
      bg: "bg-green-100 dark:bg-green-900/30",
      img: "https://cdn-icons-png.flaticon.com/512/2921/2921222.png",
    },
    {
      id: 4,
      title: t("gStep4"),
      desc: t("gStep4Desc"),
      icon: "fa-gavel",
      color: "text-red-500",
      bg: "bg-red-100 dark:bg-red-900/30",
      img: "https://cdn-icons-png.flaticon.com/512/1582/1582346.png",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-24 pb-12 transition-colors duration-300">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-block p-4 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 mb-6 shadow-sm">
            <i className="fas fa-book-open text-3xl"></i>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            {t("guideHeroTitle")}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            {t("guideHeroSub")}
          </p>
        </div>

        {/* Steps Container */}
        {/* Line giữa timeline: slate-300 (light) -> gray-700 (dark) */}
        <div className="space-y-12 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-300 dark:before:via-gray-700 before:to-transparent">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
            >
              {/* Icon ở giữa: Viền trắng (light) -> Viền xám đen (dark) */}
              <div
                className={`flex items-center justify-center w-12 h-12 rounded-full border-4 border-white dark:border-gray-900 ${step.bg} ${step.color} shadow-lg shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10`}
              >
                <i className={`fas ${step.icon} text-lg`}></i>
              </div>

              {/* Card Nội dung */}
              <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 hover:shadow-xl dark:hover:shadow-2xl dark:hover:shadow-purple-900/10 transition-all duration-300">
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className={`font-bold text-xl ${step.color}`}>
                        {step.title}
                      </h3>
                      <span className="text-xs font-bold text-gray-300 dark:text-gray-600 uppercase tracking-widest">
                        Step 0{step.id}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                  {/* Ảnh minh họa nhỏ */}
                  <img
                    src={step.img}
                    alt="Icon"
                    className="w-16 h-16 object-contain opacity-90 dark:opacity-80"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="mt-24 text-center">
          <div className="bg-white dark:bg-gray-800 p-10 rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              Bạn đã sẵn sàng?
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-8">
              Hãy bắt đầu chia sẻ những ý tưởng tuyệt vời ngay hôm nay.
            </p>
            <button
              onClick={onBack}
              className="bg-indigo-600 text-white px-10 py-3 rounded-full hover:bg-indigo-700 font-bold shadow-lg hover:shadow-indigo-500/50 transition-all transform hover:-translate-y-1"
            >
              {t("backHome")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserGuide;
