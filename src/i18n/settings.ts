export const DEFAULT_LOCALE = "en";
export const SUPPORTED_LOCALES = ["en", "fr"] as const;
export const LOCALE_STORAGE_KEY = "devsniff.locale";

export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export function resolveLocale(input?: string | null): AppLocale {
  if (!input) {
    return DEFAULT_LOCALE;
  }

  const normalized = input.toLowerCase();

  if (normalized.startsWith("fr")) {
    return "fr";
  }

  return "en";
}
