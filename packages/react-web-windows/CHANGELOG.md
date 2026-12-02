# react-web-windows

## 0.2.0

### Minor Changes

- d96f409: Styles no longer live in a CSS cascade layer, so global element rules of the app (for example `button {}`) can't override the window controls anymore. Every selector weighs exactly one class (states are wrapped in `:where()`), and the `--rww-*` defaults sit on `:where(:root)`, so your own classes and variables still override the package.
  
  **Migration:** if you use Tailwind CSS v4 (or other cascade layers), drop the `@layer theme, base, react-web-windows, components, utilities;` line and import the stylesheet into a layer instead: `@import "react-web-windows/styles.css" layer(components);`. Without layers, import the stylesheet once before your own CSS.

## 0.1.1

### Patch Changes

- a0236d8: Add `repository`, `homepage` and `bugs` links to the package metadata. Releases are now published from GitHub Actions with npm trusted publishing and provenance.
