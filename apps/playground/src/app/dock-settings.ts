import type { WebWindowDockAlign, WebWindowDockPosition } from "react-web-windows";
import { create } from "zustand";

export type DockGroupingOption = "none" | "key" | "category";
export type DockDisplayOption = "auto" | "label" | "icon";

export type DockSettings = {
  visible: boolean;
  position: WebWindowDockPosition;
  align: WebWindowDockAlign;
  grouping: DockGroupingOption;
  display: DockDisplayOption;
  showActions: boolean;
};

export const DEFAULT_DOCK_SETTINGS: DockSettings = {
  visible: true,
  position: "right",
  align: "end",
  grouping: "key",
  display: "auto",
  showActions: true,
};

type DockSettingsStore = DockSettings & {
  update: (patch: Partial<DockSettings>) => void;
  reset: () => void;
};

/** Dock configuration shared by the workspace and the generator's dock tab. */
export const useDockSettings = create<DockSettingsStore>()((set) => ({
  ...DEFAULT_DOCK_SETTINGS,
  update: (patch) => set(patch),
  reset: () => set(DEFAULT_DOCK_SETTINGS),
}));
