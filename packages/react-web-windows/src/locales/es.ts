import type { WebWindowMessages } from '../messages';

export const es: WebWindowMessages = {
  window: {
    minimize: 'Minimizar',
    maximize: 'Maximizar',
    restore: 'Restaurar',
    close: 'Cerrar',
    addFavorite: 'Añadir a favoritos',
    removeFavorite: 'Quitar de favoritos'
  },
  dock: {
    windowActions: 'Acciones de ventana',
    cascade: 'Cascada',
    tile: 'Mosaico',
    closeAll: 'Cerrar todo',
    closeWindow: 'Cerrar',
    closeGroup: 'Cerrar todo'
  },
  fallback: {
    loading: 'Cargando…',
    errorTitle: 'Algo salió mal.',
    retry: 'Reintentar'
  }
};
