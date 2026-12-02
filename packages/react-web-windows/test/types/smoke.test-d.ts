import { describe, expectTypeOf, it } from 'vitest';
import { createTestManager } from '../support/fixtures';

describe('test setup (types)', () => {
  it('requires the props of a module with required props', () => {
    const manager = createTestManager();
    expectTypeOf(manager.openWindow).toBeCallableWith('greeting', { name: 'Ada' });
    // @ts-expect-error `name` is required
    manager.openWindow('greeting');
  });
});
