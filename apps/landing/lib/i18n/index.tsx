"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { en } from "./locales/en";
import { es } from "./locales/es";

type Locale = "en" | "es";

// Spanish is the language of this site: English shows only when the person picks it.
const DEFAULT_LOCALE: Locale = "es";

const translations = { en, es };

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: typeof en;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: translations[DEFAULT_LOCALE],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const cookie = document.cookie.split("; ").find((part) => part.startsWith("kairo-language="))?.split("=")[1];
    let stored: string | null = null;
    try { stored = localStorage.getItem("kairo-language"); } catch { /* Storage may be unavailable. */ }
    const chosen = cookie === "en" || cookie === "es" ? cookie : stored;
    if (chosen === "en" || chosen === "es") setLocaleState(chosen);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  function setLocale(newLocale: Locale) {
    setLocaleState(newLocale);
    try { localStorage.setItem("kairo-language", newLocale); } catch { /* Storage may be unavailable. */ }
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `kairo-language=${newLocale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  }

  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, t: translations[locale] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useTranslation() {
  return useContext(LanguageContext);
}
