import type { WebWindowPlacement } from "react-web-windows";
import type { ToastTone } from "@/modules/toast";
import { webWindows } from "@/app/web-windows";

export type ToastCorner = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";

export const TOAST_CORNERS: ToastCorner[] = [
  "top-left",
  "top-center",
  "top-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const EDGE_OFFSET = 16;
const STACK_GAP = 8;

/**
 * Places a toast in its corner, in the first free slot of that corner's stack
 * (slots freed by closed toasts are reused).
 */
const createToastPlacement =
  (corner: ToastCorner): WebWindowPlacement =>
  ({ size, bounds, windows }) => {
    const [vertical, horizontal] = corner.split("-");
    const x =
      horizontal === "left"
        ? EDGE_OFFSET
        : horizontal === "right"
          ? bounds.width - size.width - EDGE_OFFSET
          : (bounds.width - size.width) / 2;

    const firstY = vertical === "top" ? EDGE_OFFSET : bounds.height - size.height - EDGE_OFFSET;
    const slotHeight = size.height + STACK_GAP;
    const takenSlots = new Set(
      windows
        .filter((window) => window.key === "toast" && window.props.corner === corner)
        .map((window) => Math.round(Math.abs(window.rect.y - firstY) / slotHeight)),
    );
    let slot = 0;
    while (takenSlots.has(slot)) slot++;

    const offset = slot * slotHeight;
    return { x, y: vertical === "top" ? firstY + offset : firstY - offset };
  };

type ShowToastOptions = {
  message: string;
  tone?: ToastTone;
  corner?: ToastCorner;
  duration?: number;
};

export const showToast = ({ message, tone = "info", corner = "bottom-right", duration = 4000 }: ShowToastOptions) =>
  webWindows.openWindow(
    "toast",
    { message, tone, duration, corner },
    {
      placement: createToastPlacement(corner),
      // Top toasts fade in; bottom toasts rise from the edge.
      animation: { enter: corner.startsWith("bottom") ? "slide-up" : "fade", exit: "fade" },
    },
  );
