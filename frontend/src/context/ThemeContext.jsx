import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    // Kiểm tra localStorage khi mới tải trang
    const savedMode = localStorage.getItem("darkMode") === "true";
    setIsDarkMode(savedMode);

    // Cập nhật class ngay lập tức
    updateBodyClass(savedMode);
  }, []);

  const updateBodyClass = (isDark) => {
    if (isDark) {
      // Thêm class 'dark' vào thẻ <html> để Tailwind hoạt động
      document.documentElement.classList.add("dark");
      // Thêm class 'dark-mode' vào <body> để CSS cũ hoạt động
      document.body.classList.add("dark-mode");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark-mode");
    }
  };

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem("darkMode", newMode);
    updateBodyClass(newMode);
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};
