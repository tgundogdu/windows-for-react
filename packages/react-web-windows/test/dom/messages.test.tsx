import { act, render, renderHook, screen, within } from '@testing-library/react';
import { lazy, type ComponentType } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  createWebWindows,
  defineWebWindowRegistry,
  useWebWindowFavorites,
  useWebWindowMessages,
  useWebWindowSearch,
  WebWindowHost
} from '../../src';
import { de } from '../../src/locales/de';
import { en } from '../../src/locales/en';
import { tr } from '../../src/locales/tr';
import { createTestManager } from '../support/fixtures';

const getFrame = (name: string) => screen.getByRole('dialog', { name });

describe('WebWindowHost language switch', () => {
  it('re-renders the title bar buttons after setMessages', () => {
    const manager = createTestManager({ defaults: { favoritable: true } });
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('plain');
    });
    expect(within(getFrame('Plain')).getByRole('button', { name: en.window.close })).toBeTruthy();

    act(() => manager.setMessages(tr));
    const frame = getFrame('Plain');
    for (const label of [tr.window.minimize, tr.window.maximize, tr.window.close, tr.window.addFavorite]) {
      expect(within(frame).getByRole('button', { name: label })).toBeTruthy();
    }
  });

  it('updates the window title after refreshEntryTexts', () => {
    let language = 'en';
    const manager = createTestManager({
      getEntryText: (key, entry) => (language === 'tr' && key === 'plain' ? { title: 'Sade' } : { title: entry.title })
    });
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('plain');
    });
    expect(getFrame('Plain')).toBeTruthy();

    language = 'tr';
    act(() => manager.refreshEntryTexts());
    expect(getFrame('Sade')).toBeTruthy();
  });

  it('translates the default loading fallback', () => {
    const LazyBody = lazy(() => new Promise<{ default: ComponentType }>(() => {}));
    const manager = createWebWindows({
      registry: defineWebWindowRegistry({ lazy: { component: LazyBody, title: 'Lazy' } }),
      layout: { animation: false },
      messages: tr
    });
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('lazy');
    });
    expect(within(getFrame('Lazy')).getByText(tr.fallback.loading)).toBeTruthy();

    act(() => manager.setMessages(de));
    expect(within(getFrame('Lazy')).getByText(de.fallback.loading)).toBeTruthy();
  });

  it('translates the default error fallback', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('kaboom');
    };
    const manager = createWebWindows({
      registry: defineWebWindowRegistry({ broken: { component: Broken, title: 'Broken' } }),
      layout: { animation: false },
      messages: tr
    });
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('broken');
    });

    const frame = getFrame('Broken');
    expect(within(frame).getByText(tr.fallback.errorTitle)).toBeTruthy();
    expect(within(frame).getByRole('button', { name: tr.fallback.retry })).toBeTruthy();
  });
});

describe('text hooks', () => {
  it('useWebWindowMessages follows setMessages', () => {
    const manager = createTestManager();
    const { result } = renderHook(() => useWebWindowMessages(manager));
    expect(result.current).toEqual(en);

    act(() => manager.setMessages(tr));
    expect(result.current).toEqual(tr);
  });

  it('useWebWindowFavorites and useWebWindowSearch follow refreshEntryTexts', () => {
    let language = 'en';
    const manager = createTestManager({
      favorites: { initial: ['plain'] },
      getEntryText: (key, entry) =>
        language === 'tr' && key === 'plain' ? { title: 'Sade', description: 'Sade bir pencere' } : { title: entry.title }
    });
    const favorites = renderHook(() => useWebWindowFavorites(manager));
    const search = renderHook(() => useWebWindowSearch(manager, 'sade'));
    expect(favorites.result.current[0].title).toBe('Plain');
    expect(search.result.current).toEqual([]);

    language = 'tr';
    act(() => manager.refreshEntryTexts());
    expect(favorites.result.current[0]).toMatchObject({ title: 'Sade', description: 'Sade bir pencere' });
    expect(search.result.current.map((result) => result.entry.key)).toEqual(['plain']);
  });
});
