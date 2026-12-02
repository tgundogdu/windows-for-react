import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WEB_WINDOW_DEFAULT_LAYOUT } from '../../src/defaults';
import { resolveConfig } from '../../src/manager/resolve-config';
import { buildSnapshot, isSupportedSnapshot, pickSnapshotOptions } from '../../src/manager/snapshot';
import type { WebWindowInstance, WebWindowLayoutSnapshot, WebWindowOptions, WebWindowSnapshotOptions } from '../../src/types';

const createInstance = (
  id: string,
  options: WebWindowOptions = {},
  overrides: Partial<WebWindowInstance> = {}
): WebWindowInstance => ({
  id,
  key: 'notes',
  props: {},
  config: resolveConfig(options, { component: () => null, title: 'Notes' }, WEB_WINDOW_DEFAULT_LAYOUT),
  rect: { x: 10, y: 20, width: 300, height: 200 },
  view: 'normal',
  restoreView: 'normal',
  status: 'open',
  ...overrides
});

const bounds = { width: 1024, height: 768 };

afterEach(() => {
  vi.restoreAllMocks();
});

describe('pickSnapshotOptions', () => {
  it('keeps every serializable option that is set', () => {
    const options: WebWindowSnapshotOptions = {
      minWidth: 100,
      minHeight: 80,
      maxWidth: 900,
      maxHeight: 700,
      anchor: 'top-left',
      aspectRatio: 1.5,
      opacity: { active: 1, inactive: 0.8 },
      animation: { enter: 'fade' },
      modal: true,
      alwaysOnTop: false,
      draggable: false,
      resizable: false,
      closable: false,
      minimizable: false,
      showInDock: false,
      maximizable: false,
      closeOnEscape: true,
      closeOnBackdropClick: true,
      className: 'custom',
      title: 'Title',
      chrome: 'none'
    };
    expect(pickSnapshotOptions(options)).toEqual(options);
  });

  it('leaves out geometry, ids, callbacks and undefined values', () => {
    const picked = pickSnapshotOptions({
      id: 'fixed',
      ifExists: 'update',
      x: 1,
      y: 2,
      width: 300,
      height: 200,
      view: 'maximized',
      placement: 'center',
      beforeClose: () => true,
      onClose: () => {},
      modal: undefined,
      resizable: true
    });
    expect(picked).toEqual({ resizable: true });
    expect('modal' in picked).toBe(false);
  });

  it('keeps the title only when it is a string', () => {
    expect(pickSnapshotOptions({ title: createElement('b', null, 'Bold') })).toEqual({});
    expect(pickSnapshotOptions({ title: '' })).toEqual({ title: '' });
  });

  it('keeps the chrome only for the built-in values', () => {
    const CustomChrome = () => null;
    expect(pickSnapshotOptions({ chrome: CustomChrome })).toEqual({});
    expect(pickSnapshotOptions({ chrome: 'default' })).toEqual({ chrome: 'default' });
  });

  it('leaves out icon and React nodes', () => {
    expect(pickSnapshotOptions({ icon: createElement('span') })).toEqual({});
  });
});

describe('buildSnapshot', () => {
  it('builds a version 1 snapshot with bounds, active id and windows in order', () => {
    const first = createInstance('a', {}, { props: { text: 'hi', count: 2, nested: { list: [1, 2] } } });
    const second = createInstance('b', {}, { view: 'minimized', restoreView: 'maximized' });

    const snapshot = buildSnapshot({ instances: [first, second], activeId: 'a', bounds, getSnapshotOptions: () => ({ resizable: false }) });

    expect(snapshot).toEqual({
      version: 1,
      bounds,
      activeId: 'a',
      windows: [
        {
          id: 'a',
          key: 'notes',
          props: { text: 'hi', count: 2, nested: { list: [1, 2] } },
          rect: { x: 10, y: 20, width: 300, height: 200 },
          view: 'normal',
          restoreView: 'normal',
          options: { resizable: false, title: 'Notes' }
        },
        {
          id: 'b',
          key: 'notes',
          props: {},
          rect: { x: 10, y: 20, width: 300, height: 200 },
          view: 'minimized',
          restoreView: 'maximized',
          options: { resizable: false, title: 'Notes' }
        }
      ]
    });
  });

  it('is JSON round-trippable', () => {
    const snapshot = buildSnapshot({ instances: [createInstance('a')], activeId: null, bounds, getSnapshotOptions: () => undefined });
    expect(JSON.parse(JSON.stringify(snapshot))).toEqual(snapshot);
  });

  it('returns no windows for an empty list', () => {
    expect(buildSnapshot({ instances: [], activeId: null, bounds, getSnapshotOptions: () => undefined })).toEqual({
      version: 1,
      bounds,
      activeId: null,
      windows: []
    });
  });

  it('uses the current string title over the original option title', () => {
    const instance = createInstance('a', { title: 'Renamed' });
    const snapshot = buildSnapshot({ instances: [instance], activeId: null, bounds, getSnapshotOptions: () => ({ title: 'Original' }) });
    expect(snapshot.windows[0].options.title).toBe('Renamed');
  });

  it('keeps the original option title when the current title is not a string', () => {
    const instance = createInstance('a', { title: createElement('b', null, 'Bold') });
    const snapshot = buildSnapshot({ instances: [instance], activeId: null, bounds, getSnapshotOptions: () => ({ title: 'Original' }) });
    expect(snapshot.windows[0].options.title).toBe('Original');
  });

  it('uses the current anchor and drops a released one', () => {
    const anchored = createInstance('a', { anchor: 'bottom-left' });
    const released = createInstance('b');
    const snapshot = buildSnapshot({
      instances: [anchored, released],
      activeId: null,
      bounds,
      getSnapshotOptions: () => ({ anchor: 'top-right' })
    });
    expect(snapshot.windows[0].options.anchor).toBe('bottom-left');
    expect(snapshot.windows[1].options.anchor).toBeUndefined();
  });

  it('drops non-serializable props and warns once per window', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const instance = createInstance('w1', {}, {
      props: {
        label: 'kept',
        onSave: () => {},
        token: Symbol('token'),
        element: createElement('div'),
        nested: { callback: () => {}, value: 3 }
      }
    });

    const snapshot = buildSnapshot({ instances: [instance], activeId: null, bounds, getSnapshotOptions: () => undefined });

    expect(snapshot.windows[0].props).toEqual({ label: 'kept', nested: { value: 3 } });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('"w1"');
    expect(warn.mock.calls[0][0]).toContain('onSave, token, element, callback');
  });

  it('does not warn for serializable props', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    buildSnapshot({ instances: [createInstance('a', {}, { props: { a: 1 } })], activeId: null, bounds, getSnapshotOptions: () => undefined });
    expect(warn).not.toHaveBeenCalled();
  });
});

describe('isSupportedSnapshot', () => {
  const valid: WebWindowLayoutSnapshot = { version: 1, bounds, activeId: null, windows: [] };

  it('accepts a version 1 snapshot', () => {
    expect(isSupportedSnapshot(valid)).toBe(true);
  });

  it('rejects undefined, other versions and missing windows', () => {
    expect(isSupportedSnapshot(undefined)).toBe(false);
    expect(isSupportedSnapshot({ ...valid, version: 2 } as unknown as WebWindowLayoutSnapshot)).toBe(false);
    expect(isSupportedSnapshot({ ...valid, windows: undefined } as unknown as WebWindowLayoutSnapshot)).toBe(false);
    expect(isSupportedSnapshot({ ...valid, windows: {} } as unknown as WebWindowLayoutSnapshot)).toBe(false);
  });
});
