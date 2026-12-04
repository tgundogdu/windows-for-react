import { WEB_WINDOW_NO_DRAG_CLASS, type WebWindowChromeProps } from "react-web-windows";
import { cn } from "@/lib/utils";

type TrafficLightProps = {
  color: string;
  label: string;
  enabled: boolean;
  isActive: boolean;
  onClick: () => void;
};

const TrafficLight = ({ color, label, enabled, isActive, onClick }: TrafficLightProps) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    disabled={!enabled}
    onClick={onClick}
    className="size-3 rounded-full border border-black/10 disabled:opacity-40"
    style={{ background: isActive && enabled ? color : "var(--muted-foreground)" }}
  />
);

/** Demo chrome: macOS-style traffic lights on the left, centered title. */
export const MacChrome = ({ window, controls, dragHandleProps, messages: { window: labels }, children }: WebWindowChromeProps) => (
  <>
    <header
      {...dragHandleProps}
      className={cn(
        dragHandleProps.className,
        "relative flex h-9 shrink-0 select-none items-center border-b bg-muted px-3",
      )}
    >
      <div className={cn(WEB_WINDOW_NO_DRAG_CLASS, "z-10 flex gap-2")}>
        <TrafficLight color="#ff5f57" label={labels.close} enabled={controls.canClose} isActive={window.isActive} onClick={controls.close} />
        <TrafficLight color="#febc2e" label={labels.minimize} enabled={controls.canMinimize} isActive={window.isActive} onClick={controls.minimize} />
        <TrafficLight
          color="#28c840"
          label={window.view === "maximized" ? labels.restore : labels.maximize}
          enabled={controls.canMaximize}
          isActive={window.isActive}
          onClick={controls.toggleMaximize}
        />
      </div>
      <h2
        id={window.titleId}
        className={cn(
          "pointer-events-none absolute inset-x-24 truncate text-center text-[13px] font-medium",
          !window.isActive && "text-muted-foreground",
        )}
      >
        {window.title}
      </h2>
    </header>
    {children}
  </>
);
