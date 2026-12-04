import { SlidersHorizontalIcon } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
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
import { buildMenu, openGenerator, type MenuNode } from "./menu";

const MenuEntries = ({ nodes }: { nodes: MenuNode[] }) =>
  nodes.map((node, index) => {
    if (node.type === "separator")
      return <MenubarSeparator key={`separator-${index}`} />;
    if (node.type === "item") {
      return (
        <MenubarItem key={`${node.label}-${index}`} onSelect={node.onSelect}>
          {node.label}
        </MenubarItem>
      );
    }
    return (
      <MenubarSub key={`${node.label}-${index}`}>
        <MenubarSubTrigger>{node.label}</MenubarSubTrigger>
        <MenubarSubContent>
          <MenuEntries nodes={node.children} />
        </MenubarSubContent>
      </MenubarSub>
    );
  });

/** Fixed module menu: the generator first, then the nested example tree; favorites on the right. */
export const AppMenubar = () => {
  const { t } = useTranslation();
  // `t` is a new function after a language change, so the menu is rebuilt in the new language.
  const menu = useMemo(() => buildMenu(t), [t]);

  return (
    <div className="flex h-11 shrink-0 items-center gap-1 border-b border-black/30 px-2">
      <Button size="sm" variant="secondary" onClick={openGenerator}>
        <SlidersHorizontalIcon />
        {t("menu.generator")}
      </Button>
      <Menubar className="border-none shadow-none">
        {menu.map((node, index) =>
          node.type === "group" ? (
            <MenubarMenu key={index}>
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
};
