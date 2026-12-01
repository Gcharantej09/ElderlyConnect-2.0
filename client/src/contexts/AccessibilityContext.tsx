import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type TextSize = "normal" | "large" | "xlarge" | "huge";
export type FontFamily = "default" | "serif" | "rounded" | "dyslexic";
export type LineSpacing = "normal" | "relaxed" | "loose";
export type AccentColor = "blue" | "green" | "purple" | "orange" | "rose" | "teal";

interface AccessibilityContextType {
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  fontFamily: FontFamily;
  setFontFamily: (font: FontFamily) => void;
  lineSpacing: LineSpacing;
  setLineSpacing: (spacing: LineSpacing) => void;
  accentColor: AccentColor;
  setAccentColor: (color: AccentColor) => void;
  resetAccessibility: () => void;
}

const TEXT_SIZES: TextSize[] = ["normal", "large", "xlarge", "huge"];
const FONT_FAMILIES: FontFamily[] = ["default", "serif", "rounded", "dyslexic"];
const LINE_SPACINGS: LineSpacing[] = ["normal", "relaxed", "loose"];
const ACCENT_COLORS: AccentColor[] = ["blue", "green", "purple", "orange", "rose", "teal"];

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

function readSaved<T extends string>(key: string, options: T[], fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const saved = localStorage.getItem(key) as T | null;
  return saved && options.includes(saved) ? saved : fallback;
}

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [textSize, setTextSizeState] = useState<TextSize>(() =>
    readSaved("textSize", TEXT_SIZES, "normal"),
  );
  const [fontFamily, setFontFamilyState] = useState<FontFamily>(() =>
    readSaved("fontFamily", FONT_FAMILIES, "default"),
  );
  const [lineSpacing, setLineSpacingState] = useState<LineSpacing>(() =>
    readSaved("lineSpacing", LINE_SPACINGS, "normal"),
  );
  const [accentColor, setAccentColorState] = useState<AccentColor>(() =>
    readSaved("accentColor", ACCENT_COLORS, "blue"),
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.textSize = textSize;
    root.dataset.fontFamily = fontFamily;
    root.dataset.lineSpacing = lineSpacing;
    root.dataset.accent = accentColor;
    localStorage.setItem("textSize", textSize);
    localStorage.setItem("fontFamily", fontFamily);
    localStorage.setItem("lineSpacing", lineSpacing);
    localStorage.setItem("accentColor", accentColor);
  }, [textSize, fontFamily, lineSpacing, accentColor]);

  const setTextSize = (size: TextSize) => {
    if (TEXT_SIZES.includes(size)) setTextSizeState(size);
  };

  const setFontFamily = (font: FontFamily) => {
    if (FONT_FAMILIES.includes(font)) setFontFamilyState(font);
  };

  const setLineSpacing = (spacing: LineSpacing) => {
    if (LINE_SPACINGS.includes(spacing)) setLineSpacingState(spacing);
  };

  const setAccentColor = (color: AccentColor) => {
    if (ACCENT_COLORS.includes(color)) setAccentColorState(color);
  };

  const resetAccessibility = () => {
    setTextSizeState("normal");
    setFontFamilyState("default");
    setLineSpacingState("normal");
    setAccentColorState("blue");
  };

  return (
    <AccessibilityContext.Provider
      value={{
        textSize,
        setTextSize,
        fontFamily,
        setFontFamily,
        lineSpacing,
        setLineSpacing,
        accentColor,
        setAccentColor,
        resetAccessibility,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (!context) {
    throw new Error("useAccessibility must be used within AccessibilityProvider");
  }
  return context;
}
