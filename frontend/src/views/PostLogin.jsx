import React, { useState } from "react";
import DiscoverTab from "../components/tabs/DiscoverTab";
import UploadTab from "../components/tabs/UploadTab";
import LibraryTab from "../components/tabs/LibraryTab";
import { useAuth } from "../context/AuthContext";

const PostLogin = ({
  activeTab,
  setActiveTab,
  onDetailClick,
  onCommentClick,
  onZoom,
}) => {
  const { savedDesigns, updateLocalUserStorage } = useAuth();

  // State to control the library's default filter
  const [libraryFilter, setLibraryFilter] = useState("all");

  const handleSave = (designId) => {
    const isSaved = savedDesigns.some((d) => d._id === designId);
    updateLocalUserStorage("saved", designId, isSaved ? "remove" : "add");
  };

  const handleUploadSuccess = () => {
    // 1. Set filter to "myDesigns" to show the newly uploaded item
    setLibraryFilter("myDesigns");
    // 2. Switch tab
    setActiveTab("library");
  };

  // Reset filter to 'all' when the user actively clicks the Library tab from the Header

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
