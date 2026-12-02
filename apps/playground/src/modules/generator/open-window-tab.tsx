import { CopyIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { useMemo, useState } from "react";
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

/** Sample props per module, filled in when the module changes. */
const PROPS_EXAMPLES: Record<string, unknown> = {
  welcome: { message: "Generator ile açıldı" },
  notes: { initialText: "Merhaba dünya" },
  counter: { initialValue: 5 },
  "customer-preview": { customerId: "42" },
  "confirm-dialog": { message: "Devam edilsin mi?", confirmText: "Evet", cancelText: "Hayır" },
  "color-picker": { initialColor: "#22c55e" },
  "anchored-notice": { anchor: "bottom-right" },
  toast: { message: "Generator'dan merhaba", tone: "success", duration: 4000, corner: "bottom-right" },
  "sticky-note": { text: "Generator'dan not" },
};

const examplePropsJson = (key: string) => JSON.stringify(PROPS_EXAMPLES[key] ?? {}, null, 2);

// Built lazily: this file is part of the registry, so `webWindows` isn't initialized at import time.
const getModuleOptions = (): Option<string>[] =>
  Object.entries(webWindows.registry).map(([key, entry]) => ({ value: key, label: `${entry.title} (${key})` }));

const BOOLEAN_LABELS: Record<(typeof BOOLEAN_OPTIONS)[number], { label: string; hint: string }> = {
  modal: { label: "modal", hint: "Backdrop ile alttaki pencereleri engeller" },
  alwaysOnTop: { label: "alwaysOnTop", hint: "Normal pencerelerin üstünde kalır" },
  draggable: { label: "draggable", hint: "Varsayılan: anchor yoksa açık" },
  resizable: { label: "resizable", hint: "Kenarlardan boyutlandırma" },
  closable: { label: "closable", hint: "Kapalıysa yalnızca koddan kapanır" },
  minimizable: { label: "minimizable", hint: "Varsayılan: modal değilse ve dock'ta görünüyorsa açık" },
  maximizable: { label: "maximizable", hint: "Büyüt butonu ve çift tık" },
  favoritable: { label: "favoritable", hint: "Başlıkta favori (yıldız) butonu; playground'da varsayılan açık" },
  showInDock: { label: "showInDock", hint: "Kapalıysa dock'ta hiç görünmez" },
  closeOnEscape: { label: "closeOnEscape", hint: "Varsayılan: modal ise açık" },
  closeOnBackdropClick: { label: "closeOnBackdropClick", hint: "Modal backdrop'a tıklayınca kapanır" },
};

const OpacitySlider = ({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) => (
  <Field label={`${label}: ${Math.round(value * 100)}%`}>
    <Slider min={0.1} max={1} step={0.05} value={[value]} onValueChange={([next]) => onChange(next)} />
  </Field>
);

export const OpenWindowTab = () => {
  const [form, setForm] = useState<OpenWindowForm>(() => createInitialForm("welcome", examplePropsJson("welcome")));
  const moduleOptions = useMemo(() => getModuleOptions(), []);
  const call = useMemo(() => buildCall(form), [form]);
  const update = (patch: Partial<OpenWindowForm>) => setForm((current) => ({ ...current, ...patch }));

  const open = () => {
    if (call.error) return;
    // Dynamic key from a select: the untyped `openByKey` is meant for this.
    webWindows.openByKey(form.key as RegistryKey, call.props, call.options);
  };

  return (
    <div className="grid gap-4">
      <Section title="Modül">
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="Modül"
            value={form.key}
            options={moduleOptions}
            onChange={(key) => update({ key, propsJson: examplePropsJson(key) })}
          />
          <TextField label="id" value={form.id} placeholder="boş: otomatik" onChange={(id) => update({ id })} hint="Aynı id ile ikinci açılış mevcut pencereyi kullanır" />
          <TextField label="title" value={form.title} placeholder="boş: registry başlığı" onChange={(title) => update({ title })} />
          <SelectField
            label="ifExists"
            value={form.ifExists}
            options={[
              { value: "focus", label: "focus (öne al)" },
              { value: "update", label: "update (props'u güncelle)" },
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

      <Section title="Konum ve boyut">
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="placement"
            value={form.placement}
            options={[{ value: "inherit", label: "Varsayılan" }, ...(["center", "cascade", "smart"] as const).map((value) => ({ value, label: value }))]}
            onChange={(placement) => update({ placement })}
          />
          <SelectField
            label="anchor"
            value={form.anchor}
            options={[
              { value: "inherit", label: "Varsayılan" },
              { value: "none", label: "Yok (null)" },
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

      <Section title="Görünüm">
        <div className="grid grid-cols-3 gap-3">
          <SelectField
            label="view"
            value={form.view}
            options={[{ value: "inherit", label: "Varsayılan" }, ...(["normal", "maximized"] as const).map((value) => ({ value, label: value }))]}
            onChange={(view) => update({ view })}
          />
          <SelectField
            label="chrome"
            value={form.chrome}
            options={[
              { value: "inherit", label: "Varsayılan" },
              { value: "default", label: "default" },
              { value: "none", label: "none" },
              { value: "mac", label: "MacChrome (bileşen)" },
              { value: "compact", label: "CompactChrome (bileşen)" },
            ]}
            onChange={(chrome) => update({ chrome })}
          />
          <SelectField
            label="aspectRatio"
            value={form.aspectRatio}
            options={[
              { value: "inherit", label: "Varsayılan" },
              { value: "off", label: "Kapalı (false)" },
              { value: "initial", label: "Başlangıç oranı (true)" },
              ...(Object.keys(ASPECT_RATIOS) as (keyof typeof ASPECT_RATIOS)[]).map((value) => ({ value, label: value })),
            ]}
            onChange={(aspectRatio) => update({ aspectRatio })}
          />
          <SelectField
            label="animation.enter"
            value={form.enterAnimation}
            options={[{ value: "inherit", label: "Varsayılan" }, ...ANIMATION_PRESETS.map((value) => ({ value, label: value }))]}
            onChange={(enterAnimation) => update({ enterAnimation })}
          />
          <SelectField
            label="animation.exit"
            value={form.exitAnimation}
            options={[{ value: "inherit", label: "Varsayılan" }, ...ANIMATION_PRESETS.map((value) => ({ value, label: value }))]}
            onChange={(exitAnimation) => update({ exitAnimation })}
          />
          <TextField
            label="animation.duration (ms)"
            type="number"
            value={form.animationDuration}
            onChange={(animationDuration) => update({ animationDuration })}
          />
        </div>
        <SwitchField label="Saydamlık (opacity)" checked={form.opacityEnabled} onChange={(opacityEnabled) => update({ opacityEnabled })} />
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
        <TextField label="className" value={form.className} placeholder="ör. ring-2 ring-primary" onChange={(className) => update({ className })} />
      </Section>

      <Section title="Davranış">
        <div className="grid grid-cols-3 gap-3">
          {BOOLEAN_OPTIONS.map((name) => (
            <TriStateField
              key={name}
              label={BOOLEAN_LABELS[name].label}
              hint={BOOLEAN_LABELS[name].hint}
              value={form.flags[name]}
              onChange={(value) => update({ flags: { ...form.flags, [name]: value } })}
            />
          ))}
        </div>
        <SwitchField
          label="beforeClose: kapatmadan önce sor"
          checked={form.confirmBeforeClose}
          onChange={(confirmBeforeClose) => update({ confirmBeforeClose })}
        />
        <SwitchField
          label="onClose: kapanınca sonucu bildir"
          checked={form.notifyOnClose}
          onChange={(notifyOnClose) => update({ notifyOnClose })}
        />
      </Section>

      <Section title="Kod">
        <pre className="max-h-56 overflow-auto rounded-md bg-muted p-3 font-mono text-xs">{call.code}</pre>
      </Section>

      <div className="sticky bottom-0 flex gap-2 border-t bg-card py-3">
        <Button onClick={open} disabled={Boolean(call.error)}>
          <PlayIcon />
          Pencereyi aç
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            void navigator.clipboard.writeText(call.code);
            showToast({ tone: "success", message: "Kod kopyalandı." });
          }}
        >
          <CopyIcon />
          Kodu kopyala
        </Button>
        <Button variant="ghost" className="ml-auto" onClick={() => setForm(createInitialForm(form.key, examplePropsJson(form.key)))}>
          <RotateCcwIcon />
          Sıfırla
        </Button>
      </div>
    </div>
  );
};
