import type { WebWindowMessages } from '../messages';

export const ru: WebWindowMessages = {
  window: {
    minimize: 'Свернуть',
    maximize: 'Развернуть',
    restore: 'Восстановить',
    close: 'Закрыть',
    addFavorite: 'Добавить в избранное',
    removeFavorite: 'Удалить из избранного'
  },
  dock: {
    windowActions: 'Действия с окнами',
    cascade: 'Каскадом',
    tile: 'Мозаикой',
    closeAll: 'Закрыть все',
    closeWindow: 'Закрыть',
    closeGroup: 'Закрыть все'
  },
  fallback: {
    loading: 'Загрузка…',
    errorTitle: 'Что-то пошло не так.',
    retry: 'Повторить'
  }
};
