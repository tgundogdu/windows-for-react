import type { WebWindowMessages } from '../messages';

export const sv: WebWindowMessages = {
  window: {
    minimize: 'Minimera',
    maximize: 'Maximera',
    restore: 'Återställ',
    close: 'Stäng',
    addFavorite: 'Lägg till i favoriter',
    removeFavorite: 'Ta bort från favoriter'
  },
  dock: {
    windowActions: 'Fönsteråtgärder',
    cascade: 'Överlappande',
    tile: 'Sida vid sida',
    closeAll: 'Stäng alla',
    closeWindow: 'Stäng',
    closeGroup: 'Stäng alla'
  },
  fallback: {
    loading: 'Läser in…',
    errorTitle: 'Något gick fel.',
    retry: 'Försök igen'
  }
};
