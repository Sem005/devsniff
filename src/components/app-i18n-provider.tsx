"use client";

import { useEffect, useState } from "react";
import { I18nextProvider } from "react-i18next";
import i18n from "@/src/i18n/client";
import {
  LOCALE_STORAGE_KEY,
  resolveLocale,
} from "@/src/i18n/settings";

export function AppI18nProvider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const handleLanguageChanged = (nextLocale: string) => {
      const resolvedLocale = resolveLocale(nextLocale);
      document.documentElement.lang = resolvedLocale;
      window.localStorage.setItem(LOCALE_STORAGE_KEY, resolvedLocale);
    };

    const boot = async () => {
      const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      const browserLocale = resolveLocale(window.navigator.language);
      const initialLocale = resolveLocale(savedLocale ?? browserLocale);

      i18n.on("languageChanged", handleLanguageChanged);
      await i18n.changeLanguage(initialLocale);
      handleLanguageChanged(initialLocale);
      setIsReady(true);
    };

    void boot();

    return () => {
      i18n.off("languageChanged", handleLanguageChanged);
    };
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      {isReady ? children : <div className="min-h-full flex-1" aria-hidden="true" />}
    </I18nextProvider>
  );
}
