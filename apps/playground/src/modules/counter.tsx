import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useWebWindow } from "react-web-windows";

type CounterProps = {
  initialValue?: number;
};

export const Counter = ({ initialValue = 0 }: CounterProps) => {
  const [count, setCount] = useState(initialValue);
  const { id, close } = useWebWindow();
  const { t } = useTranslation("modules");


  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
      <span className="text-5xl font-semibold tabular-nums">{count}</span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => setCount((value) => value - 1)}
        >
          −1
        </Button>
        <Button onClick={() => setCount((value) => value + 1)}>+1</Button>
      </div>
      <p className="text-xs text-muted-foreground">id: {id}</p>
      <Button variant="ghost" size="sm" onClick={() => close(count)}>
        {t("counter.closeWithResult")}
      </Button>
    </div>
  );
};
