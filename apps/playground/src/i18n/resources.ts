import { common as enCommon } from "./locales/en/common";
import { generator as enGenerator } from "./locales/en/generator";
import { modules as enModules } from "./locales/en/modules";
import { common as esCommon } from "./locales/es/common";
import { generator as esGenerator } from "./locales/es/generator";
import { modules as esModules } from "./locales/es/modules";
import { registry as esRegistry } from "./locales/es/registry";
import { common as trCommon } from "./locales/tr/common";
import { generator as trGenerator } from "./locales/tr/generator";
import { modules as trModules } from "./locales/tr/modules";
import { registry as trRegistry } from "./locales/tr/registry";

/**
 * Namespaces: `common` (app shell, menus, search, favorites), `modules` (window contents),
 * `generator` (the Generator window) and `registry` (module titles, descriptions and keywords).
 * English registry texts live in `app/registry.ts` itself; `registry` holds the other languages.
 */
export const resources = {
  en: { common: enCommon, modules: enModules, generator: enGenerator },
  es: { common: esCommon, modules: esModules, generator: esGenerator, registry: esRegistry },
  tr: { common: trCommon, modules: trModules, generator: trGenerator, registry: trRegistry },
};
