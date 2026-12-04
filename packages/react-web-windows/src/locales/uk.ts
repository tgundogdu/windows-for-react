import type { WebWindowMessages } from '../messages';

export const uk: WebWindowMessages = {
  window: {
    minimize: 'Згорнути',
    maximize: 'Розгорнути',
    restore: 'Відновити',
    close: 'Закрити',
    addFavorite: 'Додати до обраного',
    removeFavorite: 'Видалити з обраного'
  },
  dock: {
    windowActions: 'Дії з вікнами',
    cascade: 'Каскадом',
    tile: 'Мозаїкою',
    closeAll: 'Закрити всі',
    closeWindow: 'Закрити',
    closeGroup: 'Закрити всі'
  },
  fallback: {
    loading: 'Завантаження…',
    errorTitle: 'Щось пішло не так.',
    retry: 'Спробувати ще раз'
  }
};
