import { XIcon } from "lucide-react";
import { WEB_WINDOW_NO_DRAG_CLASS, type WebWindowChromeProps } from "react-web-windows";
import { cn } from "@/lib/utils";

/** Demo chrome: thin title bar with only a close button, plus a status footer. */
export const CompactChrome = ({ window, controls, dragHandleProps, messages: { window: labels }, children }: WebWindowChromeProps) => (
  <>
    <header
      {...dragHandleProps}
      className={cn(
        dragHandleProps.className,
        "flex h-7 shrink-0 select-none items-center gap-1.5 px-2 text-xs",
        window.isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
      )}
    >
      <span className="[&_svg]:size-3.5">{window.icon}</span>
      <h2 id={window.titleId} className="min-w-0 flex-1 truncate font-medium">
        {window.title}
      </h2>
      {controls.canClose && (
        <button
          type="button"
          aria-label={labels.close}
          onClick={controls.close}
          className={cn(WEB_WINDOW_NO_DRAG_CLASS, "rounded p-0.5 hover:bg-black/20")}
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </header>
    {children}
    <footer className="shrink-0 border-t px-2 py-1 text-[11px] text-muted-foreground">
      {window.id} · {window.view}
    </footer>
  </>
);
