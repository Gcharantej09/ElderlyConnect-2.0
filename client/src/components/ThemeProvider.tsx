import { createContext, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark" | "high-contrast" | "warm";

const THEMES: Theme[] = ["light", "dark", "high-contrast", "warm"];

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
};

type ThemeContextType = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function getInitialTheme(defaultTheme: Theme): Theme {
  if (typeof window === "undefined") return defaultTheme;
  const saved = localStorage.getItem("theme") as Theme | null;
  return saved && THEMES.includes(saved) ? saved : defaultTheme;
}

export function ThemeProvider({
  children,
  defaultTheme = "light",
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => getInitialTheme(defaultTheme));

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(...THEMES);
    root.classList.add(theme);
    root.style.colorScheme =
      theme === "dark" || theme === "high-contrast" ? "dark" : "light";
    localStorage.setItem("theme", theme);
  }, [theme]);

  const setTheme = (next: Theme) => {
    if (THEMES.includes(next)) {
      setThemeState(next);
    }
  };

  const toggleTheme = () => {
    setThemeState((prevTheme) => {
      const index = THEMES.indexOf(prevTheme);
      return THEMES[(index + 1) % THEMES.length];
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
