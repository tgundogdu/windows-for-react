import { AppWindowIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";

/** Small modal: `modal`, `anchor: "center"`, closes with Escape or a backdrop click. */
export const About = () => {
  const { close } = useWebWindow();
  const { t } = useTranslation("modules");
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <AppWindowIcon className="size-10 text-primary" />
      <div>
        <p className="font-semibold">react-web-windows</p>
        <p className="text-sm text-muted-foreground">{t("about.tagline")}</p>
      </div>
      <Button size="sm" variant="outline" onClick={() => close()}>
        {t("about.close")}
      </Button>
    </div>
  );
};
