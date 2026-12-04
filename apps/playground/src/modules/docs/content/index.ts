import type { Language } from "@/i18n";
import { content as en } from "./en";
import { content as es } from "./es";
import { content as tr } from "./tr";
import type { DocsContent } from "./types";

export type { DocsContent, DocsSection } from "./types";

export const DOCS_CONTENT: Record<Language, DocsContent> = { en, es, tr };
