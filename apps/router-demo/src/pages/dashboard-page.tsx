import { CompassIcon, MousePointerClickIcon, NotebookPenIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { useCustomers } from "@/customers-store";
import { findCustomer, formatPrice, ORDERS } from "@/data";
import { openNotes, openOrder, openRouteInspector } from "@/web-windows";
import { PageHeader } from "./page-header";

const revenue = ORDERS.filter((order) => order.status !== "İptal").reduce((sum, order) => sum + order.total, 0);

export const DashboardPage = () => {
  const [clickCount, setClickCount] = useState(0);
  const customerCount = useCustomers().length;
  const stats = [
    { label: "Gelir", value: formatPrice(revenue) },
    { label: "Sipariş", value: String(ORDERS.length) },
    { label: "Müşteri", value: String(customerCount) },
  ];

  return (
    <>
      <PageHeader
        title="Gösterge Paneli"
        description="Sayfalar arkada değişir, pencereler önde açık kalır."
        actions={
          <>
            <Button variant="outline" size="sm" onClick={openNotes}>
              <NotebookPenIcon /> Notlar
            </Button>
            <Button variant="outline" size="sm" onClick={openRouteInspector}>
              <CompassIcon /> Route penceresi
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value }) => (
          <div key={label} className="rounded-lg border bg-card p-4">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-2xl font-semibold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <section className="rounded-lg border bg-card lg:col-span-2">
          <p className="border-b px-4 py-3 text-sm font-medium">Son siparişler (tıklayınca pencerede açılır)</p>
          <ul className="divide-y">
            {ORDERS.slice(0, 5).map((order) => (
              <li key={order.id}>
                <button
                  type="button"
                  onClick={() => openOrder(order.id)}
                  className="grid w-full grid-cols-[4rem_1fr_auto_6rem] items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-muted"
                >
                  <span className="font-mono">#{order.id}</span>
                  <span className="truncate">{findCustomer(order.customerId)?.name}</span>
                  <StatusBadge status={order.status} />
                  <span className="text-right font-medium">{formatPrice(order.total)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-3 rounded-lg border bg-card p-4">
          <p className="text-sm font-medium">Arkadaki sayfa da kullanılabilir</p>
          <p className="text-sm text-muted-foreground">
            Bir pencere açıkken bu butona tıklayın: pencere katmanı tıklamaları yalnızca pencerelerin üzerinde yakalar.
          </p>
          <Button className="mt-auto" onClick={() => setClickCount((count) => count + 1)}>
            <MousePointerClickIcon /> Tıklandı: {clickCount}
          </Button>
        </section>
      </div>
    </>
  );
};
