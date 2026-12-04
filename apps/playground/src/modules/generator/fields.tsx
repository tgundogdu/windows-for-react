import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

export type Option<T extends string> = { value: T; label: string };

export const Section = ({ title, children, className }: { title: string; children: ReactNode; className?: string }) => (
  <fieldset className={cn("grid gap-3 rounded-lg border p-3", className)}>
    <legend className="px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</legend>
    {children}
  </fieldset>
);

export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <div className="grid gap-1.5">
    <Label className="text-xs" title={hint}>
      {label}
    </Label>
    {children}
  </div>
);

type SelectFieldProps<T extends string> = {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (value: T) => void;
  hint?: string;
};

export const SelectField = <T extends string>({ label, value, options, onChange, hint }: SelectFieldProps<T>) => (
  <Field label={label} hint={hint}>
    <Select value={value} onValueChange={(next) => onChange(next as T)}>
      <SelectTrigger size="sm" className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </Field>
);

type TextFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: "text" | "number";
  hint?: string;
};

export const TextField = ({ label, value, onChange, placeholder, type = "text", hint }: TextFieldProps) => (
  <Field label={label} hint={hint}>
    <Input
      className="h-8"
      type={type}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  </Field>
);

/** `'default'` leaves the option out so the registry / library default applies. */
export type TriState = "default" | "on" | "off";

const TRI_STATES: TriState[] = ["default", "on", "off"];

export const TriStateField = ({ label, value, onChange, hint }: { label: string; value: TriState; onChange: (value: TriState) => void; hint?: string }) => {
  const { t } = useTranslation("generator");
  const options = TRI_STATES.map((state) => ({ value: state, label: t(`triState.${state}`) }));
  return <SelectField label={label} value={value} options={options} onChange={onChange} hint={hint} />;
};

export const SwitchField = ({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (checked: boolean) => void; hint?: string }) => (
  <label className="flex items-center justify-between gap-3 text-sm" title={hint}>
    <span>{label}</span>
    <Switch checked={checked} onCheckedChange={onChange} />
  </label>
);
