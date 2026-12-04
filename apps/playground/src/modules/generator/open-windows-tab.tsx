import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { WebWindowUpdate } from "react-web-windows";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { showToast } from "@/app/toast";
import { webWindows } from "@/app/web-windows";
import { cn } from "@/lib/utils";
import { ANCHORS, CHROMES, type ChromeChoice } from "./build-options";
import { Field, Section, SelectField, TextField, type TriState, TriStateField } from "./fields";

type PatchForm = {
  title: string;
  x: string;
  y: string;
  width: string;
  height: string;
  anchor: "keep" | "none" | (typeof ANCHORS)[number];
  opacity: string;
  chrome: ChromeChoice;
  closable: TriState;
  showInDock: TriState;
};

const EMPTY_PATCH: PatchForm = {
  title: "",
  x: "",
  y: "",
  width: "",
  height: "",
  anchor: "keep",
  opacity: "",
  chrome: "inherit",
  closable: "default",
  showInDock: "default",
};

const toNumber = (value: string) => (value.trim() !== "" && Number.isFinite(Number(value)) ? Number(value) : undefined);

/** Builds an `updateWindow` patch from the filled fields only. */
const buildPatch = (form: PatchForm): WebWindowUpdate => {
  const patch: WebWindowUpdate = {};
  if (form.title.trim()) patch.title = form.title.trim();
  for (const name of ["x", "y", "width", "height"] as const) {
    const value = toNumber(form[name]);
    if (value !== undefined) patch[name] = value;
  }
  if (form.anchor !== "keep") patch.anchor = form.anchor === "none" ? null : form.anchor;
  const opacity = toNumber(form.opacity);
  if (opacity !== undefined) patch.opacity = opacity;
  if (form.chrome !== "inherit") patch.chrome = CHROMES[form.chrome].value;
  if (form.closable !== "default") patch.closable = form.closable === "on";
  if (form.showInDock !== "default") patch.showInDock = form.showInDock === "on";
  return patch;
};

/** Every manager method that acts on an open window. */
export const OpenWindowsTab = () => {
  const { t } = useTranslation("generator");
  const windows = webWindows.useWindows();
  const activeId = webWindows.useActiveWindowId();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [patch, setPatch] = useState<PatchForm>(EMPTY_PATCH);
  const [propsJson, setPropsJson] = useState("{}");
  const selected = windows.find((window) => window.id === selectedId) ?? null;

  const select = (id: string) => {
    setSelectedId(id);
    setPatch(EMPTY_PATCH);
    setPropsJson(JSON.stringify(webWindows.getWindow(id)?.props ?? {}, null, 2));
  };

  const applyProps = () => {
    if (!selected) return;
    try {
      webWindows.setWindowProps(selected.id, JSON.parse(propsJson) as Record<string, unknown>);
    } catch {
      showToast({ tone: "error", message: t("invalidPropsJson") });
    }
  };

  return (
    <div className="grid gap-4">
      <Section title={t("openWindows.title", { count: windows.length })}>
        {!windows.length && <p className="text-sm text-muted-foreground">{t("openWindows.empty")}</p>}
        <ul className="max-h-48 divide-y overflow-auto rounded-md border">
          {[...windows].reverse().map((window) => (
            <li key={window.id}>
              <button
                type="button"
                onClick={() => select(window.id)}
                className={cn(
                  "flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-accent",
                  window.id === selectedId && "bg-accent",
                )}
              >
                <span className="min-w-0 flex-1 truncate">{window.config.title}</span>
                <span className="font-mono text-xs text-muted-foreground">{window.id}</span>
                {window.config.layer !== "normal" && <Badge variant="outline">{window.config.layer}</Badge>}
                <Badge variant={window.id === activeId ? "default" : "secondary"}>
                  {window.id === activeId ? t("openWindows.active") : window.view}
                </Badge>
              </button>
            </li>
          ))}
        </ul>
      </Section>

      {selected && (
        <>
          <Section title={t("openWindows.commands")}>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => webWindows.focusWindow(selected.id)}>focusWindow</Button>
              <Button size="sm" variant="outline" onClick={() => webWindows.minimizeWindow(selected.id)}>minimizeWindow</Button>
              <Button size="sm" variant="outline" onClick={() => webWindows.maximizeWindow(selected.id)}>maximizeWindow</Button>
              <Button size="sm" variant="outline" onClick={() => webWindows.restoreWindow(selected.id)}>restoreWindow</Button>
              <Button size="sm" variant="outline" onClick={() => webWindows.toggleMaximize(selected.id)}>toggleMaximize</Button>
              <Button size="sm" variant="outline" onClick={() => void webWindows.closeWindow(selected.id)}>closeWindow</Button>
              <Button size="sm" variant="destructive" onClick={() => void webWindows.closeWindow(selected.id, undefined, { force: true })}>
                closeWindow (force)
              </Button>
            </div>
            <p className="font-mono text-xs text-muted-foreground">
              rect: {selected.rect.x}, {selected.rect.y} · {selected.rect.width}×{selected.rect.height} · anchor:{" "}
              {selected.config.anchor ?? t("openWindows.noAnchor")} · closable: {String(selected.config.closable)}
            </p>
          </Section>

          <Section title="updateWindow">
            <div className="grid grid-cols-4 gap-3">
              <TextField label="title" value={patch.title} onChange={(title) => setPatch({ ...patch, title })} />
              {(["x", "y", "width", "height"] as const).map((name) => (
                <TextField
                  key={name}
                  label={name}
                  type="number"
                  value={patch[name]}
                  placeholder={String(selected.rect[name])}
                  onChange={(value) => setPatch({ ...patch, [name]: value })}
                />
              ))}
              <TextField label="opacity" type="number" value={patch.opacity} placeholder="0.1 – 1" onChange={(opacity) => setPatch({ ...patch, opacity })} />
              <SelectField
                label="anchor"
                value={patch.anchor}
                options={[{ value: "keep", label: t("openWindows.keep") }, { value: "none", label: t("openWindows.removeAnchor") }, ...ANCHORS.map((value) => ({ value, label: value }))]}
                onChange={(anchor) => setPatch({ ...patch, anchor })}
              />
              <SelectField
                label="chrome"
                value={patch.chrome}
                options={[
                  { value: "inherit", label: t("openWindows.keep") },
                  { value: "default", label: "default" },
                  { value: "none", label: "none" },
                  { value: "mac", label: "MacChrome" },
                  { value: "compact", label: "CompactChrome" },
                ]}
                onChange={(chrome) => setPatch({ ...patch, chrome })}
              />
              <TriStateField label="closable" value={patch.closable} onChange={(closable) => setPatch({ ...patch, closable })} />
              <TriStateField label="showInDock" value={patch.showInDock} onChange={(showInDock) => setPatch({ ...patch, showInDock })} />
            </div>
            <Button size="sm" className="justify-self-start" onClick={() => webWindows.updateWindow(selected.id, buildPatch(patch))}>
              {t("openWindows.apply")}
            </Button>
          </Section>

          <Section title="setWindowProps">
            <Field label="props (JSON)">
              <Textarea className="min-h-20 font-mono text-xs" value={propsJson} onChange={(event) => setPropsJson(event.target.value)} />
            </Field>
            <Button size="sm" className="justify-self-start" onClick={applyProps}>
              {t("openWindows.updateProps")}
            </Button>
          </Section>
        </>
      )}
    </div>
  );
};
