import type { ReactNode } from 'react';
import { describe, expectTypeOf, it } from 'vitest';
import {
  createWebWindows,
  defineWebWindowRegistry,
  useWebWindow,
  useWebWindowFavorites,
  type AnyWebWindowManager,
  type OpenWebWindowArgs,
  type WebWindowChromeProps,
  type WebWindowComponentProps,
  type WebWindowConfig,
  type WebWindowControls,
  type WebWindowDockGroup,
  type WebWindowFavorite,
  type WebWindowHandle,
  type WebWindowInstance,
  type WebWindowKey,
  type WebWindowLayoutSnapshot,
  type WebWindowManager,
  type WebWindowOptions,
  type WebWindowRegistryEntry,
  type WebWindowSearchResult,
  type WebWindowUpdate,
  type WebWindowView
} from '../../src';
import { createTestManager, type TestRegistry } from '../support/fixtures';

const manager = createTestManager();

describe('openWindow prop inference', () => {
  it('requires the props argument when the component has required props', () => {
    expectTypeOf(manager.openWindow).toBeCallableWith('greeting', { name: 'Ada' });
    expectTypeOf(manager.openWindow).toBeCallableWith('greeting', { name: 'Ada' }, { title: 'Hi' });
    // @ts-expect-error `name` is required
    manager.openWindow('greeting');
    // @ts-expect-error `name` is missing
    manager.openWindow('greeting', {});
  });

  it('makes the props argument optional when every prop is optional', () => {
    expectTypeOf(manager.openWindow).toBeCallableWith('optional');
    expectTypeOf(manager.openWindow).toBeCallableWith('optional', {});
    expectTypeOf(manager.openWindow).toBeCallableWith('optional', { label: 'x' }, { width: 200 });
    expectTypeOf(manager.openWindow).toBeCallableWith('plain');
    expectTypeOf(manager.openWindow).toBeCallableWith('plain', undefined, { id: 'fixed' });
  });

  it('rejects wrong and unknown props', () => {
    // @ts-expect-error `name` must be a string
    manager.openWindow('greeting', { name: 42 });
    // @ts-expect-error `label` must be a string
    manager.openWindow('optional', { label: true });
    // @ts-expect-error unknown prop
    manager.openWindow('greeting', { name: 'Ada', age: 3 });
  });

  it('rejects unknown keys', () => {
    // @ts-expect-error not a registered key
    manager.openWindow('missing');
    // @ts-expect-error not a registered key
    manager.openByKey('missing');
  });

  it('resolves component props and argument tuples per key', () => {
    expectTypeOf<WebWindowComponentProps<TestRegistry, 'greeting'>>().toEqualTypeOf<{ name: string }>();
    expectTypeOf<WebWindowComponentProps<TestRegistry, 'optional'>>().toEqualTypeOf<{ label?: string }>();
    expectTypeOf<OpenWebWindowArgs<{ name: string }>>().toEqualTypeOf<[props: { name: string }, options?: WebWindowOptions]>();
    expectTypeOf<OpenWebWindowArgs<{ label?: string }>>().toEqualTypeOf<
      [props?: { label?: string }, options?: WebWindowOptions]
    >();
    expectTypeOf<WebWindowKey<TestRegistry>>().toEqualTypeOf<'plain' | 'greeting' | 'optional' | 'limited' | 'dialog' | 'hidden'>();
  });
});

describe('WebWindowOptions', () => {
  it('accepts known fields', () => {
    expectTypeOf(manager.openWindow).toBeCallableWith('plain', {}, {
      id: 'a',
      ifExists: 'update',
      title: 'Title',
      view: 'maximized',
      modal: true,
      anchor: 'bottom-right',
      placement: 'smart',
      opacity: { inactive: 0.8 },
      animation: { enter: 'zoom', exit: 'fade', duration: 120 },
      chrome: 'none',
      beforeClose: () => Promise.resolve(true),
      onClose: (result: unknown) => void result
    });
  });

  it('rejects unknown fields and a minimized initial view', () => {
    // @ts-expect-error unknown option
    manager.openWindow('plain', {}, { color: 'red' });
    // @ts-expect-error windows can't open minimized
    manager.openWindow('plain', {}, { view: 'minimized' });
    // @ts-expect-error invalid anchor
    manager.openWindow('plain', {}, { anchor: 'middle' });
    // @ts-expect-error invalid ifExists
    manager.openWindow('plain', {}, { ifExists: 'replace' });
    expectTypeOf<NonNullable<WebWindowOptions['view']>>().toEqualTypeOf<'normal' | 'maximized'>();
  });
});

