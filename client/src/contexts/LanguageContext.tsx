import { createContext, useCallback, useContext, useState, useEffect, ReactNode } from "react";
import { translations } from "@/data/translations";
import { extraTranslations } from "@/data/translations-extra";

export type Language = "en" | "te" | "hi";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGES: Language[] = ["en", "te", "hi"];

function lookupIn(source: unknown, key: string): string | null {
  try {
    const keys = key.split(".");
    let value: any = source;

    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        return null;
      }
    }

    return value && typeof value === "string" ? value : null;
  } catch {
    return null;
  }
}

function lookup(language: Language, key: string): string | null {
  return (
    lookupIn(extraTranslations[language], key) ??
    lookupIn(translations[language], key)
  );
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language | null;
    if (savedLanguage && LANGUAGES.includes(savedLanguage)) {
      setLanguageState(savedLanguage);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = language;
    }
  }, [language]);

  const setLanguage = (lang: Language) => {
    if (LANGUAGES.includes(lang)) {
      setLanguageState(lang);
      localStorage.setItem("language", lang);

      const langMap: Record<Language, string> = {
        en: "en-US",
        te: "te-IN",
        hi: "hi-IN",
      };
      if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        sessionStorage.setItem("voiceLanguage", langMap[lang]);
      }

      window.dispatchEvent(new Event("languageChange"));
    }
  };

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>): string => {
      let translated = lookup(language, key);
      if (translated === null) translated = lookup("en", key);
      if (translated === null) return key;

      if (!vars) return translated;

      return translated.replace(/\{(\w+)\}/g, (match, name) =>
        name in vars ? String(vars[name]) : match,
      );
    },
    [language],
  );

  if (!mounted) {
    return null;
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
