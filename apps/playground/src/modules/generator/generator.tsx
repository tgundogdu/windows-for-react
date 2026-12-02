import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DockTab } from "./dock-tab";
import { LayoutTab } from "./layout-tab";
import { OpenWindowTab } from "./open-window-tab";
import { OpenWindowsTab } from "./open-windows-tab";

const TABS = [
  { value: "open", label: "Pencere aç", content: <OpenWindowTab /> },
  { value: "windows", label: "Açık pencereler", content: <OpenWindowsTab /> },
  { value: "dock", label: "Dock", content: <DockTab /> },
  { value: "layout", label: "Düzen", content: <LayoutTab /> },
];

/** Playground for every option and manager method; it is a regular registered module itself. */
export const Generator = () => (
  <Tabs defaultValue="open" className="flex h-full flex-col gap-0">
    <TabsList className="m-3 mb-0 self-start">
      {TABS.map(({ value, label }) => (
        <TabsTrigger key={value} value={value}>
          {label}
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
