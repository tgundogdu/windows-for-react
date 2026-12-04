import { CopyIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import type { TFunction } from "i18next";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { showToast } from "@/app/toast";
import { webWindows } from "@/app/web-windows";
import {
  ANCHORS,
  ANIMATION_PRESETS,
  ASPECT_RATIOS,
  BOOLEAN_OPTIONS,
  buildCall,
  createInitialForm,
  GEOMETRY_OPTIONS,
  type OpenWindowForm,
} from "./build-options";
import { Field, Section, SelectField, SwitchField, TextField, TriStateField, type Option } from "./fields";

type RegistryKey = Parameters<typeof webWindows.openByKey>[0];

/** Sample props per module, filled in (in the current language) when the module changes. */
const getPropsExamples = (t: TFunction<"generator">): Record<string, unknown> => ({
  welcome: { message: t("propsExamples.welcomeMessage") },
  notes: { initialText: t("propsExamples.notesText") },
  counter: { initialValue: 5 },
  "customer-preview": { customerId: "42" },
  "confirm-dialog": {
    message: t("propsExamples.confirmMessage"),
    confirmText: t("propsExamples.confirmText"),
    cancelText: t("propsExamples.cancelText"),
  },
  "color-picker": { initialColor: "#22c55e" },
  "anchored-notice": { anchor: "bottom-right" },
  toast: { message: t("propsExamples.toastMessage"), tone: "success", duration: 4000, corner: "bottom-right" },
  "sticky-note": { text: t("propsExamples.stickyNoteText") },
});

const examplePropsJson = (key: string, t: TFunction<"generator">) =>
  JSON.stringify(getPropsExamples(t)[key] ?? {}, null, 2);

const OpacitySlider = ({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) => (
  <Field label={`${label}: ${Math.round(value * 100)}%`}>
    <Slider min={0.1} max={1} step={0.05} value={[value]} onValueChange={([next]) => onChange(next)} />
  </Field>
);

export const OpenWindowTab = () => {
  const { t } = useTranslation("generator");
  const [form, setForm] = useState<OpenWindowForm>(() => createInitialForm("welcome", examplePropsJson("welcome", t)));
  // Translated registry titles; reading them from the manager state re-renders on language change.
  const entryTexts = webWindows.useManagerState((state) => state.entryTexts);
  const moduleOptions = useMemo<Option<string>[]>(
    () =>
      Object.entries(webWindows.registry).map(([key, entry]) => ({
        value: key,
        label: t("openWindow.moduleOption", { title: entryTexts[key]?.title ?? entry.title, key }),
      })),
    [entryTexts, t],
  );
  const call = useMemo(() => buildCall(form, t), [form, t]);
  const update = (patch: Partial<OpenWindowForm>) => setForm((current) => ({ ...current, ...patch }));

  const open = () => {
    if (call.error) return;
    // Dynamic key from a select: the untyped `openByKey` is meant for this.
    webWindows.openByKey(form.key as RegistryKey, call.props, call.options);
  };

  return (
    <div className="grid gap-4">
      <Section title={t("openWindow.sections.module")}>
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label={t("openWindow.module")}
            value={form.key}
            options={moduleOptions}
            onChange={(key) => update({ key, propsJson: examplePropsJson(key, t) })}
          />
          <TextField label="id" value={form.id} placeholder={t("openWindow.idPlaceholder")} onChange={(id) => update({ id })} hint={t("openWindow.idHint")} />
          <TextField label="title" value={form.title} placeholder={t("openWindow.titlePlaceholder")} onChange={(title) => update({ title })} />
          <SelectField
            label="ifExists"
            value={form.ifExists}
            options={[
              { value: "focus", label: t("openWindow.ifExistsFocus") },
              { value: "update", label: t("openWindow.ifExistsUpdate") },
            ]}
            onChange={(ifExists) => update({ ifExists })}
          />
        </div>
        <Field label="props (JSON)">
          <Textarea
            className="min-h-20 font-mono text-xs"
            value={form.propsJson}
            onChange={(event) => update({ propsJson: event.target.value })}
          />
        </Field>
        {call.error && <p className="text-xs text-destructive">{call.error}</p>}
      </Section>

      <Section title={t("openWindow.sections.position")}>
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="placement"
            value={form.placement}
            options={[{ value: "inherit", label: t("openWindow.default") }, ...(["center", "cascade", "smart"] as const).map((value) => ({ value, label: value }))]}
            onChange={(placement) => update({ placement })}
          />
          <SelectField
            label="anchor"
            value={form.anchor}
            options={[
              { value: "inherit", label: t("openWindow.default") },
              { value: "none", label: t("openWindow.anchorNone") },
              ...ANCHORS.map((value) => ({ value, label: value })),
            ]}
            onChange={(anchor) => update({ anchor })}
          />
        </div>
        <div className="grid grid-cols-4 gap-3">
          {GEOMETRY_OPTIONS.map((name) => (
            <TextField
              key={name}
              label={name}
              type="number"
              value={form.geometry[name]}
              onChange={(value) => update({ geometry: { ...form.geometry, [name]: value } })}
            />
          ))}
        </div>
      </Section>

      <Section title={t("openWindow.sections.appearance")}>
        <div className="grid grid-cols-3 gap-3">
          <SelectField
            label="view"
            value={form.view}
            options={[{ value: "inherit", label: t("openWindow.default") }, ...(["normal", "maximized"] as const).map((value) => ({ value, label: value }))]}
            onChange={(view) => update({ view })}
          />
          <SelectField
            label="chrome"
            value={form.chrome}
            options={[
              { value: "inherit", label: t("openWindow.default") },
              { value: "default", label: "default" },
              { value: "none", label: "none" },
              { value: "mac", label: t("openWindow.chromeComponent", { name: "MacChrome" }) },
              { value: "compact", label: t("openWindow.chromeComponent", { name: "CompactChrome" }) },
            ]}
            onChange={(chrome) => update({ chrome })}
          />
          <SelectField
            label="aspectRatio"
            value={form.aspectRatio}
            options={[
              { value: "inherit", label: t("openWindow.default") },
              { value: "off", label: t("openWindow.aspectRatioOff") },
              { value: "initial", label: t("openWindow.aspectRatioInitial") },
              ...(Object.keys(ASPECT_RATIOS) as (keyof typeof ASPECT_RATIOS)[]).map((value) => ({ value, label: value })),
            ]}
            onChange={(aspectRatio) => update({ aspectRatio })}
          />
          <SelectField
            label="animation.enter"
            value={form.enterAnimation}
            options={[{ value: "inherit", label: t("openWindow.default") }, ...ANIMATION_PRESETS.map((value) => ({ value, label: value }))]}
            onChange={(enterAnimation) => update({ enterAnimation })}
          />
          <SelectField
            label="animation.exit"
            value={form.exitAnimation}
            options={[{ value: "inherit", label: t("openWindow.default") }, ...ANIMATION_PRESETS.map((value) => ({ value, label: value }))]}
            onChange={(exitAnimation) => update({ exitAnimation })}
          />
          <TextField
            label="animation.duration (ms)"
            type="number"
            value={form.animationDuration}
            onChange={(animationDuration) => update({ animationDuration })}
          />
        </div>
        <SwitchField label={t("openWindow.opacity")} checked={form.opacityEnabled} onChange={(opacityEnabled) => update({ opacityEnabled })} />
        {form.opacityEnabled && (
          <div className="grid grid-cols-3 gap-4">
            {(["active", "inactive", "dragging"] as const).map((state) => (
              <OpacitySlider
                key={state}
                label={state}
                value={form.opacity[state]}
                onChange={(value) => update({ opacity: { ...form.opacity, [state]: value } })}
              />
            ))}
          </div>
        )}
        <TextField label="className" value={form.className} placeholder={t("openWindow.classNamePlaceholder")} onChange={(className) => update({ className })} />
      </Section>

      <Section title={t("openWindow.sections.behavior")}>
        <div className="grid grid-cols-3 gap-3">
          {BOOLEAN_OPTIONS.map((name) => (
            <TriStateField
              key={name}
              label={name}
              hint={t(`openWindow.booleanHints.${name}`)}
              value={form.flags[name]}
              onChange={(value) => update({ flags: { ...form.flags, [name]: value } })}
            />
          ))}
        </div>
        <SwitchField
          label={t("openWindow.confirmBeforeClose")}
          checked={form.confirmBeforeClose}
          onChange={(confirmBeforeClose) => update({ confirmBeforeClose })}
        />
        <SwitchField
          label={t("openWindow.notifyOnClose")}
          checked={form.notifyOnClose}
          onChange={(notifyOnClose) => update({ notifyOnClose })}
        />
      </Section>

      <Section title={t("openWindow.sections.code")}>
        <pre className="max-h-56 overflow-auto rounded-md bg-muted p-3 font-mono text-xs">{call.code}</pre>
      </Section>

      <div className="sticky bottom-0 flex gap-2 border-t bg-card py-3">
        <Button onClick={open} disabled={Boolean(call.error)}>
          <PlayIcon />
          {t("openWindow.open")}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            void navigator.clipboard.writeText(call.code);
            showToast({ tone: "success", message: t("openWindow.codeCopied") });
          }}
        >
          <CopyIcon />
          {t("openWindow.copyCode")}
        </Button>
        <Button variant="ghost" className="ml-auto" onClick={() => setForm(createInitialForm(form.key, examplePropsJson(form.key, t)))}>
          <RotateCcwIcon />
          {t("openWindow.reset")}
        </Button>
      </div>
    </div>
  );
};
