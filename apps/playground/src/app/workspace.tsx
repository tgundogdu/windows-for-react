import { SaveIcon, SlidersHorizontalIcon } from "lucide-react";
import { useMemo } from "react";
import {
  defaultWebWindowDockActions,
  WebWindowDock,
  WebWindowHost,
  type RenderWebWindowError,
  type WebWindowDockAction,
  type WebWindowDockGroupBy,
  type WebWindowDockLabels,
  type WebWindowLabels,
} from "react-web-windows";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useDockSettings, type DockGroupingOption } from "./dock-settings";
import { saveLayout } from "./layout-storage";
import { openGenerator } from "./menu";
import { webWindows } from "./web-windows";

const WINDOW_LABELS: WebWindowLabels = {
  minimize: "Küçült",
  maximize: "Büyüt",
  restore: "Önceki boyut",
  close: "Kapat",
  addFavorite: "Favorilere ekle",
  removeFavorite: "Favorilerden çıkar",
};

const DOCK_LABELS: WebWindowDockLabels = {
  windowActions: "Pencere işlemleri",
  cascade: "Basamakla",
  tile: "Döşe",
  closeAll: "Tümünü kapat",
  closeWindow: "Kapat",
  closeGroup: "Gruptakileri kapat",
};

const GROUP_BY: Record<DockGroupingOption, WebWindowDockGroupBy> = {
  none: "none",
  key: "key",
  category: (window) => webWindows.getEntry(window.key)?.category ?? "Diğer",
};

const LOADING_FALLBACK = (
  <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
    Yükleniyor…
  </div>
);

const renderWindowError: RenderWebWindowError = (error, reset) => (
  <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-sm">
    <p className="font-medium text-destructive">Bir hata oluştu.</p>
    <p className="text-muted-foreground">{error.message}</p>
    <Button variant="outline" size="sm" onClick={reset}>
      Tekrar dene
    </Button>
  </div>
);

/** Window area plus the dock; the dock's side, alignment and mode come from the generator. */
export const Workspace = () => {
  const { visible, position, align, grouping, display, showActions } =
    useDockSettings();
  const isVertical = position === "left" || position === "right";
  const resolvedDisplay =
    display === "auto" ? (isVertical ? "icon" : "label") : display;

  const dockActions = useMemo<WebWindowDockAction[]>(
    () => [
      ...defaultWebWindowDockActions(webWindows, DOCK_LABELS),
      {
        id: "generator",
        label: "Generator'ı aç",
        icon: <SlidersHorizontalIcon />,
        onSelect: openGenerator,
      },
      {
        id: "save-layout",
        label: "Düzeni kaydet",
        icon: <SaveIcon />,
        onSelect: saveLayout,
      },
    ],
    [],
  );

  const dock = visible && (
    <div
      className={cn(
        "flex shrink-0 bg-muted/40 border-black/30",
        isVertical ? "py-1" : "h-12 items-center px-2",
        isVertical && (resolvedDisplay === "label" ? "w-48" : "w-14"),
        {
          bottom: "border-t",
          top: "border-b",
          left: "border-r",
          right: "border-l",
        }[position],
      )}
    >
      <WebWindowDock
        manager={webWindows}
        position={position}
        align={align}
        groupBy={GROUP_BY[grouping]}
        display={resolvedDisplay}
        actions={showActions ? dockActions : false}
        labels={DOCK_LABELS}
        className="size-full"
      />
    </div>
  );
  const isDockFirst = position === "top" || position === "left";

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1",
        isVertical ? "flex-row" : "flex-col",
      )}
    >
      {isDockFirst && dock}
      <main className="relative min-h-0 min-w-0 flex-1 overflow-hidden bg-dot-grid">
        <WebWindowHost
          manager={webWindows}
          contained
          labels={WINDOW_LABELS}
          loadingFallback={LOADING_FALLBACK}
          renderError={renderWindowError}
        />
      </main>
      {!isDockFirst && dock}
    </div>
  );
};
