import type { TFunction } from "i18next";
import type { WebWindowAnchor, WebWindowAnimationPreset } from "react-web-windows";
import { CompactChrome } from "@/chromes/compact-chrome";
import { MacChrome } from "@/chromes/mac-chrome";
import { i18n } from "@/i18n";
import type { WindowTitleKey } from "@/i18n/locales/en/common";
import { CUSTOMERS } from "./data";
import { restoreSavedLayout, saveLayout } from "./layout-storage";
import { showToast, TOAST_CORNERS } from "./toast";
import { webWindows } from "./web-windows";

export type MenuNode =
  | { type: "item"; label: string; onSelect: () => void }
  | { type: "group"; label: string; children: MenuNode[] }
  | { type: "separator" };

const item = (label: string, onSelect: () => void): MenuNode => ({ type: "item", label, onSelect });
const group = (label: string, children: MenuNode[]): MenuNode => ({ type: "group", label, children });
const separator: MenuNode = { type: "separator" };

const ANCHORS: WebWindowAnchor[] = [
  "top-left",
  "top-center",
  "top-right",
  "center-left",
  "center",
  "center-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const ANIMATIONS: WebWindowAnimationPreset[] = ["fade", "zoom", "slide-up", "pop", "flip-x", "none"];

const TOAST_TONES = ["info", "success", "warning", "error"] as const;

export const openGenerator = () => webWindows.openWindow("generator", {}, { id: "generator" });

const DOCS_ID = "docs";

export const openDocs = () => webWindows.openWindow("docs", {}, { id: DOCS_ID });

type WelcomeOptions = Parameters<typeof webWindows.openWindow<"welcome">>[2];

/**
 * Sample windows with their own title: the title is translated now for the first render, and the
 * `welcome` module re-applies it from `titleKey` when the language changes.
 */
const openWelcome = (
  message: string,
  titleKey: WindowTitleKey,
  options: WelcomeOptions = {},
  titleValues: Record<string, string> = {},
) =>
  webWindows.openWindow(
    "welcome",
    { message, titleKey, titleValues },
    { ...options, title: i18n.t(`windowTitles.${titleKey}`, { name: titleValues.name }) },
  );

// Dialog texts are read when the dialog opens; a modal is short-lived, so it keeps the language it opened with.
const askConfirmation = async () => {
  const handle = webWindows.openWindow("confirm-dialog", {
    message: i18n.t("dialogs.deleteMessage"),
    confirmText: i18n.t("dialogs.deleteConfirm"),
  });
  const result = await handle.result;
  showToast({ tone: result ? "success" : "info", message: i18n.t("dialogs.confirmResult", { result: String(result) }) });
};

const askRequiredChoice = async () => {
  const handle = webWindows.openWindow(
    "confirm-dialog",
    { message: i18n.t("dialogs.requiredMessage"), confirmText: i18n.t("dialogs.yes"), cancelText: i18n.t("dialogs.no") },
    { title: i18n.t("windowTitles.requiredChoice"), closable: false },
  );
  showToast({ message: i18n.t("dialogs.requiredResult", { result: String(await handle.result) }) });
};

const openSignupForm = async () => {
  const result = await webWindows.openWindow("signup-form").result;
  showToast(
    result
      ? { tone: "success", message: i18n.t("dialogs.signupResult", { data: JSON.stringify(result) }), duration: 6000 }
      : { message: i18n.t("dialogs.signupCancelled") },
  );
};

const pickColor = async () => {
  const color = await webWindows.openWindow("color-picker").result;
  if (color) showToast({ tone: "success", message: i18n.t("dialogs.pickedColor", { color: String(color) }) });
};

/** Menu bar tree (after the fixed "Generator" button), labelled in the current language. */
export const buildMenu = (t: TFunction): MenuNode[] => [
  group(t("menu.apps"), [
    item(t("menu.notes"), () => webWindows.openWindow("notes")),
    item(t("menu.calculator"), () => webWindows.openWindow("calculator")),
    item(t("menu.counter"), () => webWindows.openWindow("counter")),
    item(t("menu.todoList"), () => webWindows.openWindow("todo-list")),
    item(t("menu.paint"), () => webWindows.openWindow("paint")),
    item(t("menu.worldClock"), () => webWindows.openWindow("world-clock")),
    separator,
    item(t("menu.terminal"), () => webWindows.openWindow("terminal")),
  ]),
  group(t("menu.data"), [
    group(t("menu.customers"), [
      item(t("menu.customerList"), () => webWindows.openWindow("customer-list", {}, { id: "customer-list" })),
      group(
        t("menu.customerDetails"),
        CUSTOMERS.map(({ id, name }) =>
          item(name, () => webWindows.openWindow("customer-preview", { customerId: id }, { id: `customer-${id}`, title: name })),
        ),
      ),
    ]),
    item(t("menu.salesChart"), () => webWindows.openWindow("sales-chart")),
    item(t("menu.fileExplorer"), () => webWindows.openWindow("file-explorer")),
  ]),
  group(t("menu.dialogs"), [
    item(t("menu.confirm"), askConfirmation),
    item(t("menu.requiredChoice"), askRequiredChoice),
    item(t("menu.signupForm"), openSignupForm),
    item(t("menu.colorPicker"), pickColor),
    separator,
    item(t("menu.about"), () => webWindows.openWindow("about", {}, { id: "about" })),
  ]),
  group(t("menu.notifications"), [
    group(
      t("menu.toast"),
      TOAST_CORNERS.map((corner) =>
        group(
          corner,
          TOAST_TONES.map((tone) =>
            item(t(`toasts.${tone}`), () => showToast({ tone, message: i18n.t(`toasts.${tone}Message`), corner })),
          ),
        ),
      ),
    ),
    group(
      t("menu.anchoredNotice"),
      ANCHORS.map((anchor) =>
        item(anchor, () =>
          webWindows.openWindow("anchored-notice", { anchor }, { id: `notice-${anchor}`, anchor, title: `Anchor: ${anchor}` }),
        ),
      ),
    ),
  ]),
  group(t("menu.appearance"), [
    item(t("menu.imageViewer"), () => webWindows.openWindow("image-viewer")),
    item(t("menu.responsive"), () => webWindows.openWindow("responsive-demo")),
    item(t("menu.stickyNote"), () => webWindows.openWindow("sticky-note")),
    group(t("menu.chrome"), [
      item(t("menu.chromeDefault"), () => openWelcome("chrome: 'default'", "defaultChrome")),
      item(t("menu.chromeMac"), () => openWelcome("chrome: MacChrome", "macChrome", { chrome: MacChrome })),
      item(t("menu.chromeCompact"), () => openWelcome("chrome: CompactChrome", "compactChrome", { chrome: CompactChrome })),
    ]),
    group(t("menu.opacity"), [
      item(t("menu.opacityFixed"), () => openWelcome("opacity: 0.7", "transparent", { opacity: 0.7 })),
      item(t("menu.opacityInactive"), () =>
        openWelcome("opacity: { inactive: 0.55, dragging: 0.8 }", "transparentInactive", {
          opacity: { inactive: 0.55, dragging: 0.8 },
        }),
      ),
    ]),
    group(
      t("menu.animations"),
      ANIMATIONS.map((animation) =>
        item(animation, () => openWelcome(`animation: '${animation}'`, "animation", { animation }, { name: animation })),
      ),
    ),
    item(t("menu.maximized"), () => openWelcome("view: 'maximized'", "maximized", { view: "maximized" })),
  ]),
  group(t("menu.system"), [
    item(t("menu.settings"), () => webWindows.openWindow("settings", {}, { id: "settings" })),
    item(t("menu.windowInspector"), () => webWindows.openWindow("window-inspector", {}, { id: "window-inspector" })),
    item(t("menu.crashTest"), () => webWindows.openWindow("crash-test")),
    item(t("menu.slowModule"), () => webWindows.openWindow("slow-module")),
    separator,
    group(t("menu.layout"), [
      item(t("menu.cascade"), () => webWindows.arrange("cascade")),
      item(t("menu.tile"), () => webWindows.arrange("tile")),
      separator,
      item(t("menu.saveLayout"), saveLayout),
      item(t("menu.restoreLayout"), restoreSavedLayout),
      separator,
      item(t("menu.closeAll"), () => void webWindows.closeAll()),
      item(t("menu.forceCloseAll"), () => void webWindows.closeAll({ force: true })),
    ]),
  ]),
  group(t("menu.help"), [item(t("menu.docs"), openDocs)]),
];
