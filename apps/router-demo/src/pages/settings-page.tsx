import { MoonIcon, SunIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { webWindows } from "@/web-windows";
import { PageHeader } from "./page-header";

export const SettingsPage = () => {
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));
  const openCount = webWindows.useWindows().length;

  const toggleTheme = () => {
    document.documentElement.classList.toggle("dark", !isDark);
    setIsDark(!isDark);
  };

  return (
    <>
      <PageHeader title="Ayarlar" description="Sayfadan da manager'a erişilir: aynı store, aynı pencereler." />
      <div className="grid max-w-xl gap-4">
        <section className="flex items-center justify-between rounded-lg border bg-card p-4">
          <div>
            <p className="text-sm font-medium">Tema</p>
            <p className="text-xs text-muted-foreground">Pencereler de temayı takip eder.</p>
          </div>
          <Button variant="outline" size="sm" onClick={toggleTheme}>
            {isDark ? <SunIcon /> : <MoonIcon />} {isDark ? "Açık tema" : "Koyu tema"}
          </Button>
        </section>
        <section className="flex items-center justify-between rounded-lg border bg-card p-4">
          <div>
            <p className="text-sm font-medium">Açık pencereler: {openCount}</p>
            <p className="text-xs text-muted-foreground">webWindows.useWindows() ile sayfada canlı okunur.</p>
          </div>
          <Button variant="outline" size="sm" disabled={!openCount} onClick={() => void webWindows.closeAll()}>
            <XIcon /> Tümünü kapat
          </Button>
        </section>
      </div>
    </>
  );
};
