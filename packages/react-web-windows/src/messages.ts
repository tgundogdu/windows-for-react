import { en } from './locales/en';

/** Every text the package renders. Built-in packs: `react-web-windows/locales/<code>`. */
export type WebWindowMessages = {
  /** Title bar buttons of the default chrome (also passed to custom chromes). */
  window: {
    minimize: string;
    maximize: string;
    restore: string;
    close: string;
    addFavorite: string;
    removeFavorite: string;
  };
  /** `WebWindowDock` and `defaultWebWindowDockActions`. */
  dock: {
    /** Accessible name of the actions button. */
    windowActions: string;
    cascade: string;
    tile: string;
    closeAll: string;
    /** Close button of a window row in a group list. */
    closeWindow: string;
    /** Last row of a group list. */
    closeGroup: string;
  };
  /** Default Suspense and error fallbacks of window content. */
  fallback: {
    loading: string;
    errorTitle: string;
    retry: string;
  };
};

/** Any section and any text may be left out; missing ones come from English. */
export type WebWindowMessagesInput = { [Section in keyof WebWindowMessages]?: Partial<WebWindowMessages[Section]> };

/** Fills the missing texts of `messages` from English. */
export const resolveMessages = (messages: WebWindowMessagesInput = {}): WebWindowMessages => ({
  window: { ...en.window, ...messages.window },
  dock: { ...en.dock, ...messages.dock },
  fallback: { ...en.fallback, ...messages.fallback }
});
