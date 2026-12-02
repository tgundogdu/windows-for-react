import { StarIcon, StarOffIcon } from "lucide-react";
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
  const favorites = useWebWindowFavorites(webWindows);

  return (
    <MenubarMenu>
      <MenubarTrigger className="gap-1.5">
        <StarIcon className="size-4 fill-amber-400 text-amber-400" />
        Favoriler
      </MenubarTrigger>
      <MenubarContent align="end" className="min-w-64">
        {favorites.length === 0 ? (
          <MenubarItem disabled className="whitespace-normal">
            Henüz favori yok. Pencere başlığındaki ☆ ile ekleyin.
          </MenubarItem>
        ) : (
          <>
            {favorites.map(({ key, title, icon: Icon, openCount, open }) => (
              <MenubarItem key={key} onSelect={() => open()}>
                {Icon && <Icon />}
                {title}
                {openCount > 0 && <MenubarShortcut>{openCount} açık</MenubarShortcut>}
              </MenubarItem>
            ))}
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Favorilerden çıkar</MenubarSubTrigger>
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
              Tümünü temizle
            </MenubarItem>
          </>
        )}
      </MenubarContent>
    </MenubarMenu>
  );
};
