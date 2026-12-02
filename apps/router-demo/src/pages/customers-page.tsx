import { Trash2Icon, Undo2Icon } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteCustomer, restoreCustomer, useCustomers } from "@/customers-store";
import { ORDERS, type Customer } from "@/data";
import { confirmDelete, openCustomer, webWindows } from "@/web-windows";
import { PageHeader } from "./page-header";

export const CustomersPage = () => {
  const allCustomers = useCustomers();
  const [query, setQuery] = useState("");
  const [lastDeleted, setLastDeleted] = useState<Customer | null>(null);

  const normalizedQuery = query.trim().toLocaleLowerCase("tr");
  const customers = allCustomers.filter(({ name, city }) =>
    `${name} ${city}`.toLocaleLowerCase("tr").includes(normalizedQuery),
  );

  const handleDelete = async (event: MouseEvent, customer: Customer) => {
    event.stopPropagation(); // the row click would open the customer window
    if (!(await confirmDelete(customer.name))) return;

    deleteCustomer(customer.id);
    // Its detail window shows a deleted record now: close it without asking.
    void webWindows.closeWindow(`customer-${customer.id}`, undefined, { force: true });
    setLastDeleted(customer);
  };

  const undoDelete = () => {
    if (!lastDeleted) return;
    restoreCustomer(lastDeleted);
    setLastDeleted(null);
  };

  return (
    <>
      <PageHeader
        title="Müşteriler"
        description="Satıra tıklayın: detay pencerede açılır. Çöp kutusu: arkası overlay'li onay penceresi."
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="İsim veya şehir ara…"
          className="max-w-xs"
        />
        {lastDeleted && (
          <div className="flex items-center gap-2 rounded-md border bg-card px-3 py-1.5 text-sm">
            <span>
              <span className="font-medium">{lastDeleted.name}</span> silindi.
            </span>
            <Button variant="ghost" size="sm" className="h-7" onClick={undoDelete}>
              <Undo2Icon /> Geri al
            </Button>
          </div>
        )}
      </div>
      <div className="overflow-hidden rounded-lg border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2 font-medium">Ad</th>
              <th className="px-4 py-2 font-medium">Şehir</th>
              <th className="px-4 py-2 font-medium">E-posta</th>
              <th className="px-4 py-2 text-right font-medium">Sipariş</th>
              <th className="w-12 px-2 py-2" aria-label="İşlemler" />
            </tr>
          </thead>
          <tbody>
            {customers.map((customer) => (
              <tr
                key={customer.id}
                onClick={() => openCustomer(customer.id, customer.name)}
                className="cursor-pointer border-t hover:bg-muted"
              >
                <td className="px-4 py-2.5 font-medium">{customer.name}</td>
                <td className="px-4 py-2.5">{customer.city}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{customer.email}</td>
                <td className="px-4 py-2.5 text-right">
                  {ORDERS.filter((order) => order.customerId === customer.id).length}
                </td>
                <td className="px-2 py-1.5 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    aria-label={`${customer.name} sil`}
                    onClick={(event) => void handleDelete(event, customer)}
                  >
                    <Trash2Icon />
                  </Button>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr className="border-t">
                <td colSpan={5} className="px-4 py-6 text-center text-muted-foreground">
                  Müşteri yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
};
