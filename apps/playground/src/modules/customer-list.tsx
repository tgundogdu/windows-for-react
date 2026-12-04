import { ExternalLinkIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { CUSTOMERS, formatCurrency } from '@/app/data';
import { webWindows } from '@/app/web-windows';

/** Loaded lazily (see registry). */
const CustomerList = () => {
  const { t } = useTranslation('modules');

  const openPreview = (customerId: string, name: string) =>
    webWindows.openWindow(
      'customer-preview',
      // `isPreview`: the window re-applies its translated title when the language changes.
      { customerId, isPreview: true },
      { id: 'customer-preview', ifExists: 'update', title: t('customerPreview.previewTitle', { name }) }
    );

  const openInNewWindow = (customerId: string, name: string) =>
    webWindows.openWindow('customer-preview', { customerId }, { id: `customer-${customerId}`, title: name });

  return (
    <table className="w-full text-sm">
      <thead className="sticky top-0 bg-card text-left text-xs text-muted-foreground">
        <tr className="border-b">
          <th className="px-3 py-2 font-medium">{t('customerList.id')}</th>
          <th className="px-3 py-2 font-medium">{t('customerList.name')}</th>
          <th className="px-3 py-2 font-medium">{t('customerList.city')}</th>
          <th className="px-3 py-2 text-right font-medium">{t('customerList.balance')}</th>
          <th className="w-10" />
        </tr>
      </thead>
      <tbody>
        {CUSTOMERS.map(({ id, name, city, balance }) => (
          <tr
            key={id}
            className="cursor-pointer border-b last:border-0 hover:bg-muted/60"
            onClick={() => openPreview(id, name)}
          >
            <td className="px-3 py-2 font-mono text-xs">#{id}</td>
            <td className="px-3 py-2">{name}</td>
            <td className="px-3 py-2">{city}</td>
            <td className="px-3 py-2 text-right tabular-nums">{formatCurrency(balance)}</td>
            <td className="px-1">
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                title={t('customerList.openInNewWindow')}
                onClick={(event) => {
                  event.stopPropagation();
                  openInNewWindow(id, name);
                }}
              >
                <ExternalLinkIcon className="size-3.5" />
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default CustomerList;
