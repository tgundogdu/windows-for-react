import { useTranslation } from "react-i18next";
import { getIntlLocale } from "@/i18n";

const SALES = [42, 55, 48, 61, 72, 68, 80, 77, 64, 70, 88, 95];

/** Short month names in the given locale (January … December). */
const getMonthNames = (locale: string) => {
  const formatMonth = new Intl.DateTimeFormat(locale, { month: "short" });
  return SALES.map((_, month) => formatMonth.format(new Date(2000, month, 1)));
};

/** Plain SVG with a viewBox: scales with the window without measuring anything. */
export const SalesChart = () => {
  const { t, i18n } = useTranslation("modules");
  const locale = getIntlLocale(i18n.language);
  const months = getMonthNames(locale);
  const max = Math.max(...SALES);
  const total = SALES.reduce((sum, value) => sum + value, 0);

  return (
    <div className="flex h-full flex-col p-4">
      <div className="mb-2 flex items-baseline justify-between">
        <span className="text-sm font-medium">{t("salesChart.title")}</span>
        <span className="text-xs text-muted-foreground">
          {t("salesChart.total", { total: total.toLocaleString(locale) })}
        </span>
      </div>
      <svg viewBox="0 0 360 200" preserveAspectRatio="none" className="min-h-0 w-full flex-1">
        {SALES.map((value, index) => {
          const height = (value / max) * 170;
          return (
            <g key={index}>
              <rect x={index * 30 + 5} y={180 - height} width={20} height={height} rx={3} className="fill-primary/80" />
              <text x={index * 30 + 15} y={196} textAnchor="middle" className="fill-muted-foreground text-[9px]">
                {months[index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
