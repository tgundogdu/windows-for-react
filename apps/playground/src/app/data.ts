import { getIntlLocale } from '@/i18n';

export type Customer = {
  id: string;
  name: string;
  city: string;
  balance: number;
  email: string;
};

export const CUSTOMERS: Customer[] = [
  { id: '41', name: 'Ayşe Yılmaz', city: 'İstanbul', balance: 12500, email: 'ayse@example.com' },
  { id: '42', name: 'Mehmet Demir', city: 'Ankara', balance: -3200, email: 'mehmet@example.com' },
  { id: '43', name: 'Zeynep Kaya', city: 'İzmir', balance: 870, email: 'zeynep@example.com' },
  { id: '44', name: 'Can Öztürk', city: 'Bursa', balance: 45100, email: 'can@example.com' },
  { id: '45', name: 'Elif Şahin', city: 'Antalya', balance: 0, email: 'elif@example.com' },
  { id: '46', name: 'Burak Çelik', city: 'Eskişehir', balance: 9900, email: 'burak@example.com' }
];

export const findCustomer = (id: string): Customer | undefined => CUSTOMERS.find((customer) => customer.id === id);

export const formatCurrency = (value: number): string =>
  new Intl.NumberFormat(getIntlLocale(), { style: 'currency', currency: 'TRY' }).format(value);
