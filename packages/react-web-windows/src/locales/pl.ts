import type { WebWindowMessages } from '../messages';

export const pl: WebWindowMessages = {
  window: {
    minimize: 'Minimalizuj',
    maximize: 'Maksymalizuj',
    restore: 'Przywróć',
    close: 'Zamknij',
    addFavorite: 'Dodaj do ulubionych',
    removeFavorite: 'Usuń z ulubionych'
  },
  dock: {
    windowActions: 'Akcje okien',
    cascade: 'Kaskadowo',
    tile: 'Sąsiadująco',
    closeAll: 'Zamknij wszystkie',
    closeWindow: 'Zamknij',
    closeGroup: 'Zamknij wszystkie'
  },
  fallback: {
    loading: 'Ładowanie…',
    errorTitle: 'Coś poszło nie tak.',
    retry: 'Spróbuj ponownie'
  }
};