describe('openByKey', () => {
  it('accepts any registered key with untyped record props', () => {
    expectTypeOf(manager.openByKey).toBeCallableWith('greeting');
    expectTypeOf(manager.openByKey).toBeCallableWith('greeting', { anything: 1 });
    expectTypeOf(manager.openByKey).toBeCallableWith('dialog', { message: 'x' }, { modal: true });
    expectTypeOf(manager.openByKey).parameter(0).toEqualTypeOf<WebWindowKey<TestRegistry>>();
    expectTypeOf(manager.openByKey).parameter(1).toEqualTypeOf<Record<string, unknown> | undefined>();
    expectTypeOf(manager.openByKey).returns.toEqualTypeOf<WebWindowHandle>();
  });

  it('accepts search result keys', () => {
    const [result] = manager.getSearchableEntries();
    expectTypeOf(result.key).toEqualTypeOf<WebWindowKey<TestRegistry>>();
    expectTypeOf(manager.openByKey).toBeCallableWith(result.key);
    expectTypeOf<WebWindowSearchResult<'a'>['entry']['key']>().toEqualTypeOf<'a'>();
  });
});

describe('handles and results', () => {
  it('returns a WebWindowHandle with an unknown result', () => {
    const handle = manager.openWindow('plain');
    expectTypeOf(handle).toEqualTypeOf<WebWindowHandle>();
    expectTypeOf(handle.id).toBeString();
    expectTypeOf(handle.result).toEqualTypeOf<Promise<unknown>>();
    expectTypeOf(handle.close).toEqualTypeOf<(result?: unknown) => Promise<boolean>>();
    expectTypeOf(handle.update).parameter(0).toEqualTypeOf<WebWindowUpdate>();
  });

  it('types the close result of useWebWindow<TResult>()', () => {
    const controls = useWebWindow<boolean>();
    expectTypeOf(controls).toEqualTypeOf<WebWindowControls<boolean>>();
    expectTypeOf(controls.close).parameter(0).toEqualTypeOf<boolean | undefined>();
    expectTypeOf(controls.close).returns.toEqualTypeOf<Promise<boolean>>();
    expectTypeOf(controls.view).toEqualTypeOf<WebWindowView>();
    // @ts-expect-error result must be a boolean
    void controls.close('yes');
    expectTypeOf(useWebWindow().close).parameter(0).toEqualTypeOf<unknown>();
  });
});

describe('managers', () => {
  it('createWebWindows infers the registry', () => {
    const registry = defineWebWindowRegistry({
      note: { component: (props: { text: string; pinned?: boolean }) => props.text, title: 'Note' }
    });
    const notes = createWebWindows({ registry });
    expectTypeOf(notes).toEqualTypeOf<WebWindowManager<typeof registry>>();
    expectTypeOf(notes.openWindow).toBeCallableWith('note', { text: 'a' });
    // @ts-expect-error `text` is required
    notes.openWindow('note', { pinned: true });
  });

  it('a specific manager is assignable to AnyWebWindowManager', () => {
    expectTypeOf(manager).toEqualTypeOf<WebWindowManager<TestRegistry>>();
    expectTypeOf(manager).toExtend<AnyWebWindowManager>();
    const accept = (any: AnyWebWindowManager) => any;
    accept(manager);
  });

  it('types onLimitExceeded with registry keys', () => {
    createWebWindows({
      registry: manager.registry,
      onLimitExceeded: (info) => {
        expectTypeOf(info.key).toEqualTypeOf<WebWindowKey<TestRegistry>>();
        expectTypeOf(info.maxInstances).toBeNumber();
        expectTypeOf(info.focusedId).toBeString();
      }
    });
  });
});

describe('registry', () => {
  it('types entry defaults as options without id and ifExists', () => {
    expectTypeOf<NonNullable<WebWindowRegistryEntry['defaults']>>().toEqualTypeOf<Omit<WebWindowOptions, 'id' | 'ifExists'>>();
    defineWebWindowRegistry({ ok: { component: () => null, title: 'Ok', defaults: { modal: true, width: 300 } } });
    // @ts-expect-error `id` is not allowed in defaults
    defineWebWindowRegistry({ bad: { component: () => null, title: 'Bad', defaults: { id: 'x' } } });
    // @ts-expect-error `title` is required
    defineWebWindowRegistry({ bad: { component: () => null } });
    // @ts-expect-error `view: 'minimized'` is not allowed in defaults
    defineWebWindowRegistry({ bad: { component: () => null, title: 'Bad', defaults: { view: 'minimized' } } });
  });

  it('keeps literal entry types', () => {
    expectTypeOf(manager.registry.dialog.defaults.anchor).toEqualTypeOf<'center'>();
    expectTypeOf(manager.registry.limited.maxInstances).toEqualTypeOf<2>();
  });
});

