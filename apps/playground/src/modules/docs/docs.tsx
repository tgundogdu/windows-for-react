import { useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DOCS_SECTIONS } from "./docs-content";

/** Usage guide: section list on the left, scrolling content on the right. Opened maximized. */
export const Docs = () => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState(DOCS_SECTIONS[0].id);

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
    const current = DOCS_SECTIONS.findLast(
      ({ id }) =>
        (container.querySelector(`#docs-${id}`)?.getBoundingClientRect().top ??
          Infinity) <= top,
    );
    if (current) setActiveId(current.id);
  };

  return (
    <div className="flex h-full bg-background text-sm">
      <nav className="hidden w-56 shrink-0 flex-col gap-0.5 overflow-y-auto border-r bg-muted/30 p-3 md:flex">
        {DOCS_SECTIONS.map(({ id, title }) => (
          <button
            key={id}
            type="button"
            onClick={() => goTo(id)}
            className={cn(
              "rounded-md px-2 py-1.5 text-left text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
              activeId === id && "bg-muted font-medium text-foreground",
            )}
          >
            {title}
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
            <h1 className="mt-1 text-2xl font-semibold">Kullanım Kılavuzu</h1>
          </header>
          {DOCS_SECTIONS.map(({ id, title, content }) => (
            <section
              key={id}
              id={`docs-${id}`}
              className="flex scroll-mt-6 flex-col gap-3"
            >
              <h2 className="border-b pb-2 text-lg font-semibold">{title}</h2>
              {content}
            </section>
          ))}
        </article>
      </div>
    </div>
  );
};
