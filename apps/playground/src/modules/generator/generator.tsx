import { useTranslation } from "react-i18next";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DockTab } from "./dock-tab";
import { LayoutTab } from "./layout-tab";
import { OpenWindowTab } from "./open-window-tab";
import { OpenWindowsTab } from "./open-windows-tab";

// Labels come from `generator:tabs.<value>` at render time.
const TABS = [
  { value: "open", content: <OpenWindowTab /> },
  { value: "windows", content: <OpenWindowsTab /> },
  { value: "dock", content: <DockTab /> },
  { value: "layout", content: <LayoutTab /> },
] as const;

/** Playground for every option and manager method; it is a regular registered module itself. */
export const Generator = () => {
  const { t } = useTranslation("generator");

  return (
    <Tabs defaultValue="open" className="flex h-full flex-col gap-0">
      <TabsList className="m-3 mb-0 self-start">
        {TABS.map(({ value }) => (
          <TabsTrigger key={value} value={value}>
            {t(`tabs.${value}`)}
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map(({ value, content }) => (
        // forceMount keeps each tab's form state while switching tabs.
        <TabsContent
          key={value}
          value={value}
          forceMount
          className="min-h-0 flex-1 overflow-auto px-3 pt-3 data-[state=inactive]:hidden"
        >
          {content}
        </TabsContent>
      ))}
    </Tabs>
  );
};
