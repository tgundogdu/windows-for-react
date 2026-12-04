import { createWebWindows, type WebWindowMessages } from "react-web-windows";
import { en } from "react-web-windows/locales/en";
import { es } from "react-web-windows/locales/es";
import { tr } from "react-web-windows/locales/tr";
import { getLanguage, i18n, type Language } from "@/i18n";
import type { RegistryEntryTranslation } from "@/i18n/registry-translation";
import { loadFavorites, saveFavorites } from "./favorites-storage";
import { registry } from "./registry";
import { showToast } from "./toast";

/** The package's own texts (title bar buttons, dock, fallbacks) come from its built-in language packs. */
const PACKAGE_MESSAGES: Record<Language, WebWindowMessages> = { en, es, tr };

/** Registry texts of the current language; English ones are the registry's own, so nothing is returned for it. */
const translateEntry = (key: string): RegistryEntryTranslation =>
  (i18n.getResource(getLanguage(), "registry", key) as RegistryEntryTranslation | undefined) ?? {};

export const webWindows = createWebWindows({
  registry,
  layout: { placement: "smart", cascadeOffset: 28, gap: 12, zIndex: 10 },
  defaults: { favoritable: true },
  favorites: { initial: loadFavorites(), onChange: saveFavorites },
  messages: PACKAGE_MESSAGES[getLanguage()],
  getEntryText: translateEntry,
  onLimitExceeded: ({ key, maxInstances }) =>
    showToast({
      tone: "warning",
      message: i18n.t("limitExceeded", { max: maxInstances, title: webWindows.getEntryText(key)?.title ?? key }),
    }),
});

// One language switch updates the package texts, module titles (dock, favorites, search, open windows)
// and, through react-i18next, every translated component.
i18n.on("languageChanged", () => {
  webWindows.setMessages(PACKAGE_MESSAGES[getLanguage()]);
  webWindows.refreshEntryTexts();
});
