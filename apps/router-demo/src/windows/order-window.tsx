import { useNavigate } from "react-router";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { findCustomer, findOrder, formatPrice } from "@/data";
import { openCustomer } from "@/web-windows";

export const OrderWindow = ({ orderId }: { orderId: string }) => {
  const navigate = useNavigate();
  const order = findOrder(orderId);
  if (!order) return <p className="p-4 text-sm text-muted-foreground">Sipariş bulunamadı.</p>;

  const customer = findCustomer(order.customerId);

  return (
    <div className="flex h-full flex-col gap-3 p-4 text-sm">
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="text-muted-foreground">Durum</dt>
        <dd>
          <StatusBadge status={order.status} />
        </dd>
        <dt className="text-muted-foreground">Tutar</dt>
        <dd className="font-semibold">{formatPrice(order.total)}</dd>
        <dt className="text-muted-foreground">Tarih</dt>
        <dd>{order.date}</dd>
        <dt className="text-muted-foreground">Müşteri</dt>
        <dd>{customer?.name ?? "—"}</dd>
      </dl>
      <div className="mt-auto flex gap-2">
        {customer && (
          <Button variant="outline" size="sm" onClick={() => openCustomer(customer.id, customer.name)}>
            Müşteriyi aç
          </Button>
        )}
        <Button variant="outline" size="sm" onClick={() => navigate(`/orders/${order.id}`)}>
          Listede göster
        </Button>
      </div>
    </div>
  );
};
