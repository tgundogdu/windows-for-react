import type { WebWindowMessages } from '../messages';

export const ja: WebWindowMessages = {
  window: {
    minimize: '最小化',
    maximize: '最大化',
    restore: '元のサイズに戻す',
    close: '閉じる',
    addFavorite: 'お気に入りに追加',
    removeFavorite: 'お気に入りから削除'
  },
  dock: {
    windowActions: 'ウィンドウ操作',
    cascade: '重ねて表示',
    tile: '並べて表示',
    closeAll: 'すべて閉じる',
    closeWindow: '閉じる',
    closeGroup: 'すべて閉じる'
  },
  fallback: {
    loading: '読み込み中…',
    errorTitle: '問題が発生しました。',
    retry: '再試行'
  }
};
