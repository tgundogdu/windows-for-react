import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";

const PALETTE = [
  "#ef4444", "#f97316", "#f59e0b", "#eab308", "#84cc16", "#22c55e",
  "#10b981", "#14b8a6", "#06b6d4", "#0ea5e9", "#3b82f6", "#6366f1",
  "#8b5cf6", "#a855f7", "#d946ef", "#ec4899", "#f43f5e", "#64748b",
];

type ColorPickerProps = { initialColor?: string };

/** Picker dialog: resolves `handle.result` with the chosen hex color. */
export const ColorPicker = ({ initialColor = PALETTE[10] }: ColorPickerProps) => {
  const { close } = useWebWindow<string>();
  const [color, setColor] = useState(initialColor);
  const { t } = useTranslation("modules");

  return (
    <div className="flex h-full flex-col gap-3 p-4">
      <div className="grid grid-cols-6 gap-2">
        {PALETTE.map((swatch) => (
          <button
            key={swatch}
            type="button"
            aria-label={swatch}
            onClick={() => setColor(swatch)}
            onDoubleClick={() => close(swatch)}
            className="aspect-square rounded-md border-2"
            style={{ background: swatch, borderColor: swatch === color ? "var(--foreground)" : "transparent" }}
          />
        ))}
      </div>
      <div className="mt-auto flex items-center gap-2">
        <span className="size-8 rounded-md border" style={{ background: color }} />
        <span className="font-mono text-sm">{color}</span>
        <Button className="ml-auto" onClick={() => close(color)}>
          {t("colorPicker.select")}
        </Button>
      </div>
    </div>
  );
};
