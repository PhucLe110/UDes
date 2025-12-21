import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../utils/api";
import { useToast } from "./ToastContext";
import { useLanguage } from "./LanguageContext";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [likedDesigns, setLikedDesigns] = useState([]);
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const { showToast } = useToast();
  const { t } = useLanguage();

  // Load user from local storage on boot
  useEffect(() => {
    const storedUser = localStorage.getItem("currentUser");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      loadUserData(parsedUser._id);
    }
    setLoading(false);
  }, []);

  const loadUserData = (userId) => {
    setLikedDesigns(
      JSON.parse(localStorage.getItem(`likedDesigns_${userId}`)) || []
    );
    setSavedDesigns(
      JSON.parse(localStorage.getItem(`savedDesigns_${userId}`)) || []
    );
    setSearchHistory(
      JSON.parse(localStorage.getItem(`searchHistory_${userId}`)) || []
    );
  };

  const login = async (email, password) => {
    try {
      const response = await api.post("/auth/login", { email, password });
      const userData = response.data;

      setUser(userData);
      localStorage.setItem("currentUser", JSON.stringify(userData));
      loadUserData(userData._id);

      showToast("success", `${t("welcome")} ${userData.name}!`);
      return true;
    } catch (error) {
      const msg = error.response?.data?.message || t("loginFailed");
      showToast("error", msg);
      return false;
    }
  };

  const register = async (name, email, password) => {
    try {
      await api.post("/auth/register", { name, email, password });
      showToast("success", t("registerSuccess"));
      return true; // Register success, now user needs to login
    } catch (error) {
      const msg = error.response?.data?.message || "Registration failed";
      showToast("error", msg);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("currentUser");
    setLikedDesigns([]);
    setSavedDesigns([]);
    setSearchHistory([]);
    showToast("info", t("logout") + " " + t("success")); // "Đăng xuất thành công" roughly
  };

  const updateProfile = async (name, avatar) => {
    try {
      const response = await api.put("/auth/profile", { name, avatar });
      const updatedUser = { ...user, ...response.data };
      setUser(updatedUser);
      localStorage.setItem("currentUser", JSON.stringify(updatedUser));
      showToast("success", t("profileUpdateSuccess"));
      return true;
    } catch (error) {
      showToast("error", error.response?.data?.message || "Update failed");
      return false;
    }
  };

  // Helper to manage local likes/saves (sync with LocalStorage like vanilla JS did)
  const updateLocalUserStorage = (type, designId, action) => {
    if (!user) return;

    let list = type === "likes" ? [...likedDesigns] : [...savedDesigns];

    if (action === "add") {
      if (!list.some((d) => d._id === designId)) list.push({ _id: designId });
    } else {
      list = list.filter((d) => d._id !== designId);
    }

    if (type === "likes") {
      setLikedDesigns(list);
      localStorage.setItem(`likedDesigns_${user._id}`, JSON.stringify(list));
    } else {
      setSavedDesigns(list);
      localStorage.setItem(`savedDesigns_${user._id}`, JSON.stringify(list));
    }
  };

  const updateSearchHistory = (term) => {
    if (!user || !term.trim()) return;
    let history = [...searchHistory];
    history = history.filter((item) => item !== term);
    history.unshift(term);
    if (history.length > 5) history = history.slice(0, 5);

    setSearchHistory(history);
    localStorage.setItem(`searchHistory_${user._id}`, JSON.stringify(history));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        likedDesigns,
        savedDesigns,
        searchHistory,
        login,
        register,
        logout,
        updateProfile,
        updateLocalUserStorage,
        updateSearchHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
