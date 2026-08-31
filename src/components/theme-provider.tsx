"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

type Theme = "ocean" | "cyber";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("ocean");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("aelfra-theme") as Theme | null;
    if (stored && (stored === "ocean" || stored === "cyber")) {
      setTheme(stored);
      document.documentElement.classList.toggle("theme-cyber", stored === "cyber");
    }
  }, []);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "ocean" ? "cyber" : "ocean";
      localStorage.setItem("aelfra-theme", next);
      document.documentElement.classList.toggle("theme-cyber", next === "cyber");
      return next;
    });
  };

  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    return { theme: "ocean" as Theme, toggleTheme: () => {} };
  }
  return context;
}
