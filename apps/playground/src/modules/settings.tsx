import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const root = document.documentElement;
const readRadius = () => parseFloat(getComputedStyle(root).getPropertyValue("--radius")) || 0.625;

/** App-wide theming: windows follow because their `--rww-*` variables are mapped to the shadcn tokens. */
export const Settings = () => {
  const [isDark, setIsDark] = useState(() => root.classList.contains("dark"));
  const [radius, setRadius] = useState(readRadius);

  return (
    <div className="flex flex-col gap-6 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Label htmlFor="settings-dark">Koyu tema</Label>
          <p className="text-xs text-muted-foreground">Uygulama ve tüm pencereler birlikte değişir.</p>
        </div>
        <Switch
          id="settings-dark"
          checked={isDark}
          onCheckedChange={(checked) => {
            root.classList.toggle("dark", checked);
            setIsDark(checked);
          }}
        />
      </div>
      <div className="grid gap-3">
        <div className="flex items-center justify-between">
          <Label>Köşe yuvarlaklığı</Label>
          <span className="font-mono text-xs text-muted-foreground">{radius.toFixed(2)}rem</span>
        </div>
        <Slider
          min={0}
          max={1.25}
          step={0.05}
          value={[radius]}
          onValueChange={([value]) => {
            root.style.setProperty("--radius", `${value}rem`);
            setRadius(value);
          }}
        />
      </div>
    </div>
  );
};
