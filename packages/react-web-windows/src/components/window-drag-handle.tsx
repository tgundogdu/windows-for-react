import type { HTMLAttributes } from 'react';
import { cx } from '../utils/cx';

/** Drag handles get this class; `rww-drag-handle` in styles.css also sets the grab cursor. */
export const DRAG_HANDLE_CLASS = 'rww-drag-handle';
/** Elements with this class never start a drag, even inside a drag handle. */
export const WEB_WINDOW_NO_DRAG_CLASS = 'rww-no-drag';

/** Marks a custom drag area; useful with `chrome: 'none'`. */
export const WebWindowDragHandle = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cx(DRAG_HANDLE_CLASS, className)} {...props} />
);
