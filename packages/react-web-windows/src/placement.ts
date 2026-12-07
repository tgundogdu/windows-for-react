import type {
  WebWindowArrangeMode,
  BuiltInPlacement,
  WebWindowDirection,
  WebWindowPlacementContext,
  WebWindowPlacement,
  WebWindowPoint,
  WebWindowRect,
  WebWindowSize,
  WebWindowAnchor,
  WebWindowInstance,
  WebWindowLayout
} from './types';

type SizeLimits = { minWidth: number; minHeight: number; maxWidth?: number; maxHeight?: number };

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), Math.max(min, max));

/** Fits a size into the host area while respecting the window's own limits. */
export const clampSize = (size: WebWindowSize, bounds: WebWindowSize, gap: number, limits: SizeLimits): WebWindowSize => {
  const availableWidth = bounds.width - gap * 2;
  const availableHeight = bounds.height - gap * 2;
  return {
    width: Math.round(Math.min(clamp(size.width, limits.minWidth, limits.maxWidth ?? Infinity), availableWidth)),
    height: Math.round(Math.min(clamp(size.height, limits.minHeight, limits.maxHeight ?? Infinity), availableHeight))
  };
};

/** Keeps a window fully inside the host area. */
export const clampPosition = (point: WebWindowPoint, size: WebWindowSize, bounds: WebWindowSize, gap: number): WebWindowPoint => ({
  x: Math.round(clamp(point.x, gap, bounds.width - size.width - gap)),
  y: Math.round(clamp(point.y, gap, bounds.height - size.height - gap))
});

export const clampRect = (rect: WebWindowRect, bounds: WebWindowSize, gap: number, limits: SizeLimits): WebWindowRect => {
  const size = clampSize(rect, bounds, gap, limits);
  return { ...clampPosition(rect, size, bounds, gap), ...size };
};

const getAxisPosition = (side: string, size: number, available: number, gap: number): number => {
  if (side === 'left' || side === 'top') return gap;
  if (side === 'right' || side === 'bottom') return available - size - gap;
  return (available - size) / 2;
};

/** Position of a window locked to one of the 9 anchors. */
export const getWebWindowAnchorPosition = (anchor: WebWindowAnchor, size: WebWindowSize, bounds: WebWindowSize, gap: number): WebWindowPoint => {
  const [vertical, horizontal] = anchor === 'center' ? ['center', 'center'] : anchor.split('-');
  return clampPosition(
    {
      x: getAxisPosition(horizontal, size.width, bounds.width, gap),
      y: getAxisPosition(vertical, size.height, bounds.height, gap)
    },
    size,
    bounds,
    gap
  );
};

const getCenteredPoint =({ size, bounds }: WebWindowPlacementContext): WebWindowPoint => ({
  x: (bounds.width - size.width) / 2,
  y: (bounds.height - size.height) / 2
});

const OCCUPIED_TOLERANCE = 4;

/** Step between cascade slots / grid cells; at least 1px so loops always advance (0, negative or NaN would hang). */
const getStep = (cascadeOffset: number): number => (cascadeOffset >= 1 ? cascadeOffset : 1);

const isOccupied = (point: WebWindowPoint, windows: WebWindowInstance[]): boolean =>
  windows.some(
    ({ rect }) => Math.abs(rect.x - point.x) < OCCUPIED_TOLERANCE && Math.abs(rect.y - point.y) < OCCUPIED_TOLERANCE
  );

export const centerPlacement: WebWindowPlacement = (context) =>
  clampPosition(getCenteredPoint(context), context.size, context.bounds, context.gap);

/**
 * Diagonal steps starting slightly up-left of the center.
 * The first free slot is reused, so closing a window frees its slot.
 */
export const cascadePlacement: WebWindowPlacement = (context) => {
  const { size, bounds, gap, windows } = context;
  const offset = getStep(context.cascadeOffset);
  const centered = getCenteredPoint(context);
  const start = clampPosition({ x: centered.x - offset * 2, y: centered.y - offset * 2 }, size, bounds, gap);

  const maxX = bounds.width - size.width - gap;
  const maxY = bounds.height - size.height - gap;
  const stepsPerRound = Math.max(1, Math.min(Math.floor((maxX - start.x) / offset), Math.floor((maxY - start.y) / offset)) + 1);

  const getSlot = (index: number): WebWindowPoint => {
    const step = index % stepsPerRound;
    const round = Math.floor(index / stepsPerRound);
    return clampPosition(
      { x: start.x + step * offset + round * offset, y: start.y + step * offset },
      size,
      bounds,
      gap
    );
  };

  const slotCount = windows.length + 1;
  for (let index = 0; index < slotCount; index++) {
    const slot = getSlot(index);
    if (!isOccupied(slot, windows)) return slot;
  }
  return getSlot(windows.length);
};

