import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getLanguage } from "@/i18n";
import { cn } from "@/lib/utils";
import { DOCS_CONTENT } from "./content";

/** Usage guide: section list on the left, scrolling content on the right. Opened maximized. */
export const Docs = () => {
  // Subscribes to language changes; section ids are the same in every language, so the active one survives a switch.
  useTranslation();
  const { title, sections } = DOCS_CONTENT[getLanguage()];
  const contentRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(sections[0].id);

  const goTo = (id: string) => {
    setActiveId(id);
    contentRef.current
      ?.querySelector(`#docs-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Highlight the last section whose heading has passed the top of the scroll area.
  const syncActiveSection = () => {
    const container = contentRef.current;
    if (!container) return;
    const top = container.getBoundingClientRect().top + 24;
    const current = sections.findLast(
      ({ id }) =>
        (container.querySelector(`#docs-${id}`)?.getBoundingClientRect().top ??
          Infinity) <= top,
    );
    if (current) setActiveId(current.id);
  };

  return (
    <div className="flex h-full bg-background text-sm">
      <nav className="hidden w-56 shrink-0 flex-col gap-0.5 overflow-y-auto border-r bg-muted/30 p-3 md:flex">
        {sections.map(({ id, title: sectionTitle }) => (
          <button
            key={id}
            type="button"
            onClick={() => goTo(id)}
            className={cn(
              "rounded-md px-2 py-1.5 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              activeId === id && "bg-muted font-medium text-foreground",
            )}
          >
            {sectionTitle}
          </button>
        ))}
      </nav>
      <div
        ref={contentRef}
        onScroll={syncActiveSection}
        className="min-w-0 flex-1 overflow-y-auto"
      >
        <article className="mx-auto flex max-w-3xl flex-col gap-10 px-6 py-8">
          <header>
            <p className="text-xs font-medium tracking-wide text-primary uppercase">
              react-web-windows
            </p>
            <h1 className="mt-1 text-2xl font-semibold">{title}</h1>
          </header>
          {sections.map(({ id, title: sectionTitle, content }) => (
            <section
              key={id}
              id={`docs-${id}`}
              className="flex scroll-mt-6 flex-col gap-3"
            >
              <h2 className="border-b pb-2 text-lg font-semibold">{sectionTitle}</h2>
              {content}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
};
