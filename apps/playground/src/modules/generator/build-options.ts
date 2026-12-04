import type { TFunction } from "i18next";
import type {
  WebWindowAnchor,
  WebWindowAnimationPreset,
  WebWindowChrome,
  WebWindowOptions,
} from "react-web-windows";
import { CompactChrome } from "@/chromes/compact-chrome";
import { MacChrome } from "@/chromes/mac-chrome";
import { showToast } from "@/app/toast";
import { i18n } from "@/i18n";
import type { TriState } from "./fields";

export const ANCHORS: WebWindowAnchor[] = [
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

export const ANIMATION_PRESETS: WebWindowAnimationPreset[] = ["fade", "zoom", "slide-up", "pop", "flip-x", "none"];

export type ChromeChoice = "inherit" | "default" | "none" | "mac" | "compact";

export const CHROMES: Record<Exclude<ChromeChoice, "inherit">, { value: WebWindowChrome; code: string }> = {
  default: { value: "default", code: '"default"' },
  none: { value: "none", code: '"none"' },
  mac: { value: MacChrome, code: "MacChrome" },
  compact: { value: CompactChrome, code: "CompactChrome" },
};

export const ASPECT_RATIOS = {
  "16/9": 16 / 9,
  "4/3": 4 / 3,
  "1/1": 1,
  "9/16": 9 / 16,
} as const;

export type AspectRatioChoice = "inherit" | "off" | "initial" | keyof typeof ASPECT_RATIOS;

export const BOOLEAN_OPTIONS = [
  "modal",
  "alwaysOnTop",
  "draggable",
  "resizable",
  "closable",
  "minimizable",
  "maximizable",
  "favoritable",
  "showInDock",
  "closeOnEscape",
  "closeOnBackdropClick",
] as const;

export type BooleanOption = (typeof BOOLEAN_OPTIONS)[number];

export const GEOMETRY_OPTIONS = ["x", "y", "width", "height", "minWidth", "minHeight", "maxWidth", "maxHeight"] as const;

export type GeometryOption = (typeof GEOMETRY_OPTIONS)[number];

/** Generator form. Empty strings and `'inherit'` / `'default'` mean "leave the option out". */
export type OpenWindowForm = {
  key: string;
  propsJson: string;
  id: string;
  ifExists: "focus" | "update";
  title: string;
  placement: "inherit" | "center" | "cascade" | "smart";
  anchor: "inherit" | "none" | WebWindowAnchor;
  geometry: Record<GeometryOption, string>;
  view: "inherit" | "normal" | "maximized";
  chrome: ChromeChoice;
  enterAnimation: "inherit" | WebWindowAnimationPreset;
  exitAnimation: "inherit" | WebWindowAnimationPreset;
  animationDuration: string;
  opacityEnabled: boolean;
  opacity: { active: number; inactive: number; dragging: number };
  aspectRatio: AspectRatioChoice;
  className: string;
  flags: Record<BooleanOption, TriState>;
  confirmBeforeClose: boolean;
  notifyOnClose: boolean;
};

export const createInitialForm = (key = "welcome", propsJson = "{}"): OpenWindowForm => ({
  key,
  propsJson,
  id: "",
  ifExists: "focus",
  title: "",
  placement: "inherit",
  anchor: "inherit",
  geometry: { x: "", y: "", width: "", height: "", minWidth: "", minHeight: "", maxWidth: "", maxHeight: "" },
  view: "inherit",
  chrome: "inherit",
  enterAnimation: "inherit",
  exitAnimation: "inherit",
  animationDuration: "",
  opacityEnabled: false,
  opacity: { active: 1, inactive: 0.6, dragging: 0.8 },
  aspectRatio: "inherit",
  className: "",
  flags: Object.fromEntries(BOOLEAN_OPTIONS.map((name) => [name, "default"])) as Record<BooleanOption, TriState>,
  confirmBeforeClose: false,
  notifyOnClose: true,
});

type BuiltCall = {
  props: Record<string, unknown>;
  options: WebWindowOptions;
  code: string;
  error: string | null;
};

const toCodeValue = (value: unknown) => JSON.stringify(value);

/**
 * Turns the form into `openByKey` arguments and the equivalent source code.
 * `t` translates the error and the texts in the generated code; rebuild when the language changes.
 */
export const buildCall = (form: OpenWindowForm, t: TFunction<"generator">): BuiltCall => {
  let props: Record<string, unknown> = {};
  let error: string | null = null;
  try {
    const parsed: unknown = form.propsJson.trim() ? JSON.parse(form.propsJson) : {};
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) props = parsed as Record<string, unknown>;
    else error = t("openWindow.propsNotObject");
  } catch {
    error = t("invalidPropsJson");
  }

  const options: Record<string, unknown> = {};
  const codeLines: string[] = [];
  const set = (name: string, value: unknown, code = toCodeValue(value)) => {
    options[name] = value;
    codeLines.push(`${name}: ${code}`);
  };

  if (form.id.trim()) {
    set("id", form.id.trim());
    if (form.ifExists !== "focus") set("ifExists", form.ifExists);
  }
  if (form.title.trim()) set("title", form.title.trim());
  if (form.placement !== "inherit") set("placement", form.placement);
  if (form.anchor !== "inherit") set("anchor", form.anchor === "none" ? null : form.anchor);
  for (const name of Object.keys(form.geometry) as GeometryOption[]) {
    const value = form.geometry[name].trim();
    if (value !== "" && Number.isFinite(Number(value))) set(name, Number(value));
  }
  if (form.view !== "inherit") set("view", form.view);
  if (form.chrome !== "inherit") set("chrome", CHROMES[form.chrome].value, CHROMES[form.chrome].code);

  const duration = Number(form.animationDuration);
  const hasDuration = form.animationDuration.trim() !== "" && Number.isFinite(duration);
  if (form.enterAnimation !== "inherit" || form.exitAnimation !== "inherit" || hasDuration) {
    set("animation", {
      ...(form.enterAnimation !== "inherit" && { enter: form.enterAnimation }),
      ...(form.exitAnimation !== "inherit" && { exit: form.exitAnimation }),
      ...(hasDuration && { duration }),
    });
  }

  if (form.opacityEnabled) set("opacity", form.opacity);
  if (form.aspectRatio !== "inherit") {
    const ratio =
      form.aspectRatio === "off" ? false : form.aspectRatio === "initial" ? true : ASPECT_RATIOS[form.aspectRatio];
    set("aspectRatio", ratio, typeof ratio === "number" ? form.aspectRatio.replace("/", " / ") : String(ratio));
  }
  if (form.className.trim()) set("className", form.className.trim());
  for (const name of BOOLEAN_OPTIONS) {
    if (form.flags[name] !== "default") set(name, form.flags[name] === "on");
  }

  // The callbacks run later, so they read `i18n.t` at call time to follow the current language.
  if (form.confirmBeforeClose) {
    set(
      "beforeClose",
      () => window.confirm(i18n.t("openWindow.closeConfirm", { ns: "generator" })),
      `() => window.confirm(${toCodeValue(t("openWindow.closeConfirm"))})`,
    );
  }
  if (form.notifyOnClose) {
    set(
      "onClose",
      (result: unknown) =>
        showToast({
          message: i18n.t("openWindow.closedResult", {
            ns: "generator",
            result: result === undefined ? i18n.t("openWindow.noResult", { ns: "generator" }) : JSON.stringify(result),
          }),
        }),
      "(result) => console.log(result)",
    );
  }

  const propsCode = Object.keys(props).length ? JSON.stringify(props, null, 2) : "{}";
  const optionsCode = codeLines.length ? `{\n  ${codeLines.join(",\n  ")}\n}` : "";
  const args = [toCodeValue(form.key), optionsCode || propsCode !== "{}" ? propsCode : null, optionsCode || null]
    .filter((arg): arg is string => arg !== null)
    .join(", ");

  return { props, options: options as WebWindowOptions, code: `webWindows.openWindow(${args});`, error };
};
