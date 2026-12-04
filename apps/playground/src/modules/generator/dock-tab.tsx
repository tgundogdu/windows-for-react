import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useDockSettings } from "@/app/dock-settings";
import { Section, SelectField, SwitchField } from "./fields";

const POSITIONS = ["bottom", "top", "left", "right"] as const;
const ALIGNS = ["start", "center", "end"] as const;
const GROUPINGS = ["none", "key", "category"] as const;
const DISPLAYS = ["auto", "label", "icon"] as const;

/** Live dock configuration: the workspace re-renders the dock with these props. */
export const DockTab = () => {
  const { t } = useTranslation("generator");
  const { visible, position, align, grouping, display, showActions, update, reset } = useDockSettings();

  return (
    <div className="grid gap-4">
      <Section title={t("dock.title")}>
        <SwitchField label={t("dock.visible")} checked={visible} onChange={(next) => update({ visible: next })} />
        <div className="grid grid-cols-2 gap-3">
          <SelectField
            label="position"
            value={position}
            options={POSITIONS.map((value) => ({ value, label: t(`dock.positions.${value}`) }))}
            onChange={(next) => update({ position: next })}
          />
          <SelectField
            label="align"
            value={align}
            options={ALIGNS.map((value) => ({ value, label: t(`dock.aligns.${value}`) }))}
            onChange={(next) => update({ align: next })}
          />
          <SelectField
            label="groupBy"
            value={grouping}
            options={GROUPINGS.map((value) => ({ value, label: t(`dock.groupings.${value}`) }))}
            onChange={(next) => update({ grouping: next })}
          />
          <SelectField
            label="display"
            value={display}
            options={DISPLAYS.map((value) => ({ value, label: t(`dock.displays.${value}`) }))}
            onChange={(next) => update({ display: next })}
          />
        </div>
        <SwitchField label={t("dock.showActions")} checked={showActions} onChange={(next) => update({ showActions: next })} />
      </Section>
      <Button variant="ghost" className="justify-self-start" onClick={reset}>
        {t("dock.reset")}
      </Button>
    </div>
  );
};
