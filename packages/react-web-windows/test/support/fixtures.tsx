import { createWebWindows, defineWebWindowRegistry, useWebWindow, type WebWindowManagerConfig } from '../../src';

/** Minimal window bodies shared by the tests. */
export const Plain = () => <p>plain body</p>;

export const Greeting = ({ name }: { name: string }) => <p>Hello {name}</p>;

export const Optional = ({ label = 'default label' }: { label?: string }) => <p>{label}</p>;

export const ResultDialog = ({ message }: { message: string }) => {
  const { close } = useWebWindow<boolean>();
  return (
    <div>
      <p>{message}</p>
      <button type="button" onClick={() => void close(false)}>
        No
      </button>
      <button type="button" onClick={() => void close(true)}>
        Yes
      </button>
    </div>
  );
};

const NoIcon = () => null;

export const testRegistry = defineWebWindowRegistry({
  plain: { component: Plain, title: 'Plain', description: 'A plain window', keywords: ['simple'], category: 'Basics' },
  greeting: { component: Greeting, title: 'Greeting', category: 'Basics', icon: NoIcon },
  optional: { component: Optional, title: 'Optional props' },
  limited: { component: Plain, title: 'Limited', maxInstances: 2 },
  dialog: {
    component: ResultDialog,
    title: 'Confirm',
    defaults: { modal: true, anchor: 'center', width: 300, height: 150, showInDock: false }
  },
  hidden: { component: Plain, title: 'Hidden from search', searchable: false }
});

export type TestRegistry = typeof testRegistry;

/** Fresh manager per test; animations are off unless a test opts in. */
export const createTestManager = (config: Partial<WebWindowManagerConfig<TestRegistry>> = {}) =>
  createWebWindows({
    registry: testRegistry,
    ...config,
    layout: { animation: { enter: 'none', exit: 'none' }, ...config.layout }
  });
