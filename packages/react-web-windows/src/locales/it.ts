import type { WebWindowMessages } from '../messages';

export const it: WebWindowMessages = {
  window: {
    minimize: 'Riduci a icona',
    maximize: 'Ingrandisci',
    restore: 'Ripristina',
    close: 'Chiudi',
    addFavorite: 'Aggiungi ai preferiti',
    removeFavorite: 'Rimuovi dai preferiti'
  },
  dock: {
    windowActions: 'Azioni finestra',
    cascade: 'Sovrapponi',
    tile: 'Affianca',
    closeAll: 'Chiudi tutto',
    closeWindow: 'Chiudi',
    closeGroup: 'Chiudi tutto'
  },
  fallback: {
    loading: 'Caricamento…',
    errorTitle: 'Si è verificato un errore.',
    retry: 'Riprova'
  }
};
