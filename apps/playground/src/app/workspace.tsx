import { SaveIcon, SlidersHorizontalIcon } from "lucide-react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  defaultWebWindowDockActions,
  WebWindowDock,
  WebWindowHost,
  type RenderWebWindowError,
  type WebWindowDockAction,
  type WebWindowDockGroupBy,
} from "react-web-windows";
import { Button } from "@/components/ui/button";
import { i18n } from "@/i18n";
import { cn } from "@/lib/utils";
import { getCategoryLabel } from "./categories";
import { useDockSettings, type DockGroupingOption } from "./dock-settings";
import { saveLayout } from "./layout-storage";
import { openGenerator } from "./menu";
import { webWindows } from "./web-windows";

const GROUP_BY: Record<DockGroupingOption, WebWindowDockGroupBy> = {
  none: "none",
  key: "key",
  // The group id is the translated label: dock groups are rebuilt when the language changes.
  category: (window) => getCategoryLabel(i18n.t, webWindows.getEntry(window.key)?.category),
};

const LoadingFallback = () => {
  const { t } = useTranslation();
  return (
    <div className="flex size-full items-center justify-center text-sm text-muted-foreground">
      {t("workspace.loading")}
    </div>
  );
};

const LOADING_FALLBACK = <LoadingFallback />;

const WindowError = ({ error, reset }: { error: Error; reset: () => void }) => {
  const { t } = useTranslation();
  return (
    <div className="flex size-full flex-col items-center justify-center gap-2 p-4 text-center text-sm">
      <p className="font-medium text-destructive">{t("workspace.errorTitle")}</p>
      <p className="text-muted-foreground">{error.message}</p>
      <Button variant="outline" size="sm" onClick={reset}>
        {t("workspace.retry")}
      </Button>
    </div>
  );
};

const renderWindowError: RenderWebWindowError = (error, reset) => <WindowError error={error} reset={reset} />;

/** Window area plus the dock; the dock's side, alignment and mode come from the generator. */
export const Workspace = () => {
  const { t } = useTranslation();
  const { visible, position, align, grouping, display, showActions } =
    useDockSettings();
  const isVertical = position === "left" || position === "right";
  const resolvedDisplay =
    display === "auto" ? (isVertical ? "icon" : "label") : display;

  const dockActions = useMemo<WebWindowDockAction[]>(
    () => [
      ...defaultWebWindowDockActions(webWindows),
      {
        id: "generator",
        label: t("workspace.openGenerator"),
        icon: <SlidersHorizontalIcon />,
        onSelect: openGenerator,
      },
      {
        id: "save-layout",
        label: t("workspace.saveLayout"),
        icon: <SaveIcon />,
        onSelect: saveLayout,
      },
    ],
    // `t` changes with the language; the built-in actions read the manager's messages at that moment.
    [t],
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
          loadingFallback={LOADING_FALLBACK}
          renderError={renderWindowError}
        />
      </main>
      {!isDockFirst && dock}
    </div>
  );
};
