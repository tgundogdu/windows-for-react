import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useWebWindow } from 'react-web-windows';
import { findCustomer, formatCurrency } from '@/app/data';

type CustomerPreviewProps = {
  customerId: string;
  /** Set by the shared preview window: its title ("Preview · name") follows the language. */
  isPreview?: boolean;
};

export const CustomerPreview = ({ customerId, isPreview = false }: CustomerPreviewProps) => {
  const { t } = useTranslation('modules');
  const { setTitle } = useWebWindow();
  const customer = findCustomer(customerId);
  const customerName = customer?.name ?? `#${customerId}`;

  useEffect(() => {
    if (isPreview) setTitle(t('customerPreview.previewTitle', { name: customerName }));
  }, [isPreview, customerName, t, setTitle]);

  if (!customer) {
    return <p className="p-4 text-sm text-muted-foreground">{t('customerPreview.notFound', { id: customerId })}</p>;
  }

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 p-5 text-sm">
      <dt className="text-muted-foreground">{t('customerPreview.customerId')}</dt>
      <dd className="font-mono">#{customer.id}</dd>
      <dt className="text-muted-foreground">{t('customerPreview.name')}</dt>
      <dd className="font-medium">{customer.name}</dd>
      <dt className="text-muted-foreground">{t('customerPreview.city')}</dt>
      <dd>{customer.city}</dd>
      <dt className="text-muted-foreground">{t('customerPreview.email')}</dt>
      <dd>{customer.email}</dd>
      <dt className="text-muted-foreground">{t('customerPreview.balance')}</dt>
      <dd className={customer.balance < 0 ? 'text-destructive' : undefined}>{formatCurrency(customer.balance)}</dd>
    </dl>
  );
};
