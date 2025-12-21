import React, { useState, useEffect } from "react";
import api from "../../utils/api";
import DesignCard from "../designs/DesignCard";
import Pagination from "../common/Pagination";
import ConfirmationModal from "../ui/ConfirmationModal";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

const LibraryTab = ({ initialFilter = "all", onComment, onClick, onZoom }) => {
  const { t } = useLanguage();
  const { user, likedDesigns, savedDesigns, updateLocalUserStorage } =
    useAuth();
  const { showToast } = useToast();

  const [designs, setDesigns] = useState([]);
  const [filter, setFilter] = useState(initialFilter);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const designsPerPage = 9;
  const [deleteModal, setDeleteModal] = useState({
    show: false,
    designId: null,
    isBulk: false,
  });

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  const fetchLibrary = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let resultDesigns = [];

      // 1. If "My Items" is selected
      if (filter === "myDesigns") {
        // Fetch multiple items via API for client-side filtering
        const res = await api.get(`/designs?limit=1000`);
        const all = res.data.designs || [];

        // IMPORTANT: Client-side manual filtering to fix backend public route returning all
        resultDesigns = all.filter((d) => d.authorId === user._id);
      }
      // 2. If "Liked" is selected
      else if (filter === "likedDesigns") {
        const res = await api.get("/designs?limit=1000");
        const all = res.data.designs || [];
        resultDesigns = all.filter((d) =>
          likedDesigns.some((ld) => ld._id === d._id)
        );
      }
      // 3. If "Saved" is selected
      else if (filter === "savedDesigns") {
        const res = await api.get("/designs?limit=1000");
        const all = res.data.designs || [];
        resultDesigns = all.filter((d) =>
          savedDesigns.some((sd) => sd._id === d._id)
        );
      }
      // 4. If "All" is selected (combines the above three)
      else if (filter === "all") {
        const res = await api.get("/designs?limit=1000");
        const all = res.data.designs || [];

        // Strict filtering: either it's mine, or I've liked it, or I've saved it
        resultDesigns = all.filter(
          (d) =>
            d.authorId === user._id ||
            likedDesigns.some((ld) => ld._id === d._id) ||
            savedDesigns.some((sd) => sd._id === d._id)
        );
      }

      // Client-side sorting (Newest first)
      resultDesigns.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setDesigns(resultDesigns);
    } catch (error) {
      console.error(error);
      showToast("error", "Không thể tải thư viện");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLibrary();
    setPage(1);
  }, [filter, likedDesigns.length, savedDesigns.length]);

  const handleLike = async (designId) => {
    const isLiked = likedDesigns.some((d) => d._id === designId);
    setDesigns((prevDesigns) =>
      prevDesigns.map((d) => {
        if (d._id === designId)
          return { ...d, likes: isLiked ? d.likes - 1 : d.likes + 1 };
        return d;
      })
    );
    updateLocalUserStorage("likes", designId, isLiked ? "remove" : "add");
    try {
      const res = await api.get(`/designs/${designId}`);
      const currentLikes = res.data.likes;
      const newLikes = isLiked ? currentLikes - 1 : currentLikes + 1;
      await api.put(`/designs/${designId}`, { likes: newLikes });
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = (designId) => {
    const isSaved = savedDesigns.some((d) => d._id === designId);
    updateLocalUserStorage("saved", designId, isSaved ? "remove" : "add");
  };

  const handleDeleteOne = async () => {
    if (!deleteModal.designId) return;
    try {
      await api.delete(`/designs/${deleteModal.designId}`);
      updateLocalUserStorage("likes", deleteModal.designId, "remove");
      updateLocalUserStorage("saved", deleteModal.designId, "remove");
      setDesigns(designs.filter((d) => d._id !== deleteModal.designId));
      showToast("success", t("deleteSuccess"));
    } catch (error) {
      showToast("error", "Xóa thất bại");
    }
  };

  const handleDeleteAll = async () => {
    try {
      const myDesigns = designs.filter((d) => d.authorId === user._id);
      if (myDesigns.length === 0) {
        showToast("info", t("noDesignsToDelete"));
        return;
      }
      await Promise.all(myDesigns.map((d) => api.delete(`/designs/${d._id}`)));
      fetchLibrary();
      showToast("success", t("allDesignsDeletedSuccess"));
    } catch (error) {
      showToast("error", "Lỗi khi xóa tất cả");
    }
  };

  const indexOfLastDesign = page * designsPerPage;
  const indexOfFirstDesign = indexOfLastDesign - designsPerPage;
  const currentDesigns = designs.slice(indexOfFirstDesign, indexOfLastDesign);
  const totalPages = Math.ceil(designs.length / designsPerPage);

  return (
    <div className="tab-content">
      <h2 className="text-2xl font-bold text-custom-primary mb-6">
        {t("libraryTitle")}
      </h2>

      <div className="mb-4 flex flex-wrap gap-2 items-center">
        {["all", "myDesigns", "likedDesigns", "savedDesigns"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              filter === f
                ? "bg-purple-200 text-purple-800 dark:bg-gray-600 dark:text-white"
                : "text-custom-primary hover:bg-purple-100 dark:hover:bg-gray-700"
            }`}
          >
            {t(f)}
          </button>
        ))}
        {filter === "myDesigns" && (
          <button
            onClick={() => setDeleteModal({ show: true, isBulk: true })}
            className="px-4 py-2 rounded-md text-sm font-medium bg-red-500 text-white hover:bg-red-600 ml-auto"
          >
            {t("deleteAllMyDesigns")}
          </button>
        )}
      </div>

      {designs.length === 0 && !loading ? (
        <div className="text-center py-12">
          <i className="fas fa-folder-open text-4xl text-custom-secondary mb-4"></i>
          <p className="text-custom-secondary">{t("noDesigns")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentDesigns.map((design) => (
            <DesignCard
              key={design._id}
              design={design}
              context="library"
              onLike={handleLike}
              onSave={handleSave}
              onComment={onComment}
              onDelete={(id) =>
                setDeleteModal({ show: true, designId: id, isBulk: false })
              }
              onClick={onClick}
              onZoom={onZoom}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}

      <ConfirmationModal
        isOpen={deleteModal.show}
        onClose={() =>
          setDeleteModal({ show: false, designId: null, isBulk: false })
        }
        onConfirm={deleteModal.isBulk ? handleDeleteAll : handleDeleteOne}
        title={
          deleteModal.isBulk
            ? t("deleteAllMyDesignsConfirmTitle")
            : t("deleteDesignConfirmTitle")
        }
        message={
          deleteModal.isBulk
            ? t("deleteAllMyDesignsConfirmMessage")
            : t("deleteDesignConfirmMessage")
        }
      />
    </div>
  );
};

export default LibraryTab;
