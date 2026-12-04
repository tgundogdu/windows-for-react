import type { WebWindowMessages } from '../messages';

export const ko: WebWindowMessages = {
  window: {
    minimize: '최소화',
    maximize: '최대화',
    restore: '이전 크기로 복원',
    close: '닫기',
    addFavorite: '즐겨찾기에 추가',
    removeFavorite: '즐겨찾기에서 제거'
  },
  dock: {
    windowActions: '창 작업',
    cascade: '계단식 배열',
    tile: '바둑판식 배열',
    closeAll: '모두 닫기',
    closeWindow: '닫기',
    closeGroup: '모두 닫기'
  },
  fallback: {
    loading: '로드 중…',
    errorTitle: '문제가 발생했습니다.',
    retry: '다시 시도'
  }
};
