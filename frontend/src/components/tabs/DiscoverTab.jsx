import React, { useState, useEffect, useRef, useCallback } from "react";
import api from "../../utils/api";
import DesignCard from "../designs/DesignCard";
import Pagination from "../common/Pagination";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

// Component Skeleton
const DesignSkeleton = () => (
  <div className="bg-custom-white rounded-2xl shadow-lg overflow-hidden border border-custom h-[350px] animate-pulse">
    <div className="w-full h-48 bg-gray-300 dark:bg-gray-700"></div>
    <div className="p-4 space-y-3">
      <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
      <div className="flex justify-between pt-2">
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/4"></div>
      </div>
    </div>
  </div>
);

const DiscoverTab = ({ onSave, onComment, onClick, onZoom }) => {
  const { t } = useLanguage();
  const {
    searchHistory,
    updateSearchHistory,
    likedDesigns,
    updateLocalUserStorage,
  } = useAuth();
  const { showToast } = useToast();

  const [designs, setDesigns] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showHistory, setShowHistory] = useState(false);

  const [loading, setLoading] = useState(true);

  const searchTimeoutRef = useRef(null);
  const wrapperRef = useRef(null);
  // Ref để theo dõi từ khóa cũ, giúp phân biệt giữa "Gõ phím" và "Chuyển trang"
  const prevSearchTermRef = useRef("");

  // Đóng lịch sử tìm kiếm khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowHistory(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Hàm gọi API
  const fetchDesigns = useCallback(
    async (search = "", pageNum = 1) => {
      setLoading(true);
      try {
        const res = await api.get(
          `/designs?search=${encodeURIComponent(
            search
          )}&page=${pageNum}&limit=9`
        );
        setDesigns(res.data.designs || []);
        setTotalPages(res.data.totalPages || 1);
      } catch (error) {
        console.error(error);
        showToast("error", "Failed to load designs");
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  // LOGIC LOAD TRANG THÔNG MINH
  useEffect(() => {
    // Kiểm tra xem người dùng có đang gõ từ khóa mới không
    const isSearchChanged = searchTerm !== prevSearchTermRef.current;

    // Cập nhật ref cho lần chạy sau
    prevSearchTermRef.current = searchTerm;

    // Xóa timeout cũ nếu có
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (isSearchChanged) {
      // TRƯỜNG HỢP 1: Đang gõ chữ -> Chờ xíu (300ms) để không gọi API liên tục từng ký tự
      searchTimeoutRef.current = setTimeout(() => {
        fetchDesigns(searchTerm, 1); // Reset về trang 1 khi tìm kiếm mới
      }, 300);
    } else {
      // TRƯỜNG HỢP 2: Đổi trang (Pagination) hoặc Mới vào -> GỌI NGAY LẬP TỨC
      // Không chờ đợi gì cả
      fetchDesigns(searchTerm, page);
    }

    return () => clearTimeout(searchTimeoutRef.current);
  }, [searchTerm, page, fetchDesigns]);

  // --- Các hàm xử lý Like, Save, Search giữ nguyên ---
  const handleLike = async (designId) => {
    const isLiked = likedDesigns.some((d) => d._id === designId);
    setDesigns((prevDesigns) =>
      prevDesigns.map((d) => {
        if (d._id === designId) {
          return { ...d, likes: isLiked ? d.likes - 1 : d.likes + 1 };
        }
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
      console.error("Like failed", e);
    }
  };

  const handleSearchEnter = (e) => {
    if (e.key === "Enter") {
      updateSearchHistory(searchTerm);
      setShowHistory(false);
      // Khi nhấn Enter, searchTerm không đổi nhưng ta muốn ép load lại hoặc đóng history
      // Logic useEffect ở trên đã lo việc fetch rồi.
    }
  };

  const handleHistoryClick = (term) => {
    setSearchTerm(term);
    setPage(1);
    setShowHistory(false);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setPage(1);
    setShowHistory(false);
  };

  return (
    <div className="tab-content" onClick={() => setShowHistory(false)}>
      <h2 className="text-2xl font-bold text-custom-primary mb-6">
        {t("discoverTitle")}
      </h2>

      {/* Search Bar */}
      <div
        className="mb-6 relative search-input-container"
        ref={wrapperRef}
        onClick={(e) => e.stopPropagation()}
      >
        <i className="fas fa-search search-icon"></i>
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
          }}
          onKeyDown={handleSearchEnter}
          onFocus={() => setShowHistory(true)}
          placeholder={t("searchPlaceholder")}
          className="w-full px-4 py-2 border border-custom rounded-full focus:ring-2 focus:ring-purple-500 bg-custom-white text-custom-primary pl-10 pr-10"
        />
        {searchTerm && (
          <button className="clear-search-btn" onClick={clearSearch}>
            &times;
          </button>
        )}

        {showHistory && searchHistory.length > 0 && (
          <div
            id="searchHistory"
            className="absolute w-full mt-1 rounded-b-lg z-10 text-custom-primary bg-custom-white border border-custom shadow-lg"
          >
            {searchHistory
              .filter((item) =>
                item.toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((term, idx) => (
                <div
                  key={idx}
                  onClick={() => handleHistoryClick(term)}
                  className="hover:bg-gray-100 dark:hover:bg-gray-700 px-4 py-2 cursor-pointer"
                >
                  {term}
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <DesignSkeleton key={i} />
          ))}
        </div>
      ) : designs.length === 0 ? (
        <div className="text-center py-12">
          <i className="fas fa-search text-4xl text-custom-secondary mb-4"></i>
          <p className="text-custom-secondary">{t("noResults")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {designs.map((design) => (
            <DesignCard
              key={design._id}
              design={design}
              context="discover"
              onLike={handleLike}
              onSave={onSave}
              onComment={onComment}
              onClick={onClick}
              onZoom={onZoom}
            />
          ))}
        </div>
      )}

      {!loading && totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  );
};

export default DiscoverTab;
