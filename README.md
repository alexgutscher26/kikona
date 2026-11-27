<div align="center">
  <br />
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="src/assets/logos/kinora-gh-white.svg">
    <source media="(prefers-color-scheme: light)" srcset="src/assets/logos/kinora-gh-black.svg">
    <img src="src/assets/logos/kinora-gh-black.svg" alt="Kinora" width="420">
  </picture>
  <br />
  <br />
  <h3>Animated React components for websites people remember.</h3>
  <p>199 free animated components and backgrounds for React.<br />Tune them yourself, or hand them to your agent.</p>
  <p>
    <a href="https://kinora.dev/get-started/introduction"><strong>Documentation</strong></a> ·
    <a href="https://kinora.dev/get-started/installation"><strong>Installation</strong></a> ·
    <a href="https://kinora.dev/get-started/mcp"><strong>MCP</strong></a>
  </p>
  <br />
</div>

<a href="https://kinora.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="public/assets/readme/hero-dark.webp">
    <source media="(prefers-color-scheme: light)" srcset="public/assets/readme/hero-light.webp">
    <img src="public/assets/readme/hero-light.webp" alt="A grid of Kinora components: Topography, Fluid Glass, Circular Gallery, Gradient ASCII, Split Text, Ballpit, Metallic Paint, Light Tunnel, Profile Card and Laser Flow" width="100%">
  </picture>
</a>

## What's inside

Every component has a live demo with controls, and comes in four flavors: JavaScript or TypeScript, styled with CSS or Tailwind.

| Category                                                | Count | What you'll find                                                  |
| ------------------------------------------------------- | ----: | ----------------------------------------------------------------- |
| [Text Animations](https://kinora.dev/c/text-animations) |    32 | Split text, typewriters, rotating words and scroll reveals        |
| [Animations](https://kinora.dev/c/animations)           |    34 | Cursor effects, hover interactions, borders and image effects     |
| [Components](https://kinora.dev/c/components)           |    55 | Cards, navigation, carousels and galleries                        |
| [Micro](https://kinora.dev/c/micro)                     |    33 | Buttons, toggles, indicators and other small interface details    |
| [Backgrounds](https://kinora.dev/c/backgrounds)         |    45 | Gradients, particles, grids and shader effects for whole sections |

## Installation

Add any component with the [shadcn](https://ui.shadcn.com/) CLI. The suffix picks the flavor: `JS` or `TS`, then `CSS` or `TW`.

```bash
npx shadcn@latest add @kinora/SplitText-TS-TW
```

Or with [jsrepo](https://jsrepo.dev):

```bash
npx jsrepo@latest add https://kinora.dev/r/SplitText-TS-TW
```

Prefer to copy by hand? Open a component's Code tab, pick your flavor and paste the files into your project. The [installation guide](https://kinora.dev/get-started/installation) covers both.

### Use it with your agent

Kinora works with the shadcn MCP server, so Claude Code, Cursor, Codex, VS Code and Antigravity can find and add components for you. Add the registry to your `components.json`:

```json
{
  "registries": {
    "@kinora": "https://kinora.dev/r/{name}.json"
  }
}
```

Then connect your client, for example `npx shadcn@latest mcp init --client claude`, and ask for what you need. See the [MCP guide](https://kinora.dev/get-started/mcp) for every client.

## Community

**Contributing.** Ideas and fixes are welcome. Browse the [open issues](https://github.com/kinora-ui/kinora/issues), suggest something with the [feature request template](https://github.com/kinora-ui/kinora/issues/new?template=2-feature-request.yml), and read the [contribution guide](https://github.com/kinora-ui/kinora/blob/main/CONTRIBUTING.md) before opening a pull request.

**Contributors.** Thanks to everyone who has helped build Kinora.

<br />
<br />

## Credit

Kinora occasionally draws inspiration from publicly available code examples. These are rewritten as full-fledged, customizable components for JS, TS, CSS and Tailwind. If you recognize your work, [open an issue](https://github.com/kinora-ui/kinora/issues) to request credit.

## License

[MIT + Commons Clause](https://github.com/kinora-ui/kinora/blob/main/LICENSE.md), free for personal and commercial use. Created and maintained by [Kinora](https://github.com/kinora-ui).
