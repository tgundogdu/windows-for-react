---
"react-web-windows": minor
---

Right-to-left support and an Arabic language pack.

- New manager option `direction: 'ltr' | 'rtl'` (default `'ltr'`) with `setDirection()` / `getDirection()`.
- In RTL the window layer, the dock and its popovers get `dir="rtl"`: the title bar, dock and menus mirror, and
  Left/Right arrow keys in menus swap.
- Built-in placements (`cascade`, `smart`) and `arrange()` start from the top right in RTL; custom placements
  receive `direction` in their context. Open windows keep their place when the direction changes.
- The stylesheet uses logical properties only (`padding-inline`, `inset-inline-end`).
- New language pack: `react-web-windows/locales/ar`.
