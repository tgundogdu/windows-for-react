import {
  ActivityIcon,
  CreditCardIcon,
  type LucideIcon,
  ShoppingCartIcon,
  UsersIcon,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { getIntlLocale } from "@/i18n";

/*
 * Window-level responsiveness without any help from the package:
 * the root element is a Tailwind `@container`, and children use container variants
 * (`@md:`, `@3xl:` …) instead of viewport variants (`md:`, `lg:` …).
 * So the layout follows the window's width, not the browser's.
 *
 * Container sizes: @sm 24rem · @md 28rem · @lg 32rem · @xl 36rem · @2xl 42rem · @3xl 48rem · @5xl 64rem
 */

type StatKey = "revenue" | "orders" | "customers" | "conversion";
type Stat = { id: StatKey; label: string; value: string; change: string; isNegative: boolean; icon: LucideIcon };
type ActivityKey = "createdOrder" | "paidInvoice" | "addedCustomer" | "openedReturn";
type FieldKey = "firstName" | "lastName" | "email" | "phone";

/** Sample figures; labels and number formats are applied per language at render. */
const STATS: { key: StatKey; value: number; change: number; format: Intl.NumberFormatOptions; icon: LucideIcon }[] = [
  {
    key: "revenue",
    value: 248120,
    change: 0.12,
    format: { style: "currency", currency: "TRY", maximumFractionDigits: 0 },
    icon: CreditCardIcon,
  },
  { key: "orders", value: 1284, change: 0.04, format: {}, icon: ShoppingCartIcon },
  { key: "customers", value: 312, change: 0.09, format: {}, icon: UsersIcon },
  { key: "conversion", value: 0.036, change: -0.004, format: { style: "percent", maximumFractionDigits: 1 }, icon: ActivityIcon },
];

const ACTIVITIES: { who: string; what: ActivityKey; amount: number; unit: "minute" | "hour" }[] = [
  { who: "Ayşe K.", what: "createdOrder", amount: 2, unit: "minute" },
  { who: "Mert D.", what: "paidInvoice", amount: 14, unit: "minute" },
  { who: "Selin A.", what: "addedCustomer", amount: 1, unit: "hour" },
  { who: "Can Y.", what: "openedReturn", amount: 3, unit: "hour" },
];

const FIELDS: FieldKey[] = ["firstName", "lastName", "email", "phone"];

const BREAKPOINTS = [
  { name: "base", className: "inline @md:hidden" },
  { name: "@md (≥ 28rem)", className: "hidden @md:inline @3xl:hidden" },
  { name: "@3xl (≥ 48rem)", className: "hidden @3xl:inline @5xl:hidden" },
  { name: "@5xl (≥ 64rem)", className: "hidden @5xl:inline" },
];

/** Shows the active container breakpoint with CSS only (no JS measuring). */
const BreakpointBadge = () => {
  const { t } = useTranslation("modules");
  return (
    <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 font-mono text-xs text-primary">
      {BREAKPOINTS.map(({ name, className }) => (
        <span key={name} className={className}>
          {name === "base" ? t("responsiveDemo.baseBreakpoint") : name}
        </span>
      ))}
    </span>
  );
};

const StatCard = ({ label, value, change, isNegative, icon: Icon }: Stat) => (
  <div className="flex items-center gap-3 rounded-lg border bg-card p-3">
    <div className="rounded-md bg-muted p-2">
      <Icon className="size-4 text-muted-foreground" />
    </div>
    <div className="min-w-0">
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <p className="font-semibold">
        {value}{" "}
        <span
          className={
            isNegative
              ? "text-xs font-normal text-red-500"
              : "text-xs font-normal text-emerald-500"
          }
        >
          {change}
        </span>
      </p>
    </div>
  </div>
);

export const ResponsiveDemo = () => {
  const { t, i18n } = useTranslation("modules");
  const locale = getIntlLocale(i18n.language);
  const formatChange = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
  const stats: Stat[] = STATS.map(({ key, value, change, format, icon }) => ({
    id: key,
    label: t(`responsiveDemo.stats.${key}`),
    value: new Intl.NumberFormat(locale, format).format(value),
    change: formatChange.format(change),
    isNegative: change < 0,
    icon,
  }));
  const formatElapsed = (amount: number, unit: "minute" | "hour") =>
    new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "short" }).format(amount);

  return (
    // `@container` makes this element the measuring box for every `@…:` variant below.
    <div className="@container h-full overflow-auto bg-background">
      <div className="flex flex-col gap-4 p-4">
        <header className="flex flex-col gap-2 @md:flex-row @md:items-center @md:justify-between">
          <div>
            <h2 className="font-semibold">{t("responsiveDemo.title")}</h2>
            <p className="text-xs text-muted-foreground">{t("responsiveDemo.description")}</p>
          </div>
          <BreakpointBadge />
        </header>

        {/* 1 → 2 → 4 columns */}
        <section className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard key={stat.id} {...stat} />
          ))}
        </section>

        {/* Stacked under @3xl; main content + side panel from @3xl */}
        <section className="grid grid-cols-12 gap-3">
          <div className="col-span-12 rounded-lg border bg-card p-3 @3xl:col-span-8">
            <p className="mb-3 text-sm font-medium">{t("responsiveDemo.weeklySales")}</p>
            <div className="flex h-32 items-end gap-1.5">
              {[40, 65, 52, 80, 72, 95, 60].map((height, index) => (
                <div key={index} className="flex-1 rounded-t bg-primary/70" style={{ height: `${height}%` }} />
              ))}
            </div>
          </div>

          <div className="col-span-12 rounded-lg border bg-card p-3 @3xl:col-span-4">
            <p className="mb-2 text-sm font-medium">{t("responsiveDemo.recentActivity")}</p>
            <ul className="flex flex-col gap-2 text-sm">
              {ACTIVITIES.map(({ who, what, amount, unit }) => (
                <li key={who} className="flex items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate">
                    <span className="font-medium">{who}</span>{" "}
                    {/* Long description only when there is room */}
                    <span className="hidden text-muted-foreground @lg:inline">{t(`responsiveDemo.activities.${what}`)}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatElapsed(amount, unit)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Form: one column, two from @xl, label beside input from @5xl */}
        <section className="rounded-lg border bg-card p-3">
          <p className="mb-3 text-sm font-medium">{t("responsiveDemo.quickSignup")}</p>
          <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2">
            {FIELDS.map((field) => (
              <label key={field} className="flex flex-col gap-1 text-xs @5xl:flex-row @5xl:items-center @5xl:gap-3">
                <span className="text-muted-foreground @5xl:w-16 @5xl:shrink-0">{t(`responsiveDemo.fields.${field}`)}</span>
                <input className="h-8 w-full rounded-md border bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring" />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-lg border border-dashed p-3 font-mono text-xs text-muted-foreground">
          <p className="mb-1 font-sans font-medium text-foreground">{t("responsiveDemo.howTitle")}</p>
          <p>{'<div className="@container">'}</p>
          <p className="pl-4">{'<div className="grid grid-cols-1 @md:grid-cols-2 @3xl:grid-cols-4">'}</p>
          <p className="mt-2 font-sans">
            {t("responsiveDemo.equivalents")} md (48rem) = @3xl · lg (64rem) = @5xl · xl (80rem) = @7xl
          </p>
        </section>
      </div>
    </div>
  );
};
