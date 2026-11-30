---
name: kinora
description: Add, install and customise Kinora React components — animated React components, text effects, backgrounds and micro-interactions shipped as source, in JavaScript or TypeScript with CSS or Tailwind. Use when the user asks for an animation, text effect, hero background, carousel, dock, card or any UI element Kinora publishes.
---

# Kinora

Kinora is a free, open source collection of animated React components that you copy into the project. There is no `kinora` package and no runtime: installing a component writes its source into the repository, and from then on it is the user's code.

## Before you build

1. Read <https://kinora.dev/llms.txt>. It lists every component with its page URL, a one-line description and the CLI name.
2. Open the page for the component you picked. Its Code tab holds the source for all four flavours.
3. Do not invent a component, a prop or a variant. If the index does not list it, Kinora does not have it.

## Pick the flavour

Every component exists in four flavours: `JS-CSS`, `JS-TW`, `TS-CSS`, `TS-TW`.

- Match the language the project already uses. Do not introduce TypeScript into a JavaScript project, or the reverse.
- Match the styling the project already uses. Use `TW` only when Tailwind is configured; otherwise use `CSS`.
- Stay with one flavour for a component. Do not mix them in the same project.

## Install

With the shadcn CLI:

```bash
npx shadcn@latest add https://kinora.dev/r/<Component>-<LANG>-<STYLE>
```

With the jsrepo CLI:

```bash
npx jsrepo@latest add https://kinora.dev/r/<Component>-<LANG>-<STYLE>
```

`<Component>` is PascalCase (`SplitText`), `<LANG>` is `JS` or `TS`, `<STYLE>` is `CSS` or `TW`.

Each component lists its own dependencies. Install them before building — for example `npm install gsap` for Split Text — and do not assume the set of dependencies is shared across components.

## Use

Components are client components; `'use client'` is already at the top of each file. Import from the installed path and pass props:

```jsx
import SplitText from './SplitText/SplitText';

<SplitText text="Built to be changed" delay={45} duration={1.1} />
```

The page for a component documents every prop. Prefer props over edits for timing, text, direction and size.

## Style and theme

- Recolour with the component's own custom properties (`--rv-accent`, `--prefix-*`) or the shared tokens in `src/css/variables.css`. Do not replace hex values inside a component.
- `className` lands on the component root. To reach an element, target its BEM class (`.realtime-voice__card`) from a rule scoped by your own class.
- Runtime state is exposed as data attributes — `data-theme`, `data-state`, `data-status`, `data-active`, `data-open`, `data-disabled`. Style those instead of adding state props.
- A theme is `data-theme="dark"` or `data-theme="light"` on `<html>`; components with a `theme` prop accept the same two values locally.
- For a full theme, use the `kinora-theming` skill.

## Rules

- Keep the `prefers-reduced-motion` handling and the `'use client'` directive that ship with the component.
- Animation explains a change; it is not decoration. Keep two or three animated pieces per page, and plan for mobile.
- Do not re-export, redistribute or resell the components as a library. The license is MIT plus the Commons Clause.
- Once you change a component, it belongs to the project: edit the file instead of reinstalling over your changes.
