# react-web-windows

Desktop-style windows for React. Register your components once, then open any of them in a draggable,
resizable window from anywhere in your app, including code outside React.

**[Live demo](https://tgundogdu.github.io/windows-for-react/)**

- Unlimited windows with z-order, focus, minimize, maximize and modal windows
- Optional dock (taskbar) with grouping, icon/label modes and window actions
- Anchored windows (9 positions), aspect ratio lock, opacity, enter/exit animations
- Layout snapshots: save the open windows and restore them later
- Registry search (language-neutral, accent-insensitive)
- 18 built-in languages, runtime language switching, works with any i18n library
- Right-to-left support (mirrored title bar, dock and window placement)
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
| Browsers | Chrome / Edge 93, Firefox 92, Safari 15.4 (macOS and iOS) |
| Module format | ESM only, no CommonJS build |
| TypeScript (optional) | `moduleResolution` set to `bundler`, `node16` or `nodenext` |

The JavaScript targets ES2022 (`Object.hasOwn` sets the floor above); the stylesheet needs `:where()`, which
those browsers already support. Without the Web Animations API or with `prefers-reduced-motion: reduce`,
windows simply open and close without animation.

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

## Languages

Every text the package renders (title bar buttons, dock, loading and error fallbacks) comes from one
dictionary on the manager. English is the default; built-in packs are separate entry points, so only the
languages you import end up in your bundle.

```js
import { de } from 'react-web-windows/locales/de';
import { tr } from 'react-web-windows/locales/tr';

const webWindows = createWebWindows({ registry, messages: tr });

webWindows.setMessages(de); // switch at runtime: open windows, dock and fallbacks update
```

| Code | Language | Import | | Code | Language | Import |
|---|---|---|---|---|---|---|
| `en` | English | `en` | | `pl` | Polish | `pl` |
| `tr` | Turkish | `tr` | | `ru` | Russian | `ru` |
| `de` | German | `de` | | `uk` | Ukrainian | `uk` |
| `fr` | French | `fr` | | `ja` | Japanese | `ja` |
| `es` | Spanish | `es` | | `ko` | Korean | `ko` |
| `it` | Italian | `it` | | `zh-CN` | Chinese (Simplified) | `zhCN` |
| `pt-BR` | Portuguese (Brazil) | `ptBR` | | `sv` | Swedish | `sv` |
| `nl` | Dutch | `nl` | | `hi` | Hindi | `hi` |
| `ar` | Arabic (RTL) | `ar` | | `id` | Indonesian | `id` |

Pass your own `WebWindowMessages` object for any other language, or a partial one (`{ window: { close: 'Kapat' } }`)
to change a few texts; missing texts fall back to English. Corrections to the built-in packs are welcome.

Registry texts (title, description, keywords) are yours to translate with `getEntryText`, using whatever
i18n library the app already has. Call `refreshEntryTexts()` when the language changes: the dock, favorites,
search and the titles of open windows update. Windows opened with their own `title` (or renamed with
`setTitle`) keep it.

```js
const webWindows = createWebWindows({
  registry,
  messages: tr,
  getEntryText: (key) => ({ title: t(`modules.${key}.title`), description: t(`modules.${key}.description`) })
});

i18n.on('languageChanged', (language) => {
  webWindows.setMessages(packs[language]);
  webWindows.refreshEntryTexts();
});
```

Custom chromes receive the texts as the `messages` prop; custom docks read them with `useWebWindowMessages(manager)`.
`defaultWebWindowDockActions(manager)` labels its actions with the current messages.

## Right-to-left

For Arabic, Hebrew, Persian and other right-to-left languages, set the manager's direction:

```js
import { ar } from 'react-web-windows/locales/ar';

const webWindows = createWebWindows({ registry, messages: ar, direction: 'rtl' });

webWindows.setDirection('ltr'); // e.g. when the language changes: i18n.dir(language) gives 'ltr' or 'rtl'
```

- The window layer and the dock (with its popovers) get `dir="rtl"`: the title bar puts the icon and title on
  the right and the window buttons on the left, dock items and menus flow from the right, and Left/Right arrow
  keys in menus swap.
- Built-in placements (`cascade`, `smart`) and `arrange('tile' | 'cascade')` start from the top right. Custom
  placements receive `direction` in their context.
- Open windows keep their place when the direction changes; only new windows and `arrange` follow it.
- Coordinates stay physical: `x` and anchors such as `'top-left'` always mean the screen's left edge, and layout
  snapshots restore windows at the same screen positions in either direction.
- Your window contents follow the document direction as usual; the layer's `dir` only applies inside it.

## Theming

Plain CSS, driven by CSS variables. Import `react-web-windows/styles.css` once, before your own styles.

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

Every selector weighs exactly one class (states and ancestors are wrapped in `:where()`), and the variable
defaults sit on `:where(:root)`:

- Element rules of your app (`button {}`, `svg {}`, CSS resets) never override the windows.
- Any single class of yours, including `className` / `classNames` on `WebWindowHost` and `WebWindowDock`,
  overrides a package rule when your CSS is loaded after the package stylesheet.
- Your `--rww-*` variables win regardless of load order.

With a framework that uses cascade layers (e.g. Tailwind CSS v4), import the stylesheet into a layer so
utilities still win:

```css
@import "tailwindcss";
@import "react-web-windows/styles.css" layer(components);
```

With TypeScript 6+ and `noUncheckedSideEffectImports`, a CSS import needs type declarations: add
`"types": ["vite/client"]` in Vite projects, or `declare module '*.css';` in a `.d.ts` file elsewhere.

## Framework notes

- **Next.js (App Router):** the bundle is marked `'use client'`; render `WebWindowHost` in a client component.
- **TypeScript:** types ship with the package. `openWindow` infers each module's props from the registry.

## License

MIT
