import { SlidersHorizontalIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Menubar,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { FavoritesMenu } from "./favorites-menu";
import { MENU, openGenerator, type MenuNode } from "./menu";

const MenuEntries = ({ nodes }: { nodes: MenuNode[] }) =>
  nodes.map((node, index) => {
    if (node.type === "separator")
      return <MenubarSeparator key={`separator-${index}`} />;
    if (node.type === "item") {
      return (
        <MenubarItem key={node.label} onSelect={node.onSelect}>
          {node.label}
        </MenubarItem>
      );
    }
    return (
      <MenubarSub key={node.label}>
        <MenubarSubTrigger>{node.label}</MenubarSubTrigger>
        <MenubarSubContent>
          <MenuEntries nodes={node.children} />
        </MenubarSubContent>
      </MenubarSub>
    );
  });

/** Fixed module menu: the generator first, then the nested example tree; favorites on the right. */
export const AppMenubar = () => (
  <div className="flex h-11 shrink-0 items-center gap-1 border-b border-black/30 px-2">
    <Button size="sm" variant="secondary" onClick={openGenerator}>
      <SlidersHorizontalIcon />
      Generator
    </Button>
    <Menubar className="border-none shadow-none">
      {MENU.map((node) =>
        node.type === "group" ? (
          <MenubarMenu key={node.label}>
            <MenubarTrigger>{node.label}</MenubarTrigger>
            <MenubarContent>
              <MenuEntries nodes={node.children} />
            </MenubarContent>
          </MenubarMenu>
        ) : null,
      )}
    </Menubar>
    <Menubar className="ml-auto border-none shadow-none">
      <FavoritesMenu />
    </Menubar>
  </div>
);
