# react-web-windows

Desktop-style windows for React. Register your components once, then open any of them in a draggable,
resizable window from anywhere in your app, including code outside React.

- Unlimited windows with z-order, focus, minimize, maximize and modal windows
- Optional dock (taskbar) with grouping, icon/label modes and window actions
- Anchored windows (9 positions), aspect ratio lock, opacity, enter/exit animations
- Layout snapshots: save the open windows and restore them later
- Registry search (language-neutral, accent-insensitive)
- Plain CSS themed with CSS variables, no Tailwind or UI library required
- Written in TypeScript, works in plain JavaScript projects too

## Install

```bash
npm install react-web-windows
```

## Requirements

| | Minimum |
|---|---|
| React / React DOM | 18 |
| Browsers | Chrome / Edge 99, Firefox 97, Safari 15.4 (macOS and iOS), all from early 2022 |
| Module format | ESM only, no CommonJS build |
| TypeScript (optional) | `moduleResolution` set to `bundler`, `node16` or `nodenext` |

The browser floor comes from the stylesheet: it lives in a CSS cascade layer (`@layer`), which older
browsers ignore entirely. The JavaScript itself targets ES2022. Without the Web Animations API or with
`prefers-reduced-motion: reduce`, windows simply open and close without animation.

## Quick start

```jsx
// windows.js
import { createWebWindows, defineWebWindowRegistry } from 'react-web-windows';
import { CustomerList } from './customer-list';
import { ConfirmDialog } from './confirm-dialog';

const registry = defineWebWindowRegistry({
  'customer-list': { component: CustomerList, title: 'Customers' },
  'confirm-dialog': {
    component: ConfirmDialog,
    title: 'Confirm',
    defaults: { modal: true, anchor: 'center', width: 380, height: 190, showInDock: false }
  }
});

export const webWindows = createWebWindows({ registry });
```

```jsx
// main.jsx
import { WebWindowDock, WebWindowHost } from 'react-web-windows';
import 'react-web-windows/styles.css';
import { webWindows } from './windows';

export const App = () => (
  <>
    <button onClick={() => webWindows.openWindow('customer-list')}>Customers</button>
    <WebWindowHost manager={webWindows} />
    <WebWindowDock manager={webWindows} />
  </>
);
```

`openWindow(key, props?, options?)` returns a handle. `options.id` makes a window unique; without it an id
is generated, so the same module can be opened many times.

```js
const handle = webWindows.openWindow('confirm-dialog', { message: 'Delete 3 records?' });
const confirmed = await handle.result; // value passed to close(result), or undefined
```

## Inside a window

```jsx
import { useWebWindow, useWebWindowCloseGuard } from 'react-web-windows';

export const ConfirmDialog = ({ message }) => {
  const { close, setTitle, isActive } = useWebWindow();
  useWebWindowCloseGuard(() => window.confirm('Discard changes?'));

  return (
    <div>
      <p>{message}</p>
      <button onClick={() => close(true)}>Yes</button>
      <button onClick={() => close(false)}>No</button>
    </div>
  );
};
```

## Window options

| Option | Description |
|---|---|
| `id`, `ifExists` | Unique window id; `'focus'` (default) or `'update'` when it is already open |
| `title`, `icon` | Override the registry title and icon |
| `x`, `y`, `width`, `height`, `minWidth`, `minHeight`, `maxWidth`, `maxHeight` | Geometry |
| `placement` | `'cascade'`, `'center'`, `'smart'` or your own function |
| `anchor` | Pins the window to one of 9 positions (`'center'`, `'top-right'` …); kept on resize |
| `aspectRatio` | Locks the content ratio (`16 / 9`, or `true` for the initial ratio) |
| `opacity` | Number, or `{ active, inactive, dragging }` |
| `animation` | `'fade'`, `'zoom'`, `'slide-up'`, `'pop'`, `'flip-x'`, `'none'` or `{ enter, exit, duration }` |
| `view` | `'normal'` or `'maximized'` (initial view) |
| `modal`, `alwaysOnTop` | Stacking layers; modal windows get a backdrop and block windows below |
| `draggable`, `resizable`, `closable`, `minimizable`, `maximizable` | Interaction switches |
| `showInDock` | `false` hides the window from the dock |
| `favoritable` | Shows a star button in the default title bar that toggles the window's key in the favorites |
| `closeOnEscape`, `closeOnBackdropClick` | Closing shortcuts |
| `chrome` | `'default'`, `'none'` or your own title bar component |
| `beforeClose`, `onClose` | Close guard and close callback |

Registry entries accept the same options under `defaults`, plus `description`, `keywords`, `category`,
`searchable`, `maxInstances` and `favorite`.

## Favorites

Favorites are registry keys (modules), not open windows: one favorite opens a fresh window of that module.
Storing them is up to you; the manager only keeps the list and reports changes.

```js
const webWindows = createWebWindows({
  registry,
  favorites: {
    initial: JSON.parse(localStorage.getItem('favorites') ?? 'null') ?? undefined,
    onChange: (keys) => localStorage.setItem('favorites', JSON.stringify(keys))
  }
});

webWindows.toggleFavorite('notes');      // also setFavorite(key, bool), setFavorites(keys), isFavorite, getFavorites
```

Without `initial`, entries with `favorite: true` in the registry start as favorites. Unknown keys (e.g. removed
from the registry) and duplicates are dropped.

```jsx
const favorites = useWebWindowFavorites(webWindows);

favorites.map(({ key, title, icon: Icon, openCount, open }) => (
  <button key={key} onClick={() => open()}>{title}{openCount > 0 && ` (${openCount})`}</button>
));
```

Inside a window, `useWebWindow()` returns `isFavorite` and `toggleFavorite` for the window's own key, and
`favoritable: true` adds a star button to the default title bar. `open()` passes no props, so favorites suit
modules without required props. The dock doesn't list favorites; build your own bar with the hook if needed.

## Theming

Styles live in the `react-web-windows` cascade layer and are driven by CSS variables:

```css
:root {
  --rww-bg: #fff;
  --rww-fg: #111;
  --rww-border: #e5e5e5;
  --rww-radius: 10px;
  --rww-header-bg: #fafafa;
  --rww-shadow-active: 0 12px 32px rgb(0 0 0 / 0.18);
}
```

Available variables: `--rww-bg`, `--rww-fg`, `--rww-muted-fg`, `--rww-border`, `--rww-radius`, `--rww-shadow`,
`--rww-shadow-active`, `--rww-header-bg`, `--rww-header-bg-inactive`, `--rww-header-height`,
`--rww-control-hover-bg`, `--rww-danger-bg`, `--rww-danger-fg`, `--rww-favorite-fg`, `--rww-focus-ring`, `--rww-backdrop`,
`--rww-badge-bg`, `--rww-badge-fg`, `--rww-popover-shadow`, `--rww-font-family`, `--rww-font-size`.

With Tailwind CSS v4, declare the layer order so utilities still win:

```css
@layer theme, base, react-web-windows, components, utilities;
```

Every component also accepts `className` / `classNames` for your own classes.

## Framework notes

- **Next.js (App Router):** the bundle is marked `'use client'`; render `WebWindowHost` in a client component.
- **TypeScript:** types ship with the package. `openWindow` infers each module's props from the registry.

## License

MIT
