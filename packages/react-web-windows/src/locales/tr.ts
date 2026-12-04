import type { WebWindowMessages } from '../messages';

export const tr: WebWindowMessages = {
  window: {
    minimize: 'Küçült',
    maximize: 'Büyüt',
    restore: 'Önceki boyut',
    close: 'Kapat',
    addFavorite: 'Favorilere ekle',
    removeFavorite: 'Favorilerden çıkar'
  },
  dock: {
    windowActions: 'Pencere işlemleri',
    cascade: 'Basamakla',
    tile: 'Döşe',
    closeAll: 'Tümünü kapat',
    closeWindow: 'Kapat',
    closeGroup: 'Gruptakileri kapat'
  },
  fallback: {
    loading: 'Yükleniyor…',
    errorTitle: 'Bir şeyler ters gitti.',
    retry: 'Tekrar dene'
  }
};
