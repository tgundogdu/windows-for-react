import { Button } from "@/components/ui/button";
import { useDockSettings } from "@/app/dock-settings";
import { Section, SelectField, SwitchField } from "./fields";

/** Live dock configuration: the workspace re-renders the dock with these props. */
export const DockTab = () => {
  const { visible, position, align, grouping, display, showActions, update, reset } = useDockSettings();

  return (
    <div className="grid gap-4">
      <Section title="Dock">
        <SwitchField label="Dock görünsün" checked={visible} onChange={(next) => update({ visible: next })} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="position"
            value={position}
            options={[
              { value: "bottom", label: "Alt" },
              { value: "top", label: "Üst" },
              { value: "left", label: "Sol" },
              { value: "right", label: "Sağ" },
            ]}
            onChange={(next) => update({ position: next })}
          />
          <SelectField
            label="align"
            value={align}
            options={[
              { value: "start", label: "Başta" },
              { value: "center", label: "Ortada" },
              { value: "end", label: "Sonda" },
            ]}
            onChange={(next) => update({ align: next })}
          />
          <SelectField
            label="groupBy"
            value={grouping}
            options={[
              { value: "none", label: "Gruplama yok" },
              { value: "key", label: "Modüle göre" },
              { value: "category", label: "Kategoriye göre (fonksiyon)" },
            ]}
            onChange={(next) => update({ grouping: next })}
          />
          <SelectField
            label="display"
            value={display}
            options={[
              { value: "auto", label: "Otomatik (yana göre)" },
              { value: "label", label: "Etiket" },
              { value: "icon", label: "İkon" },
            ]}
            onChange={(next) => update({ display: next })}
          />
        </div>
        <SwitchField label="Eylem menüsü (actions)" checked={showActions} onChange={(next) => update({ showActions: next })} />
      </Section>
      <Button variant="ghost" className="justify-self-start" onClick={reset}>
        Varsayılana dön (alt, ortalı)
      </Button>
    </div>
  );
};
