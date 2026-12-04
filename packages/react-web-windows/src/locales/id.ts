import type { WebWindowMessages } from '../messages';

export const id: WebWindowMessages = {
  window: {
    minimize: 'Minimalkan',
    maximize: 'Maksimalkan',
    restore: 'Pulihkan',
    close: 'Tutup',
    addFavorite: 'Tambahkan ke favorit',
    removeFavorite: 'Hapus dari favorit'
  },
  dock: {
    windowActions: 'Tindakan jendela',
    cascade: 'Bertumpuk',
    tile: 'Berdampingan',
    closeAll: 'Tutup semua',
    closeWindow: 'Tutup',
    closeGroup: 'Tutup semua'
  },
  fallback: {
    loading: 'Memuat…',
    errorTitle: 'Terjadi kesalahan.',
    retry: 'Coba lagi'
  }
};
