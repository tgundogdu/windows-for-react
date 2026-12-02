export type Customer = { id: string; name: string; city: string; email: string };

export type OrderStatus = "Hazırlanıyor" | "Kargoda" | "Teslim edildi" | "İptal";

export type Order = { id: string; customerId: string; total: number; status: OrderStatus; date: string };

export const CUSTOMERS: Customer[] = [
  { id: "c1", name: "Ayşe Kaya", city: "İstanbul", email: "ayse@example.com" },
  { id: "c2", name: "Mert Demir", city: "Ankara", email: "mert@example.com" },
  { id: "c3", name: "Selin Aydın", city: "İzmir", email: "selin@example.com" },
  { id: "c4", name: "Can Yılmaz", city: "Bursa", email: "can@example.com" },
  { id: "c5", name: "Elif Şahin", city: "Antalya", email: "elif@example.com" },
];

export const ORDERS: Order[] = [
  { id: "1042", customerId: "c1", total: 1290, status: "Kargoda", date: "2026-11-28" },
  { id: "1041", customerId: "c3", total: 540, status: "Hazırlanıyor", date: "2026-11-28" },
  { id: "1040", customerId: "c2", total: 3120, status: "Teslim edildi", date: "2026-11-26" },
  { id: "1039", customerId: "c1", total: 760, status: "Teslim edildi", date: "2026-11-25" },
  { id: "1038", customerId: "c4", total: 210, status: "İptal", date: "2026-11-24" },
  { id: "1037", customerId: "c5", total: 1875, status: "Teslim edildi", date: "2026-11-22" },
  { id: "1036", customerId: "c3", total: 990, status: "Kargoda", date: "2026-11-21" },
];

export const findCustomer = (id: string) => CUSTOMERS.find((customer) => customer.id === id);

export const findOrder = (id: string) => ORDERS.find((order) => order.id === id);

export const formatPrice = (value: number) =>
  value.toLocaleString("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 });
