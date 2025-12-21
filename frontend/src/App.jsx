import React, { useState } from "react";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import PreLogin from "./views/PreLogin";
import PostLogin from "./views/PostLogin";
import AdminDashboard from "./views/AdminDashboard";
import AboutUs from "./views/AboutUs";
import UserGuide from "./views/UserGuide";
import PrivacyPolicy from "./views/PrivacyPolicy";

import LoginModal from "./components/modals/LoginModal";
import RegisterModal from "./components/modals/RegisterModal";
import ForgotPasswordModal from "./components/modals/ForgotPasswordModal";
import ProfileEditModal from "./components/modals/ProfileEditModal";
import DesignDetailModal from "./components/modals/DesignDetailModal";
import CommentModal from "./components/modals/CommentModal";
import ZoomModal from "./components/modals/ZoomModal";
import AppealModal from "./components/modals/AppealModal";
import ContactModal from "./components/modals/ContactModal";
import ToastContainer from "./components/ui/ToastContainer";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("discover");
  const [modals, setModals] = useState({
    login: false,
    register: false,
    forgot: false,
    profile: false,
    detail: false,
    comment: false,
    zoom: false,
    appeal: false,
    contact: false,
  });
  const [detailId, setDetailId] = useState(null);
  const [commentDesignId, setCommentDesignId] = useState(null);
  const [zoomImg, setZoomImg] = useState(null);
  const [appealData, setAppealData] = useState({
    targetId: null,
    type: "user",
    reason: "",
    image: "",
    existingAppeal: null,
  });

  const toggleModal = (name, value) => {
    setModals((prev) => ({ ...prev, [name]: value }));
  };
  const handleOpenDetail = (id) => {
    setDetailId(id);
    toggleModal("detail", true);
  };
  const handleOpenComment = (id) => {
    setCommentDesignId(id);
    toggleModal("comment", true);
  };
  const handleZoom = (imgSrc) => {
    setZoomImg(imgSrc);
    toggleModal("zoom", true);
  };
  const handleOpenAppeal = (targetId, type, reason, image, existingAppeal) => {
    setAppealData({ targetId, type, reason, image, existingAppeal });
    toggleModal("appeal", true);
  };

  const handleBackHome = () => {
    setActiveTab("discover");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (loading) return <div>Loading...</div>;

  const renderMainView = () => {
    if (activeTab === "about") return <AboutUs onBack={handleBackHome} />;
    if (activeTab === "guide") return <UserGuide onBack={handleBackHome} />;
    if (activeTab === "policy")
      return <PrivacyPolicy onBack={handleBackHome} />;

    if (!user) {
      return (
        <PreLogin
          onOpenRegister={() => toggleModal("register", true)}
          onOpenLogin={() => toggleModal("login", true)}
          onZoom={handleZoom}
        />
      );
    }

    if (activeTab === "admin" && user.role === "admin") {
      return <AdminDashboard />;
    }

    return (
      <PostLogin
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onDetailClick={handleOpenDetail}
        onCommentClick={handleOpenComment}
        onZoom={handleZoom}
      />
    );
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenLogin={() => toggleModal("login", true)}
        onOpenRegister={() => toggleModal("register", true)}
        onOpenProfile={() => toggleModal("profile", true)}
        onOpenDetail={handleOpenDetail}
        onOpenAdmin={() => setActiveTab("admin")}
        onOpenAppeal={handleOpenAppeal}
      />

      {renderMainView()}

      <Footer
        setActiveTab={setActiveTab}
        onOpenContact={() => toggleModal("contact", true)}
        onOpenLogin={() => toggleModal("login", true)}
      />

      <LoginModal
        isOpen={modals.login}
        onClose={() => toggleModal("login", false)}
        onSwitchToRegister={() => {
          toggleModal("login", false);
          toggleModal("register", true);
        }}
        onSwitchToForgot={() => {
          toggleModal("login", false);
          toggleModal("forgot", true);
        }}
      />
      <RegisterModal
        isOpen={modals.register}
        onClose={() => toggleModal("register", false)}
        onSwitchToLogin={() => {
          toggleModal("register", false);
          toggleModal("login", true);
        }}
      />
      <ForgotPasswordModal
        isOpen={modals.forgot}
        onClose={() => toggleModal("forgot", false)}
        onSwitchToLogin={() => {
          toggleModal("forgot", false);
          toggleModal("login", true);
        }}
      />
      <ProfileEditModal
        isOpen={modals.profile}
        onClose={() => toggleModal("profile", false)}
      />
      <DesignDetailModal
        isOpen={modals.detail}
        onClose={() => toggleModal("detail", false)}
        designId={detailId}
        onZoom={handleZoom}
      />
      <CommentModal
        isOpen={modals.comment}
        onClose={() => toggleModal("comment", false)}
        designId={commentDesignId}
      />
      <ZoomModal
        isOpen={modals.zoom}
        onClose={() => toggleModal("zoom", false)}
        imageSrc={zoomImg}
      />
      <AppealModal
        isOpen={modals.appeal}
        onClose={() => toggleModal("appeal", false)}
        targetId={appealData.targetId}
        type={appealData.type}
        warningReason={appealData.reason}
        targetImage={appealData.image}
        existingAppeal={appealData.existingAppeal}
      />
      <ContactModal
        isOpen={modals.contact}
        onClose={() => toggleModal("contact", false)}
      />
      <ToastContainer />
    </div>
  );
}
export default App;
