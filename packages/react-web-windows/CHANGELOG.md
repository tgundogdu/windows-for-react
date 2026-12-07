# react-web-windows

## 0.4.0

### Minor Changes

- 2ff25ab: Right-to-left support and an Arabic language pack.
  
  - New manager option `direction: 'ltr' | 'rtl'` (default `'ltr'`) with `setDirection()` / `getDirection()`.
  - In RTL the window layer, the dock and its popovers get `dir="rtl"`: the title bar, dock and menus mirror, and
    Left/Right arrow keys in menus swap.
  - Built-in placements (`cascade`, `smart`) and `arrange()` start from the top right in RTL; custom placements
    receive `direction` in their context. Open windows keep their place when the direction changes.
  - The stylesheet uses logical properties only (`padding-inline`, `inset-inline-end`).
  - New language pack: `react-web-windows/locales/ar`.

## 0.3.0

### Minor Changes

- 9bca84c: Multi-language support.
  
  - Every text the package renders now comes from one dictionary on the manager: `createWebWindows({ messages })`,
    `setMessages()` to switch languages at runtime, `getMessages()` and `useWebWindowMessages(manager)`. Partial
    dictionaries fall back to English.
  - 17 built-in language packs as separate entry points: `react-web-windows/locales/<code>` for `en`, `tr`, `de`,
    `fr`, `es`, `it`, `pt-BR`, `nl`, `pl`, `ru`, `uk`, `ja`, `ko`, `zh-CN`, `sv`, `hi` and `id`.
  - `getEntryText(key, entry)` translates registry titles, descriptions and keywords with the app's own i18n tool;
    `refreshEntryTexts()` updates the dock, favorites, search and the titles of open windows after a language change.
    Windows opened with their own `title` keep it.
  - The default loading and error fallbacks are translated too.
  
  **Breaking changes**
  
  - `WebWindowHost` and `WebWindowDock` no longer accept `labels`. Pass the texts to the manager instead:
    `createWebWindows({ registry, messages: { window: { close: 'Kapat' }, dock: { tile: 'Döşe' } } })`.
  - Custom chromes receive `messages` (`messages.window.close` …) instead of `labels`.
  - `defaultWebWindowDockActions(manager)` takes no labels argument; it uses the manager's messages.
  - `WebWindowLabels`, `WebWindowDockLabels` and `WEB_WINDOW_DEFAULT_DOCK_LABELS` are removed; use
    `WebWindowMessages` and the `en` pack.
  - Layout snapshots no longer store registry titles, so restored windows show the title of the current language.

## 0.2.0

### Minor Changes

- d96f409: Styles no longer live in a CSS cascade layer, so global element rules of the app (for example `button {}`) can't override the window controls anymore. Every selector weighs exactly one class (states are wrapped in `:where()`), and the `--rww-*` defaults sit on `:where(:root)`, so your own classes and variables still override the package.
  
  **Migration:** if you use Tailwind CSS v4 (or other cascade layers), drop the `@layer theme, base, react-web-windows, components, utilities;` line and import the stylesheet into a layer instead: `@import "react-web-windows/styles.css" layer(components);`. Without layers, import the stylesheet once before your own CSS.

## 0.1.1

### Patch Changes

- a0236d8: Add `repository`, `homepage` and `bugs` links to the package metadata. Releases are now published from GitHub Actions with npm trusted publishing and provenance.
