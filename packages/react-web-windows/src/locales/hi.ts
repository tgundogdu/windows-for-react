import type { WebWindowMessages } from '../messages';

export const hi: WebWindowMessages = {
  window: {
    minimize: 'छोटा करें',
    maximize: 'बड़ा करें',
    restore: 'पुनर्स्थापित करें',
    close: 'बंद करें',
    addFavorite: 'पसंदीदा में जोड़ें',
    removeFavorite: 'पसंदीदा से हटाएँ'
  },
  dock: {
    windowActions: 'विंडो क्रियाएँ',
    cascade: 'कैस्केड',
    tile: 'टाइल',
    closeAll: 'सभी बंद करें',
    closeWindow: 'बंद करें',
    closeGroup: 'सभी बंद करें'
  },
  fallback: {
    loading: 'लोड हो रहा है…',
    errorTitle: 'कुछ गलत हो गया।',
    retry: 'फिर से कोशिश करें'
  }
};
