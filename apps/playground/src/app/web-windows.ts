import { createWebWindows } from "react-web-windows";
import { loadFavorites, saveFavorites } from "./favorites-storage";
import { registry } from "./registry";
import { showToast } from "./toast";

export const webWindows = createWebWindows({
  registry,
  layout: { placement: "smart", cascadeOffset: 28, gap: 12, zIndex: 10 },
  defaults: { favoritable: true },
  favorites: { initial: loadFavorites(), onChange: saveFavorites },
  onLimitExceeded: ({ key, maxInstances }) =>
    showToast({
      tone: "warning",
      message: `"${key}" için en fazla ${maxInstances} pencere açılabilir; son pencere öne getirildi.`,
    }),
});
