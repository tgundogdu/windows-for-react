import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { WebWindowHost } from '../../src';
import { createTestManager } from '../support/fixtures';

describe('test setup (jsdom)', () => {
  it('renders an opened window and returns the clicked result', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);

    let handle!: ReturnType<typeof manager.openWindow>;
    act(() => {
      handle = manager.openWindow('dialog', { message: 'Delete?' });
    });

    expect(screen.getByRole('dialog', { name: 'Confirm' })).toBeTruthy();
    expect(screen.getByText('Delete?')).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
    await expect(handle.result).resolves.toBe(true);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
