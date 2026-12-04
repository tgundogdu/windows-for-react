import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

const Bomb = (): never => {
  const { t } = useTranslation('modules');
  throw new Error(t('crashTest.errorMessage'));
};

/** Shows that a crash stays inside its own window. */
export const CrashTest = () => {
  const [shouldCrash, setShouldCrash] = useState(false);
  const { t } = useTranslation('modules');

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm">
      <p className="text-muted-foreground">{t('crashTest.description')}</p>
      <Button variant="destructive" onClick={() => setShouldCrash(true)}>
        {t('crashTest.throwError')}
      </Button>
      {shouldCrash && <Bomb />}
    </div>
  );
};
