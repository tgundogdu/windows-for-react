import { useStore } from 'zustand';
import { cx } from '../utils/cx';
import { findTopModalId, getZIndex } from '../z-order';
import { useWindowHost } from './host-context';

/** Single backdrop rendered right below the topmost modal window; fades out with a closing modal. */
export const WindowBackdrop = () => {
  const { manager, classNames } = useWindowHost();
  const modalId = useStore(manager.store, findTopModalId);
  const zIndex = useStore(manager.store, (state) => (modalId ? getZIndex(state, modalId) - 1 : 0));
  const isClosing = useStore(manager.store, (state) => (modalId ? state.windows[modalId]?.status === 'closing' : false));

  if (!modalId) return null;

  const handleMouseDown = () => {
    const modal = manager.getWindow(modalId);
    if (modal?.config.closable && modal.config.closeOnBackdropClick) manager.closeWindow(modalId);
    else manager.focusWindow(modalId);
  };

  return (
    <div
      aria-hidden="true"
      data-status={isClosing ? 'closing' : 'open'}
      className={cx('rww-backdrop', classNames.backdrop)}
      style={{ zIndex }}
      onMouseDown={isClosing ? undefined : handleMouseDown}
    />
  );
};
