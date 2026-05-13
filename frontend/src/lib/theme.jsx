// Theme provider — applies "dark" class on <html> and persists to localStorage
import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({ theme: "light", setTheme: () => {} });

export const ThemeProvider = ({ children }) => {
    const [theme, setTheme] = useState(() => {
        if (typeof window === "undefined") return "light";
        try {
            const saved = localStorage.getItem("csc-theme");
            if (saved === "dark" || saved === "light") return saved;
        } catch { /* Safari private mode */ }
        try {
            return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        } catch { return "light"; }
    });

    useEffect(() => {
        const root = document.documentElement;
        if (theme === "dark") root.classList.add("dark");
        else root.classList.remove("dark");
        try { localStorage.setItem("csc-theme", theme); } catch { /* Safari private mode */ }
    }, [theme]);

    const value = {
        theme,
        setTheme,
        toggle: () => setTheme((t) => (t === "dark" ? "light" : "dark")),
    };

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
