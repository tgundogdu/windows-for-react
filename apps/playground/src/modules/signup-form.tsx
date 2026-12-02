import { useState, type FormEvent } from "react";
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

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.email.includes("@")) {
      setError("Ad ve geçerli bir e-posta girin.");
      return;
    }
    void close(form);
  };

  return (
    <form onSubmit={submit} className="flex h-full flex-col gap-4 p-5">
      <div className="grid gap-1.5">
        <Label htmlFor="signup-name">Ad Soyad</Label>
        <Input id="signup-name" autoFocus value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="signup-email">E-posta</Label>
        <Input
          id="signup-email"
          type="email"
          value={form.email}
          onChange={(event) => setForm({ ...form, email: event.target.value })}
        />
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="signup-plan">Paket</Label>
        <select
          id="signup-plan"
          className="h-9 rounded-md border bg-background px-2 text-sm"
          value={form.plan}
          onChange={(event) => setForm({ ...form, plan: event.target.value })}
        >
          <option value="basic">Temel</option>
          <option value="pro">Pro</option>
          <option value="team">Takım</option>
        </select>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="mt-auto flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => close()}>
          Vazgeç
        </Button>
        <Button type="submit">Kaydol</Button>
      </div>
    </form>
  );
};
