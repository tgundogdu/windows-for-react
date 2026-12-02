import { createElement } from 'react';
import { resolveAnimation } from '../animations';
import { DEFAULT_MIN_SIZE } from '../defaults';
import type { WebWindowRegistryEntry } from '../registry';
import type { ResolvedOpacity, WebWindowConfig, WebWindowLayout, WebWindowOpacity, WebWindowOptions } from '../types';

export const resolveOpacity = (opacity: WebWindowOpacity = 1): ResolvedOpacity => {
  if (typeof opacity === 'number') return { active: opacity, inactive: opacity, dragging: opacity };
  const active = opacity.active ?? 1;
  return { active, inactive: opacity.inactive ?? active, dragging: opacity.dragging ?? active };
};

export const resolveAspectRatio = (aspectRatio: number | boolean | undefined): number | true | null => {
  if (aspectRatio === true) return true;
  return typeof aspectRatio === 'number' && aspectRatio > 0 ? aspectRatio : null;
};

/** Turns the merged open options into the fully resolved config stored on the window. */
export const resolveConfig = (
  options: WebWindowOptions,
  entry: WebWindowRegistryEntry,
  layout: WebWindowLayout
): WebWindowConfig => ({
  title: options.title ?? entry.title,
  icon: options.icon ?? (entry.icon ? createElement(entry.icon, { className: 'rww-icon' }) : undefined),
  // The default minimum never exceeds an explicitly requested size (small toasts, notices).
  minWidth: options.minWidth ?? Math.min(DEFAULT_MIN_SIZE.width, options.width ?? Infinity),
  minHeight: options.minHeight ?? Math.min(DEFAULT_MIN_SIZE.height, options.height ?? Infinity),
  maxWidth: options.maxWidth,
  maxHeight: options.maxHeight,
  layer: options.modal ? 'modal' : options.alwaysOnTop ? 'top' : 'normal',
  anchor: options.anchor ?? null,
  aspectRatio: resolveAspectRatio(options.aspectRatio),
  opacity: resolveOpacity(options.opacity),
  animation: resolveAnimation(options.animation ?? layout.animation),
  // Anchored windows stay in place unless dragging is explicitly enabled.
  draggable: options.draggable ?? !options.anchor,
  resizable: options.resizable ?? true,
  closable: options.closable ?? true,
  // A minimized window without a dock item would have no way back for the user.
  minimizable: options.minimizable ?? (!options.modal && options.showInDock !== false),
  showInDock: options.showInDock ?? true,
  maximizable: options.maximizable ?? true,
  favoritable: options.favoritable ?? false,
  closeOnEscape: options.closeOnEscape ?? Boolean(options.modal),
  closeOnBackdropClick: options.closeOnBackdropClick ?? false,
  chrome: options.chrome ?? 'default',
  className: options.className
});
