import { useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

const KEYS = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"] as const;
const OPERATORS: Record<string, (a: number, b: number) => number> = {
  "+": (a, b) => a + b,
  "−": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => a / b,
};

/** Fixed-size window (`resizable: false`, `maximizable: false`). */
export const Calculator = () => {
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [isFresh, setIsFresh] = useState(true);
  const { t } = useTranslation("modules");

  const calculate = () => (stored !== null && operator ? OPERATORS[operator](stored, Number(display)) : Number(display));

  const press = (key: string) => {
    if (key in OPERATORS) {
      setStored(calculate());
      setOperator(key);
      setIsFresh(true);
      return;
    }
    if (key === "=") {
      setDisplay(String(Number(calculate().toPrecision(12))));
      setStored(null);
      setOperator(null);
      setIsFresh(true);
      return;
    }
    if (key === "." && display.includes(".") && !isFresh) return;
    setDisplay(isFresh ? (key === "." ? "0." : key) : display + key);
    setIsFresh(false);
  };

  const clear = () => {
    setDisplay("0");
    setStored(null);
    setOperator(null);
    setIsFresh(true);
  };

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <div className="flex h-14 items-end justify-end rounded-md bg-muted px-3 pb-1 font-mono text-3xl tabular-nums">
        <span className="truncate">{display}</span>
      </div>
      <button type="button" className="h-8 rounded-md border text-sm hover:bg-accent" onClick={clear}>
        {t("calculator.clear")}
      </button>
      <div className="grid flex-1 grid-cols-4 gap-1.5">
        {KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => press(key)}
            className={cn(
              "rounded-md border text-lg hover:bg-accent",
              key in OPERATORS && "bg-secondary",
              key === "=" && "bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            {key}
          </button>
        ))}
      </div>
    </div>
  );
};