describe('exported types', () => {
  it('exposes the public instance and config shapes', () => {
    expectTypeOf<WebWindowInstance['config']>().toEqualTypeOf<WebWindowConfig>();
    expectTypeOf<WebWindowInstance['view']>().toEqualTypeOf<WebWindowView>();
    expectTypeOf<WebWindowInstance['restoreView']>().toEqualTypeOf<'normal' | 'maximized'>();
    expectTypeOf<WebWindowInstance['status']>().toEqualTypeOf<'open' | 'closing'>();
    expectTypeOf<WebWindowConfig['closable']>().toEqualTypeOf<boolean>();
    expectTypeOf<WebWindowConfig['title']>().toEqualTypeOf<ReactNode>();
  });

  it('WebWindowUpdate allows geometry and a subset of config, and null anchor', () => {
    expectTypeOf<{ x: number; title: string; anchor: null }>().toExtend<WebWindowUpdate>();
    expectTypeOf<{ modal: boolean }>().not.toExtend<WebWindowUpdate>();
  });

  it('WebWindowLayoutSnapshot is versioned', () => {
    expectTypeOf<WebWindowLayoutSnapshot['version']>().toEqualTypeOf<1>();
    expectTypeOf(manager.getLayoutSnapshot).returns.toEqualTypeOf<WebWindowLayoutSnapshot>();
    expectTypeOf(manager.restoreLayout).parameter(0).toEqualTypeOf<WebWindowLayoutSnapshot>();
  });

  it('WebWindowChromeProps describes window, controls and drag handle', () => {
    expectTypeOf<WebWindowChromeProps['window']['titleId']>().toBeString();
    expectTypeOf<WebWindowChromeProps['controls']['close']>().toEqualTypeOf<() => void>();
    expectTypeOf<WebWindowChromeProps['dragHandleProps']>().toEqualTypeOf<{ className?: string; onDoubleClick?: () => void }>();
    expectTypeOf<WebWindowChromeProps['children']>().toEqualTypeOf<ReactNode>();
  });

  it('WebWindowDockGroup holds instances', () => {
    expectTypeOf<WebWindowDockGroup['windows']>().toEqualTypeOf<WebWindowInstance[]>();
  });
});

describe('favorites', () => {
  it('only accepts registry keys', () => {
    manager.setFavorite('plain', true);
    manager.toggleFavorite('greeting');
    manager.setFavorites(['plain', 'dialog']);
    // @ts-expect-error unknown key
    manager.setFavorite('nope', true);
    // @ts-expect-error unknown key
    manager.toggleFavorite('nope');
    // @ts-expect-error unknown key
    manager.setFavorites(['plain', 'nope']);
    expectTypeOf(manager.getFavorites()).toEqualTypeOf<WebWindowKey<TestRegistry>[]>();
  });

  it('accepts stored (untyped) keys as the initial list and types onChange', () => {
    const stored: string[] = JSON.parse('[]');
    createTestManager({
      favorites: {
        initial: stored,
        onChange: (keys) => expectTypeOf(keys).toEqualTypeOf<WebWindowKey<TestRegistry>[]>()
      }
    });
  });

  it('useWebWindowFavorites returns typed keys', () => {
    expectTypeOf(useWebWindowFavorites(manager)).toEqualTypeOf<WebWindowFavorite<WebWindowKey<TestRegistry>>[]>();
    expectTypeOf<WebWindowFavorite['openCount']>().toBeNumber();
  });

  it('useWebWindow exposes the favorite state of its window', () => {
    expectTypeOf<WebWindowControls<unknown>['isFavorite']>().toBeBoolean();
    expectTypeOf<WebWindowControls<unknown>['toggleFavorite']>().toEqualTypeOf<() => void>();
  });

  it('registry entries can be favorites by default', () => {
    expectTypeOf<WebWindowRegistryEntry['favorite']>().toEqualTypeOf<boolean | undefined>();
  });
});
