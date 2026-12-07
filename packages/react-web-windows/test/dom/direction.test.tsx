import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { WebWindowDock, WebWindowHost } from '../../src';
import { createTestManager } from '../support/fixtures';

const getLayer = () => document.querySelector<HTMLElement>('[data-rww-layer]')!;

describe('direction in the DOM', () => {
  it('sets dir on the window layer and updates it with setDirection', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    expect(getLayer().getAttribute('dir')).toBe('ltr');

    act(() => manager.setDirection('rtl'));
    expect(getLayer().getAttribute('dir')).toBe('rtl');
  });

  it('sets dir on the dock and its portaled popovers', async () => {
    const manager = createTestManager({ direction: 'rtl' });
    const { container } = render(<WebWindowDock manager={manager} />);
    act(() => {
      manager.openWindow('plain');
    });

    expect(container.querySelector('nav')?.getAttribute('dir')).toBe('rtl');

    await userEvent.click(screen.getByRole('button', { name: 'Window actions' }));
    expect(screen.getByRole('menu').getAttribute('dir')).toBe('rtl');
  });

  it('moves through menu items with Left in rtl and Right in ltr', async () => {
    for (const direction of ['rtl', 'ltr'] as const) {
      const manager = createTestManager({ direction });
      const { unmount } = render(<WebWindowDock manager={manager} />);
      act(() => {
        manager.openWindow('plain');
      });

      await userEvent.click(screen.getByRole('button', { name: 'Window actions' }));
      const menu = screen.getByRole('menu');
      const [first, second] = within(menu).getAllByRole('menuitem');
      first.focus();

      fireEvent.keyDown(menu, { key: direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight' });
      expect(document.activeElement).toBe(second);
      fireEvent.keyDown(menu, { key: direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft' });
      expect(document.activeElement).toBe(first);

      unmount();
    }
  });
});
