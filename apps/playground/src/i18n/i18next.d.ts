import "i18next";
import type { common } from "./locales/en/common";
import type { generator } from "./locales/en/generator";
import type { modules } from "./locales/en/modules";

/** Typed keys: `t` only accepts keys of the English source texts. */
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: {
      common: typeof common;
      modules: typeof modules;
      generator: typeof generator;
    };
  }
}
