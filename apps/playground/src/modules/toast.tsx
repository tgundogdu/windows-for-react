import { CircleCheckIcon, CircleXIcon, InfoIcon, TriangleAlertIcon, XIcon, type LucideIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useWebWindow } from "react-web-windows";

export type ToastTone = "info" | "success" | "warning" | "error";

export type ToastProps = {
  message: string;
  tone?: ToastTone;
  /** Auto-close delay in ms. Hovering pauses the countdown. */
  duration?: number;
  /** Read by the placement strategy to stack toasts per corner. */
  corner?: string;
};

const TONE_STYLES: Record<ToastTone, { icon: LucideIcon; className: string }> = {
  info: { icon: InfoIcon, className: "text-sky-600 dark:text-sky-400" },
  success: { icon: CircleCheckIcon, className: "text-emerald-600 dark:text-emerald-400" },
  warning: { icon: TriangleAlertIcon, className: "text-amber-600 dark:text-amber-400" },
  error: { icon: CircleXIcon, className: "text-red-600 dark:text-red-400" },
};

/** Toast-looking window: closes itself when the progress bar runs out. */
export const Toast = ({ message, tone = "info", duration = 4000 }: ToastProps) => {
  const { close } = useWebWindow();
  const { t } = useTranslation("modules");
  const progressRef = useRef<HTMLDivElement>(null);
  const countdownRef = useRef<Animation | null>(null);
  const { icon: Icon, className: toneClassName } = TONE_STYLES[tone];

  // The countdown is the progress bar animation itself, so pausing one pauses the other.
  useEffect(() => {
    const progress = progressRef.current;
    if (!progress) return;
    const countdown = progress.animate([{ transform: "scaleX(1)" }, { transform: "scaleX(0)" }], {
      duration,
      easing: "linear",
      fill: "forwards",
    });
    countdown.onfinish = () => void close();
    countdownRef.current = countdown;
    return () => countdown.cancel();
  }, [duration, close]);

  return (
    <div
      className="relative flex h-full items-start gap-3 p-3 pr-9 text-sm"
      onMouseEnter={() => countdownRef.current?.pause()}
      onMouseLeave={() => countdownRef.current?.play()}
    >
      <Icon className={cn("mt-0.5 size-5 shrink-0", toneClassName)} aria-hidden="true" />
      <p className="line-clamp-2 leading-snug">{message}</p>
      <button
        type="button"
        aria-label={t("toast.close")}
        className="absolute top-2 right-2 rounded-md p-1 text-muted-foreground hover:bg-accent"
        onClick={() => close()}
      >
        <XIcon className="size-4" />
      </button>
      <div className="absolute inset-x-0 bottom-0 h-1 bg-muted">
        <div ref={progressRef} className={cn("h-full origin-left bg-current", toneClassName)} />
      </div>
    </div>
  );
};
