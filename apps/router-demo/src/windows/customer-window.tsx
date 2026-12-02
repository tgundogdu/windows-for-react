import { MailIcon, MapPinIcon } from "lucide-react";
import { useNavigate } from "react-router";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { findCustomer, formatPrice, ORDERS } from "@/data";
import { openOrder } from "@/web-windows";

/** Uses router hooks inside a window: works because the host is rendered inside the router. */
export const CustomerWindow = ({ customerId }: { customerId: string }) => {
  const navigate = useNavigate();
  const { minimize } = useWebWindow();
  const customer = findCustomer(customerId);
  if (!customer) return <p className="p-4 text-sm text-muted-foreground">Müşteri bulunamadı.</p>;

  const orders = ORDERS.filter((order) => order.customerId === customerId);

  const showOrdersPage = () => {
    navigate(`/orders?customer=${customerId}`);
    minimize();
  };

  return (
    <div className="flex h-full flex-col gap-3 overflow-auto p-4 text-sm">
      <div>
        <p className="text-base font-semibold">{customer.name}</p>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <MapPinIcon className="size-3.5" /> {customer.city}
        </p>
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <MailIcon className="size-3.5" /> {customer.email}
        </p>
      </div>

      <div className="flex-1">
        <p className="mb-1.5 text-xs font-medium text-muted-foreground uppercase">Siparişler</p>
        <ul className="divide-y rounded-md border">
          {orders.map((order) => (
            <li key={order.id}>
              <button
                type="button"
                onClick={() => openOrder(order.id)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left hover:bg-muted"
              >
                <span className="font-mono">#{order.id}</span>
                <StatusBadge status={order.status} />
                <span className="font-medium">{formatPrice(order.total)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <Button variant="outline" size="sm" onClick={showOrdersPage}>
        Siparişler sayfasında filtrele
      </Button>
    </div>
  );
};