const getOverlapArea = (a: WebWindowRect, b: WebWindowRect): number => {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 0 && height > 0 ? width * height : 0;
};

/** Scans a grid and picks the spot with the least overlap, preferring the center. */
export const smartPlacement: WebWindowPlacement = (context) => {
  const { size, bounds, gap, windows } = context;
  const step = getStep(context.cascadeOffset);
  const centered = clampPosition(getCenteredPoint(context), size, bounds, gap);
  const maxX = Math.max(gap, bounds.width - size.width - gap);
  const maxY = Math.max(gap, bounds.height - size.height - gap);

  let best = { point: centered, overlap: Infinity, distance: Infinity };

  for (let y = gap; y <= maxY; y += step) {
    for (let x = gap; x <= maxX; x += step) {
      const candidate: WebWindowRect = { x, y, ...size };
      const overlap = windows.reduce((total, window) => total + getOverlapArea(candidate, window.rect), 0);
      const distance = Math.hypot(x - centered.x, y - centered.y);
      if (overlap < best.overlap || (overlap === best.overlap && distance < best.distance)) {
        best = { point: { x, y }, overlap, distance };
      }
    }
  }

  return best.point;
};

/** The same distance from the right edge instead of the left one. */
const mirrorX = (x: number, width: number, bounds: WebWindowSize): number => bounds.width - width - x;

/**
 * Built-in strategies are written left to right. In RTL they run on mirrored windows and their result is
 * mirrored back, so windows start at the top right and cascade towards the left.
 */
const withDirection =
  (placement: WebWindowPlacement): WebWindowPlacement =>
  (context) => {
    if (context.direction !== 'rtl') return placement(context);
    const { size, bounds } = context;
    const windows = context.windows.map((window) => ({
      ...window,
      rect: { ...window.rect, x: mirrorX(window.rect.x, window.rect.width, bounds) }
    }));
    const point = placement({ ...context, windows });
    return { x: mirrorX(point.x, size.width, bounds), y: point.y };
  };

/** Built-in placement strategies; usable as a base for custom ones (`placement: (context) => ...`). */
export const webWindowPlacements: Readonly<Record<BuiltInPlacement, WebWindowPlacement>> = {
  center: withDirection(centerPlacement),
  cascade: withDirection(cascadePlacement),
  smart: withDirection(smartPlacement)
};

export const resolvePlacement = (placement: WebWindowLayout['placement']): WebWindowPlacement =>
  typeof placement === 'function' ? placement : webWindowPlacements[placement];

/** Calculates new rects for the given windows (bottom to top). In RTL the result is mirrored (first window top right). */
export const arrangeWindows = (
  mode: WebWindowArrangeMode,
  windows: WebWindowInstance[],
  bounds: WebWindowSize,
  layout: WebWindowLayout,
  direction: WebWindowDirection = 'ltr'
): Record<string, WebWindowRect> => {
  const rects = arrangeLeftToRight(mode, windows, bounds, layout);
  if (direction === 'rtl') {
    for (const rect of Object.values(rects)) rect.x = mirrorX(rect.x, rect.width, bounds);
  }
  return rects;
};

const arrangeLeftToRight = (
  mode: WebWindowArrangeMode,
  windows: WebWindowInstance[],
  bounds: WebWindowSize,
  layout: WebWindowLayout
): Record<string, WebWindowRect> => {
  const { gap } = layout;
  const cascadeOffset = getStep(layout.cascadeOffset);
  const rects: Record<string, WebWindowRect> = {};

  if (mode === 'tile') {
    const columns = Math.ceil(Math.sqrt(windows.length));
    const rows = Math.ceil(windows.length / columns);
    const cellWidth = (bounds.width - gap * (columns + 1)) / columns;
    const cellHeight = (bounds.height - gap * (rows + 1)) / rows;

    windows.forEach((window, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      rects[window.id] = clampRect(
        { x: gap + column * (cellWidth + gap), y: gap + row * (cellHeight + gap), width: cellWidth, height: cellHeight },
        bounds,
        gap,
        window.config
      );
    });
    return rects;
  }

  windows.forEach((window, index) => {
    const size = clampSize(window.rect, bounds, gap, window.config);
    const maxSteps = Math.max(
      1,
      Math.floor(Math.min(bounds.width - size.width, bounds.height - size.height) / cascadeOffset)
    );
    const step = index % maxSteps;
    const round = Math.floor(index / maxSteps);
    rects[window.id] = {
      ...clampPosition(
        { x: gap + step * cascadeOffset + round * cascadeOffset, y: gap + step * cascadeOffset },
        size,
        bounds,
        gap
      ),
      ...size
    };
  });
  return rects;
};
