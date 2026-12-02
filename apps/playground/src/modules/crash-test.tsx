import { useState } from 'react';
import { Button } from '@/components/ui/button';

const Bomb = (): never => {
  throw new Error('Bu modül bilerek hata fırlattı.');
};

/** Shows that a crash stays inside its own window. */
export const CrashTest = () => {
  const [shouldCrash, setShouldCrash] = useState(false);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm">
      <p className="text-muted-foreground">Hata yalnızca bu pencerede kalır; diğer pencereler etkilenmez.</p>
      <Button variant="destructive" onClick={() => setShouldCrash(true)}>
        Hata fırlat
      </Button>
      {shouldCrash && <Bomb />}
    </div>
  );
};
