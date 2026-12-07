import type { WebWindowMessages } from '../messages';

/** Arabic. Use it with `direction: 'rtl'` on the manager. */
export const ar: WebWindowMessages = {
  window: {
    minimize: 'تصغير',
    maximize: 'تكبير',
    restore: 'استعادة',
    close: 'إغلاق',
    addFavorite: 'إضافة إلى المفضلة',
    removeFavorite: 'إزالة من المفضلة'
  },
  dock: {
    windowActions: 'إجراءات النوافذ',
    cascade: 'تتالي',
    tile: 'تجانب',
    closeAll: 'إغلاق الكل',
    closeWindow: 'إغلاق',
    closeGroup: 'إغلاق الكل'
  },
  fallback: {
    loading: 'جارٍ التحميل…',
    errorTitle: 'حدث خطأ ما.',
    retry: 'إعادة المحاولة'
  }
};
