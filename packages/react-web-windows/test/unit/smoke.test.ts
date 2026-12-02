import { describe, expect, it } from 'vitest';
import { createTestManager } from '../support/fixtures';

describe('test setup (node)', () => {
  it('opens a window and resolves its result on close', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('greeting', { name: 'Ada' });

    expect(manager.isOpen(handle.id)).toBe(true);
    await manager.closeWindow(handle.id, 'done');
    await expect(handle.result).resolves.toBe('done');
    expect(manager.getWindow(handle.id)).toBeUndefined();
  });
});
