import { act, renderHook } from '@testing-library/react';
import type { RefObject } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { useAspectRatioLock } from '../../src/hooks/use-aspect-ratio-lock';
import type { WebWindowOptions } from '../../src';
import { createTestManager } from '../support/fixtures';

type TestManager = ReturnType<typeof createTestManager>;
type Size = { width: number; height: number };
type AspectRatio = number | true | null | undefined;

/** jsdom has no layout: an element that only reports the offset size a test gives it. */
const createSizedRef = ({ width, height }: Size): RefObject<HTMLElement | null> => ({
  current: { offsetWidth: width, offsetHeight: height } as HTMLElement
});

/** Frame = content + a 36px chrome (title bar). */
const CHROME_HEIGHT = 36;
const createRefs = (content: Size) => ({
  frameRef: createSizedRef({ width: content.width, height: content.height + CHROME_HEIGHT }),
  contentRef: createSizedRef(content)
});

const openPlain = (manager: TestManager, options: WebWindowOptions = {}) => {
  let id = '';
  act(() => {
    id = manager.openWindow('plain', {}, { width: 400, height: 300, minWidth: 0, minHeight: 0, ...options }).id;
  });
  return id;
};

const renderLock = (
  manager: TestManager,
  id: string,
  aspectRatio: AspectRatio,
  refs: ReturnType<typeof createRefs> = createRefs({ width: 400, height: 264 })
) =>
  renderHook((props: { aspectRatio: AspectRatio; refs: ReturnType<typeof createRefs> }) =>
    useAspectRatioLock({ ...props.refs, manager, id, aspectRatio: props.aspectRatio }),
  { initialProps: { aspectRatio, refs } });

describe('useAspectRatioLock: fixed ratio', () => {
  it('measures the chrome height and fits the window height to the ratio of the content area', () => {
    const manager = createTestManager();
    const id = openPlain(manager);
    const { result } = renderLock(manager, id, 2);

    expect(result.current).toEqual({ lockedRatio: 2, chromeHeight: CHROME_HEIGHT });
    // 400 / 2 = 200 content + 36 chrome
    expect(manager.getWindow(id)!.rect.height).toBe(236);
  });

  it('does not update the window when the height is already within 1px', () => {
    const manager = createTestManager();
    const id = openPlain(manager, { height: 237 });
    const updateWindow = vi.spyOn(manager, 'updateWindow');
    renderLock(manager, id, 2);

    expect(updateWindow).not.toHaveBeenCalled();
    expect(manager.getWindow(id)!.rect.height).toBe(237);
  });

  it('does not resize a maximized window', () => {
    const manager = createTestManager();
    const id = openPlain(manager, { view: 'maximized' });
    const updateWindow = vi.spyOn(manager, 'updateWindow');
    const { result } = renderLock(manager, id, 2);

    expect(updateWindow).not.toHaveBeenCalled();
    expect(result.current.lockedRatio).toBe(2);
  });

  it('refits the height when the ratio changes', () => {
    const manager = createTestManager();
    const id = openPlain(manager);
    const { rerender, result } = renderLock(manager, id, 2);

    rerender({ aspectRatio: 4, refs: createRefs({ width: 400, height: 200 }) });
    expect(result.current.lockedRatio).toBe(4);
    // 400 / 4 = 100 content + 36 chrome
    expect(manager.getWindow(id)!.rect.height).toBe(136);
  });
});

describe('useAspectRatioLock: aspectRatio true (keep the initial ratio)', () => {
  it('locks the initial content ratio without resizing the window', () => {
    const manager = createTestManager();
    const id = openPlain(manager);
    const updateWindow = vi.spyOn(manager, 'updateWindow');
    const { result } = renderLock(manager, id, true, createRefs({ width: 400, height: 200 }));

    expect(result.current).toEqual({ lockedRatio: 2, chromeHeight: CHROME_HEIGHT });
    expect(updateWindow).not.toHaveBeenCalled();
  });

  it('keeps the first measured ratio when the content is measured again', () => {
    const manager = createTestManager();
    const id = openPlain(manager);
    const { rerender, result } = renderLock(manager, id, true, createRefs({ width: 400, height: 200 }));

    rerender({ aspectRatio: true, refs: createRefs({ width: 300, height: 300 }) });
    expect(result.current.lockedRatio).toBe(2);
  });

  it('does not divide by zero when the content has no height yet', () => {
    const manager = createTestManager();
    const id = openPlain(manager);
    const { result } = renderLock(manager, id, true, createRefs({ width: 400, height: 0 }));

    expect(result.current.lockedRatio).toBe(400);
  });
});

describe('useAspectRatioLock: off and missing pieces', () => {
  it.each([null, undefined])('does nothing with aspectRatio %s', (aspectRatio) => {
    const manager = createTestManager();
    const id = openPlain(manager);
    const updateWindow = vi.spyOn(manager, 'updateWindow');
    const { result } = renderLock(manager, id, aspectRatio);

    expect(result.current).toEqual({ lockedRatio: null, chromeHeight: 0 });
    expect(updateWindow).not.toHaveBeenCalled();
  });

  it('does nothing while the frame or content element is not mounted', () => {
    const manager = createTestManager();
    const id = openPlain(manager);
    const updateWindow = vi.spyOn(manager, 'updateWindow');
    const emptyRefs = { frameRef: { current: null }, contentRef: createSizedRef({ width: 400, height: 200 }) };
    const { result } = renderLock(manager, id, 2, emptyRefs);

    expect(result.current.chromeHeight).toBe(0);
    expect(updateWindow).not.toHaveBeenCalled();
  });

  it('does nothing for a window that is not in the manager', () => {
    const manager = createTestManager();
    const updateWindow = vi.spyOn(manager, 'updateWindow');
    const { result } = renderLock(manager, 'missing-id', 2);

    expect(result.current.chromeHeight).toBe(0);
    expect(updateWindow).not.toHaveBeenCalled();
  });
});
