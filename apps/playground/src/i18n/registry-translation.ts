import type { WebWindowEntryText } from "react-web-windows";
import type { registry } from "@/app/registry";

/** Translation of one registry entry; omitted fields keep the English text from `app/registry.ts`. */
export type RegistryEntryTranslation = Partial<WebWindowEntryText>;

/** Every registry key must be translated, so a new module can't be forgotten. */
export type RegistryTranslation = Record<keyof typeof registry, RegistryEntryTranslation>;
