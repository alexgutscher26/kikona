---
name: kinora-theming
description: Restyle and theme Kinora components globally, or author a named theme with light and dark variants, using only CSS custom properties and BEM classes. Use when the user wants to change Kinora's colours, radius, shadows, type or motion across an app, restyle every instance of one component, or build a complete theme from a description of a look.
---

# Kinora theming

Kinora ships no theme API and no component wrapper. Everything visual is CSS: custom properties in `src/css/variables.css`, one stylesheet per component with BEM class names, and per-component `--prefix-*` variables. A theme is a block of values selected by the `data-theme` attribute on `<html>`.

## Before you change anything

1. Read `src/css/variables.css` in the project. It holds the global tokens for both themes.
2. Read the stylesheet of the component you are restyling. Its block declares its own variables; use those names rather than inventing new ones.
3. Never guess a variable or class name. If it is not in the file, it does not exist.

## Pick the smallest change

| Request | Change |
| --- | --- |
| "Change the brand colour", "make everything less rounded", "flatten the shadows" | Global tokens in `variables.css` or in the app stylesheet loaded after it |
| "Recolour the voice card everywhere" | That component's `--prefix-*` variables |
| "Give every card a 1px border", "all buttons uppercase" | The component's BEM classes, in your own stylesheet or in its file |
| "Add a gradient button variant" | A new modifier class, or a prop and lookup object in the component |
| "Create a theme called X" | A `:root[data-theme='X']` block with the values a theme needs |
| "Keep this look, use our colours" | Colour tokens only; leave radius, motion and type alone |

## Rules that keep a theme solid

- Set values in both theme blocks. A token with only a dark value breaks on a light background.
- Keep text and its background paired: after changing `--bg-card`, check `--text-primary`, `--text-secondary`, `--text-muted` and `--text-dimmed` against it.
- Style every state, not just rest: `:hover`, `:focus-visible`, `:active`, and the data attributes the component already sets (`data-state`, `data-status`, `data-active`, `data-disabled`).
- Give every "on" state the same treatment — a checked switch, an active segment and a filled slider should agree.
- Never remove focus rings, `prefers-reduced-motion` handling or `'use client'`.
- Do not hard-code hex values inside a component that already reads variables; change the variable.
- Apply the theme on `<html>`. A nested `data-theme` only recolours its subtree, and other components keep reading the root.

## A named theme

1. Copy the token groups you intend to change into a block per variant. Include `color-scheme`.
2. Scope component overrides under that variant so they do not leak into the default themes.
3. Register each variant name with the theme provider, alongside `dark` and `light`.
4. Apply it with `<html data-theme="arcade-dark">`.

```css
/* src/themes/arcade.css */
:root[data-theme='arcade-dark'] {
  color-scheme: dark;
  --bg-body: #141018;
  --bg-card: #1d1622;
  --border-primary: #4a3a55;
  --color-primary: #ff5fa2;
  --text-primary: #fff6fb;
}

:root[data-theme='arcade-light'] {
  color-scheme: light;
  --bg-body: #fff5fa;
  --bg-card: #ffffff;
  --border-primary: #3b2a44;
  --color-primary: #d6216f;
  --text-primary: #22131c;
}

:root[data-theme='arcade-dark'] .realtime-voice {
  --rv-accent: #ff5fa2;
  --rv-surface: #1d1622;
}
```

```jsx
<ThemeProvider themes={['dark', 'light', 'arcade-dark', 'arcade-light']}>
  {children}
</ThemeProvider>
```

## Output

- A small change goes into the app stylesheet that loads after `variables.css`, with one block per theme it affects.
- A named theme becomes one CSS file with one block per variant, plus the scoped component overrides.
- Do not rewrite whole component stylesheets to change a colour.

## What not to do

- Do not add a theme provider dependency to a project that only needs one attribute.
- Do not copy the default theme into a new file and hope it stays current; override what you need.
- Do not re-export the components as a themed library. The license is MIT plus the Commons Clause.
