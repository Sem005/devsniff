"use client";

import { useTranslation } from "react-i18next";
import { SUPPORTED_LOCALES } from "@/src/i18n/settings";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  function getLocaleLabel(locale: string) {
    if (locale === "fr") {
      return t("language.french");
    }

    return t("language.english");
  }

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs uppercase tracking-[0.22em] text-[var(--ink-soft)]">
        {t("language.label")}
      </span>
      <div className="inline-flex rounded-full border border-white/10 bg-black/12 p-1">
        {SUPPORTED_LOCALES.map((locale) => {
          const isActive = i18n.resolvedLanguage === locale;

          return (
            <button
              className={`rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                isActive
                  ? "bg-[var(--accent)] text-[var(--surface-contrast)]"
                  : "text-[var(--ink-soft)] hover:text-[var(--ink-strong)]"
              }`}
              key={locale}
              onClick={() => void i18n.changeLanguage(locale)}
              type="button"
            >
              {getLocaleLabel(locale)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
