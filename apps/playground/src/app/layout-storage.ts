import type { WebWindowLayoutSnapshot } from "react-web-windows";
import { i18n } from "@/i18n";
import { showToast } from "./toast";
import { webWindows } from "./web-windows";

const STORAGE_KEY = "react-web-windows-playground:layout";

export const saveLayout = () => {
  const snapshot = webWindows.getLayoutSnapshot();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  showToast({ tone: "success", message: i18n.t("layout.saved", { count: snapshot.windows.length }) });
};

export const restoreLayout = (snapshot: WebWindowLayoutSnapshot) => webWindows.restoreLayout(snapshot);

export const restoreSavedLayout = () => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    showToast({ tone: "info", message: i18n.t("layout.noSaved") });
    return;
  }
  try {
    restoreLayout(JSON.parse(saved) as WebWindowLayoutSnapshot);
  } catch {
    showToast({ tone: "error", message: i18n.t("layout.unreadable") });
  }
};
