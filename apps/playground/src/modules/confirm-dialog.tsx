import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useWebWindow } from 'react-web-windows';

type ConfirmDialogProps = {
  message: string;
  confirmText?: string;
  cancelText?: string;
};

/** Resolves the opener's `handle.result` with `true` / `false`. Closing via X or Escape resolves `undefined`. */
export const ConfirmDialog = ({ message, confirmText, cancelText }: ConfirmDialogProps) => {
  const { close } = useWebWindow<boolean>();
  const { t } = useTranslation('modules');

  return (
    <div className="flex h-full flex-col justify-between gap-4 p-5">
      <p className="text-sm">{message}</p>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => close(false)}>
          {cancelText ?? t('confirmDialog.cancel')}
        </Button>
        <Button variant="destructive" onClick={() => close(true)} autoFocus>
          {confirmText ?? t('confirmDialog.confirm')}
        </Button>
      </div>
    </div>
  );
};
