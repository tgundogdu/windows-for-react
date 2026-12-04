import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

const COLORS = ["#111827", "#ef4444", "#f59e0b", "#10b981", "#3b82f6", "#8b5cf6"];

/** Pointer drawing inside a window: drawing never drags the window (only the title bar does). */
export const Paint = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const [color, setColor] = useState(COLORS[0]);
  const { t } = useTranslation("modules");

  // Keep the canvas resolution equal to its size; the drawing is cleared when the window is resized.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  const getPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
  };

  const draw = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = canvasRef.current?.getContext("2d");
    const from = lastPointRef.current;
    if (!context || !from) return;
    const to = getPoint(event);
    context.strokeStyle = color;
    context.lineWidth = 3;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.lineTo(to.x, to.y);
    context.stroke();
    lastPointRef.current = to;
  };

  const clear = () => {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b p-2">
        {COLORS.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={swatch}
            onClick={() => setColor(swatch)}
            className="size-6 rounded-full border-2"
            style={{ background: swatch, borderColor: swatch === color ? "var(--ring)" : "transparent" }}
          />
        ))}
        <Button size="sm" variant="outline" className="ml-auto" onClick={clear}>
          {t("paint.clear")}
        </Button>
      </div>
      <canvas
        ref={canvasRef}
        className="min-h-0 flex-1 touch-none bg-white"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          lastPointRef.current = getPoint(event);
        }}
        onPointerMove={draw}
        onPointerUp={() => (lastPointRef.current = null)}
      />
    </div>
  );
};
