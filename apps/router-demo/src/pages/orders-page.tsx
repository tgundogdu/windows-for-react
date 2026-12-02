import { XIcon } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { findCustomer, formatPrice, ORDERS } from "@/data";
import { cn } from "@/lib/utils";
import { openOrder } from "@/web-windows";
import { PageHeader } from "./page-header";

/** `/orders`, `/orders?customer=c1` (filter) and `/orders/:orderId` (highlighted row). */
export const OrdersPage = () => {
  const { orderId } = useParams();
  const [searchParams] = useSearchParams();
  const customerFilter = searchParams.get("customer");
  const filterCustomer = customerFilter ? findCustomer(customerFilter) : undefined;
  const orders = customerFilter ? ORDERS.filter((order) => order.customerId === customerFilter) : ORDERS;

  return (
    <>
      <PageHeader
        title="Siparişler"
        description="Pencereler bu sayfayı URL üzerinden yönlendirebilir (filtre ve seçili satır)."
        actions={
          filterCustomer && (
            <Button variant="outline" size="sm" asChild>
              <Link to="/orders">
                <XIcon /> {filterCustomer.name} filtresini kaldır
              </Link>
            </Button>
          )
        }
      />
      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">No</th>
              <th className="px-4 py-2 font-medium">Müşteri</th>
              <th className="px-4 py-2 font-medium">Tarih</th>
              <th className="px-4 py-2 font-medium">Durum</th>
              <th className="px-4 py-2 text-right font-medium">Tutar</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                onClick={() => openOrder(order.id)}
                className={cn(
                  "cursor-pointer border-t hover:bg-muted",
                  order.id === orderId && "bg-primary/10 hover:bg-primary/15",
                )}
              >
                <td className="px-4 py-2.5 font-mono">#{order.id}</td>
                <td className="px-4 py-2.5">{findCustomer(order.customerId)?.name}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{order.date}</td>
                <td className="px-4 py-2.5">
                  <StatusBadge status={order.status} />
                </td>
                <td className="px-4 py-2.5 text-right font-medium">{formatPrice(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
