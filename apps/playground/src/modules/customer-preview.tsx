import { findCustomer, formatCurrency } from '@/app/data';

type CustomerPreviewProps = {
  customerId: string;
};

export const CustomerPreview = ({ customerId }: CustomerPreviewProps) => {
  const customer = findCustomer(customerId);

  if (!customer) {
    return <p className="p-4 text-sm text-muted-foreground">#{customerId} numaralı müşteri bulunamadı.</p>;
  }

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 p-5 text-sm">
      <dt className="text-muted-foreground">Müşteri No</dt>
      <dd className="font-mono">#{customer.id}</dd>
      <dt className="text-muted-foreground">Ad Soyad</dt>
      <dd className="font-medium">{customer.name}</dd>
      <dt className="text-muted-foreground">Şehir</dt>
      <dd>{customer.city}</dd>
      <dt className="text-muted-foreground">E-posta</dt>
      <dd>{customer.email}</dd>
      <dt className="text-muted-foreground">Bakiye</dt>
      <dd className={customer.balance < 0 ? 'text-destructive' : undefined}>{formatCurrency(customer.balance)}</dd>
    </dl>
  );
};
