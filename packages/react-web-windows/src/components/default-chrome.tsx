import { IconButton } from '../primitives/icon-button';
import { CloseIcon, MaximizeIcon, MinimizeIcon, RestoreIcon, StarIcon } from '../primitives/icons';
import type { WebWindowChromeProps } from '../types';
import { cx } from '../utils/cx';
import { useWindowHost } from './host-context';
import { WEB_WINDOW_NO_DRAG_CLASS } from './window-drag-handle';

/** Built-in title bar (`chrome: 'default'`): icon, title and window controls. */
export const DefaultChrome = ({ window, controls, dragHandleProps, messages, children }: WebWindowChromeProps) => {
  const labels = messages.window;
  const { classNames } = useWindowHost();
  const isMaximized = window.view === 'maximized';

  return (
    <>
      <header {...dragHandleProps} className={cx(dragHandleProps.className, 'rww-header', classNames.header)}>
        {window.icon && <span className="rww-header-icon">{window.icon}</span>}

        <h2 id={window.titleId} className={cx('rww-title', classNames.title)}>
          {window.title}
        </h2>

        <div className={cx(WEB_WINDOW_NO_DRAG_CLASS, 'rww-controls', classNames.controls)}>
          {controls.canFavorite && (
            <IconButton
              aria-label={controls.isFavorite ? labels.removeFavorite : labels.addFavorite}
              aria-pressed={controls.isFavorite}
              title={controls.isFavorite ? labels.removeFavorite : labels.addFavorite}
              data-favorite={controls.isFavorite || undefined}
              onClick={controls.toggleFavorite}
            >
              <StarIcon fill={controls.isFavorite ? 'currentColor' : 'none'} />
            </IconButton>
          )}
          {controls.canMinimize && (
            <IconButton aria-label={labels.minimize} title={labels.minimize} onClick={controls.minimize}>
              <MinimizeIcon />
            </IconButton>
          )}
          {controls.canMaximize && (
            <IconButton
              aria-label={isMaximized ? labels.restore : labels.maximize}
              title={isMaximized ? labels.restore : labels.maximize}
              onClick={controls.toggleMaximize}
            >
              {isMaximized ? <RestoreIcon /> : <MaximizeIcon />}
            </IconButton>
          )}
          {controls.canClose && (
            <IconButton tone="danger" aria-label={labels.close} title={labels.close} onClick={controls.close}>
              <CloseIcon />
            </IconButton>
          )}
        </div>
      </header>
      {children}
    </>
  );
};
