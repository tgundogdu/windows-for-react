import type { OrderStatus } from "@/data";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<OrderStatus, string> = {
  Hazırlanıyor: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  Kargoda: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  "Teslim edildi": "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  İptal: "bg-red-500/15 text-red-600 dark:text-red-400",
};

export const StatusBadge = ({ status }: { status: OrderStatus }) => (
  <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", STATUS_STYLES[status])}>{status}</span>
);
