import type { WebWindowMessages } from '../messages';

export const ptBR: WebWindowMessages = {
  window: {
    minimize: 'Minimizar',
    maximize: 'Maximizar',
    restore: 'Restaurar',
    close: 'Fechar',
    addFavorite: 'Adicionar aos favoritos',
    removeFavorite: 'Remover dos favoritos'
  },
  dock: {
    windowActions: 'Ações de janela',
    cascade: 'Cascata',
    tile: 'Lado a lado',
    closeAll: 'Fechar tudo',
    closeWindow: 'Fechar',
    closeGroup: 'Fechar tudo'
  },
  fallback: {
    loading: 'Carregando…',
    errorTitle: 'Algo deu errado.',
    retry: 'Tentar novamente'
  }
};
