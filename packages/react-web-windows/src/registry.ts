import type { ComponentProps, ComponentType, LazyExoticComponent } from 'react';
import type { WebWindowIcon, WebWindowOptions } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any> | LazyExoticComponent<ComponentType<any>>;

export type WebWindowRegistryEntry<TComponent extends AnyComponent = AnyComponent> = {
  component: TComponent;
  /** Used in the default chrome, dock, favorites and search. Translate it with the manager's `getEntryText`. */
  title: string;
  description?: string;
  keywords?: string[];
  category?: string;
  icon?: WebWindowIcon;
  /** Whether the entry shows up in search results. Default: `true`. */
  searchable?: boolean;
  /** Maximum simultaneously open windows of this entry. */
  maxInstances?: number;
  /** Favorite by default: used while the manager has no stored favorites (`favorites.initial`). */
  favorite?: boolean;
  /** Default window options for this entry. */
  defaults?: Omit<WebWindowOptions, 'id' | 'ifExists'>;
};

export type WebWindowRegistry = Record<string, WebWindowRegistryEntry>;

/** The translatable texts of a registry entry. */
export type WebWindowEntryText = {
  title: string;
  description?: string;
  keywords: string[];
};

export type WebWindowKey<R extends WebWindowRegistry> = Extract<keyof R, string>;

export type WebWindowComponentProps<R extends WebWindowRegistry, K extends WebWindowKey<R>> = ComponentProps<R[K]['component']>;

/** `props` is optional when the component has no required props. */
export type OpenWebWindowArgs<TProps> = object extends TProps
  ? [props?: TProps, options?: WebWindowOptions]
  : [props: TProps, options?: WebWindowOptions];

/** Identity helper that preserves exact component types for prop inference. */
export function defineWebWindowRegistry<const R extends Record<string, WebWindowRegistryEntry>>(registry: R): R {
  return registry;
}
