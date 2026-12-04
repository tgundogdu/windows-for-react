import { StarIcon, StarOffIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useWebWindowFavorites } from "react-web-windows";
import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { webWindows } from "./web-windows";

/** Favorite modules (registry keys): opens them and lets you remove them. Added from the ☆ in any title bar. */
export const FavoritesMenu = () => {
  const { t } = useTranslation();
  // Titles are translated by the manager (`getEntryText`) and update on language change.
  const favorites = useWebWindowFavorites(webWindows);

  return (
    <MenubarMenu>
      <MenubarTrigger className="gap-1.5">
        <StarIcon className="size-4 fill-amber-400 text-amber-400" />
        {t("favorites.menu")}
      </MenubarTrigger>
      <MenubarContent align="end" className="min-w-64">
        {favorites.length === 0 ? (
          <MenubarItem disabled className="whitespace-normal">
            {t("favorites.empty")}
          </MenubarItem>
        ) : (
          <>
            {favorites.map(({ key, title, icon: Icon, openCount, open }) => (
              <MenubarItem key={key} onSelect={() => open()}>
                {Icon && <Icon />}
                {title}
                {openCount > 0 && <MenubarShortcut>{t("favorites.openCount", { count: openCount })}</MenubarShortcut>}
              </MenubarItem>
            ))}
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>{t("favorites.remove")}</MenubarSubTrigger>
              <MenubarSubContent>
                {favorites.map(({ key, title, remove }) => (
                  <MenubarItem key={key} onSelect={remove}>
                    <StarOffIcon />
                    {title}
                  </MenubarItem>
                ))}
              </MenubarSubContent>
            </MenubarSub>
            <MenubarItem variant="destructive" onSelect={() => webWindows.setFavorites([])}>
              {t("favorites.clearAll")}
            </MenubarItem>
          </>
        )}
      </MenubarContent>
    </MenubarMenu>
  );
};
