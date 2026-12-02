import { AppWindowIcon } from "lucide-react";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";

/** Small modal: `modal`, `anchor: "center"`, closes with Escape or a backdrop click. */
export const About = () => {
  const { close } = useWebWindow();
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <AppWindowIcon className="size-10 text-primary" />
      <div>
        <p className="font-semibold">react-web-windows</p>
        <p className="text-sm text-muted-foreground">React için masaüstü tarzı pencere yöneticisi</p>
      </div>
      <Button size="sm" variant="outline" onClick={() => close()}>
        Kapat
      </Button>
    </div>
  );
};
