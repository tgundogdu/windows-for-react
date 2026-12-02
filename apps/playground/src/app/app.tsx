import { useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppMenubar } from "./app-menubar";
import { CommandSearch } from "./command-search";
import { Header } from "./header";
import { Workspace } from "./workspace";

/** Fixed header and module menu on top, the window workspace with its dock below. */
export const App = () => {
  const [isSearchOpen, setSearchOpen] = useState(false);

  return (
    <TooltipProvider>
      <div className="flex h-dvh flex-col bg-background text-foreground">
        <Header onSearch={() => setSearchOpen(true)} />
        <AppMenubar />
        <Workspace />
        <CommandSearch open={isSearchOpen} onOpenChange={setSearchOpen} />
      </div>
    </TooltipProvider>
  );
};
