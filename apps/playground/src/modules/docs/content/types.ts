import type { ReactNode } from "react";

export type DocsSection = { id: string; title: string; content: ReactNode };

/** One language's user guide: the window heading and the sections (same ids and order in every language). */
export type DocsContent = { title: string; sections: DocsSection[] };
