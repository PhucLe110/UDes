import React, { useState } from "react";
import DiscoverTab from "../components/Tabs/DiscoverTab";
import UploadTab from "../components/Tabs/UploadTab";
import LibraryTab from "../components/Tabs/LibraryTab";
import { useAuth } from "../context/AuthContext";

const PostLogin = ({
  activeTab,
  setActiveTab,
  onDetailClick,
  onCommentClick,
  onZoom,
}) => {
  const { savedDesigns, updateLocalUserStorage } = useAuth();

  // State để điều khiển filter mặc định của Library
  const [libraryFilter, setLibraryFilter] = useState("all");

  const handleSave = (designId) => {
    const isSaved = savedDesigns.some((d) => d._id === designId);
    updateLocalUserStorage("saved", designId, isSaved ? "remove" : "add");
  };

  const handleUploadSuccess = () => {
    // 1. Chuyển filter về "myDesigns" để user thấy ngay cái vừa up
    setLibraryFilter("myDesigns");
    // 2. Chuyển Tab
    setActiveTab("library");
  };

  // Reset filter về 'all' khi user chủ động bấm vào tab Library từ Header
  // (Lưu ý: Logic này cần Header gọi setActiveTab, ở đây ta chỉ render)
  // Để đơn giản, mỗi khi activeTab không phải library, ta có thể reset filter nếu muốn,
  // nhưng để trải nghiệm tốt nhất, ta chỉ set 'myDesigns' khi upload success.

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow pt-20">
      {activeTab === "discover" && (
        <DiscoverTab
          onSave={handleSave}
          onComment={onCommentClick}
          onClick={onDetailClick}
          onZoom={onZoom}
        />
      )}
      {activeTab === "upload" && (
        <UploadTab onUploadSuccess={handleUploadSuccess} />
      )}
      {activeTab === "library" && (
        <LibraryTab
          initialFilter={libraryFilter}
          onSave={handleSave}
          onComment={onCommentClick}
          onClick={onDetailClick}
          onZoom={onZoom}
        />
      )}
    </main>
  );
};

export default PostLogin;
