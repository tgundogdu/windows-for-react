import type { WebWindowMessages } from '../messages';

export const de: WebWindowMessages = {
  window: {
    minimize: 'Minimieren',
    maximize: 'Maximieren',
    restore: 'Wiederherstellen',
    close: 'Schließen',
    addFavorite: 'Zu Favoriten hinzufügen',
    removeFavorite: 'Aus Favoriten entfernen'
  },
  dock: {
    windowActions: 'Fensteraktionen',
    cascade: 'Überlappend',
    tile: 'Nebeneinander',
    closeAll: 'Alle schließen',
    closeWindow: 'Schließen',
    closeGroup: 'Alle schließen'
  },
  fallback: {
    loading: 'Wird geladen…',
    errorTitle: 'Etwas ist schiefgelaufen.',
    retry: 'Erneut versuchen'
  }
};
