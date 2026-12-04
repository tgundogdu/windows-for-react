import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type SignupResult = { name: string; email: string; plan: string };

/** Returns the form data to the opener: `await handle.result`. */
export const SignupForm = () => {
  const { close } = useWebWindow<SignupResult>();
  const [form, setForm] = useState<SignupResult>({ name: "", email: "", plan: "basic" });
  const [error, setError] = useState("");
  const { t } = useTranslation("modules");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.includes("@")) {
      setError(t("signupForm.invalid"));
      return;
    }
    void close(form);
  };

  return (
    <form onSubmit={submit} className="flex h-full flex-col gap-4 p-5">
      <div className="grid gap-1.5">
        <Label htmlFor="signup-name">{t("signupForm.name")}</Label>
        <Input id="signup-name" autoFocus value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="signup-email">{t("signupForm.email")}</Label>
        <Input
          id="signup-email"
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="signup-plan">{t("signupForm.plan")}</Label>
        <select
          id="signup-plan"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={form.plan}
          onChange={(event) => setForm({ ...form, plan: event.target.value })}
        >
          <option value="basic">{t("signupForm.plans.basic")}</option>
          <option value="pro">{t("signupForm.plans.pro")}</option>
          <option value="team">{t("signupForm.plans.team")}</option>
        </select>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="mt-auto flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => close()}>
          {t("signupForm.cancel")}
        </Button>
        <Button type="submit">{t("signupForm.submit")}</Button>
      </div>
    </form>
  );
};
