import { clampRect, clampSize, getWebWindowAnchorPosition } from '../placement';
import type { WebWindowConfig, WebWindowRect, WebWindowSize } from '../types';

export const isSameRect = (a: WebWindowRect, b: WebWindowRect) =>
  a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

/** Same keys with identical values: lets updates keep the previous reference so selectors skip renders. */
export const isShallowEqual = <T extends object>(a: T, b: T) => {
  const keys = Object.keys(a) as (keyof T)[];
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => Object.prototype.hasOwnProperty.call(b, key) && Object.is(a[key], b[key]))
  );
};

/** Anchored windows are positioned from their anchor; others are kept inside the bounds. */
export const fitRect = (rect: WebWindowRect, config: WebWindowConfig, bounds: WebWindowSize, gap: number): WebWindowRect => {
  if (!config.anchor) return clampRect(rect, bounds, gap, config);
  const size = clampSize(rect, bounds, gap, config);
  return { ...getWebWindowAnchorPosition(config.anchor, size, bounds, gap), ...size };
};
