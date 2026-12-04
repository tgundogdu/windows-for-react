import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { resources } from "./resources";

export const LANGUAGES = [
  { code: "en", label: "English", intlLocale: "en-US" },
  { code: "es", label: "Español", intlLocale: "es-ES" },
  { code: "tr", label: "Türkçe", intlLocale: "tr-TR" },
] as const;

export type Language = (typeof LANGUAGES)[number]["code"];

export const DEFAULT_LANGUAGE: Language = "en";

const STORAGE_KEY = "react-web-windows-playground:language";

const isLanguage = (value: unknown): value is Language => LANGUAGES.some(({ code }) => code === value);

const loadLanguage = (): Language => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
};

/** Current language as one of the supported codes (falls back to English). */
export const getLanguage = (): Language => {
  const language = i18n.resolvedLanguage;
  return isLanguage(language) ? language : DEFAULT_LANGUAGE;
};

/** BCP 47 locale for `Intl` / `toLocale*String` formatting in the current language. */
export const getIntlLocale = (language: string = getLanguage()): string =>
  LANGUAGES.find(({ code }) => code === language)?.intlLocale ?? LANGUAGES[0].intlLocale;

// Resources are bundled, so initialization is synchronous: `t` works right after this module loads.
void i18n.use(initReactI18next).init({
  resources,
  lng: loadLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: LANGUAGES.map(({ code }) => code),
  defaultNS: "common",
  ns: ["common", "modules", "generator", "registry"],
  initAsync: false,
  // React already escapes rendered text.
  interpolation: { escapeValue: false },
});

const syncDocument = (language: string) => {
  document.documentElement.lang = language;
};

syncDocument(getLanguage());

i18n.on("languageChanged", (language) => {
  syncDocument(language);
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts for the session only.
  }
});

export { i18n };
