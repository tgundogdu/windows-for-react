import { useEffect, useState } from "react";

const ZONES = [
  { city: "İstanbul", timeZone: "Europe/Istanbul" },
  { city: "Londra", timeZone: "Europe/London" },
  { city: "New York", timeZone: "America/New_York" },
  { city: "Tokyo", timeZone: "Asia/Tokyo" },
  { city: "Sidney", timeZone: "Australia/Sydney" },
];

/** Re-renders every second on its own; the window frame is not affected. */
export const WorldClock = () => {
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
            <div className="text-sm font-medium">{city}</div>
            <div className="text-xs text-muted-foreground">
              {now.toLocaleDateString("tr-TR", { timeZone, weekday: "long", day: "numeric", month: "long" })}
            </div>
          </div>
          <span className="font-mono text-xl tabular-nums">
            {now.toLocaleTimeString("tr-TR", { timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        </li>
      ))}
    </ul>
  );
};
