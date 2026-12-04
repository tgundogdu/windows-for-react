---
"react-web-windows": minor
---

Multi-language support.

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
