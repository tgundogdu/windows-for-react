import type { WebWindowMessages } from '../messages';

export const nl: WebWindowMessages = {
  window: {
    minimize: 'Minimaliseren',
    maximize: 'Maximaliseren',
    restore: 'Herstellen',
    close: 'Sluiten',
    addFavorite: 'Toevoegen aan favorieten',
    removeFavorite: 'Verwijderen uit favorieten'
  },
  dock: {
    windowActions: 'Vensteracties',
    cascade: 'Trapsgewijs',
    tile: 'Naast elkaar',
    closeAll: 'Alles sluiten',
    closeWindow: 'Sluiten',
    closeGroup: 'Alles sluiten'
  },
  fallback: {
    loading: 'Laden…',
    errorTitle: 'Er is iets misgegaan.',
    retry: 'Opnieuw proberen'
  }
};
