import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getIntlLocale } from "@/i18n";

const ZONES = [
  { city: "istanbul", timeZone: "Europe/Istanbul" },
  { city: "london", timeZone: "Europe/London" },
  { city: "newYork", timeZone: "America/New_York" },
  { city: "tokyo", timeZone: "Asia/Tokyo" },
  { city: "sydney", timeZone: "Australia/Sydney" },
] as const;

/** Re-renders every second on its own; the window frame is not affected. */
export const WorldClock = () => {
  const { t, i18n } = useTranslation("modules");
  const locale = getIntlLocale(i18n.language);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <ul className="divide-y">
      {ZONES.map(({ city, timeZone }) => (
        <li key={timeZone} className="flex items-center justify-between px-4 py-3">
          <div>
            <div className="text-sm font-medium">{t(`worldClock.cities.${city}`)}</div>
            <div className="text-xs text-muted-foreground">
              {now.toLocaleDateString(locale, { timeZone, weekday: "long", day: "numeric", month: "long" })}
            </div>
          </div>
          <span className="font-mono text-xl tabular-nums">
            {now.toLocaleTimeString(locale, { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        </li>
      ))}
    </ul>
  );
};
