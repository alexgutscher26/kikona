# Kinora for Figma

A local Figma plugin that searches the Kinora catalogue and inserts a component preview as an image
frame, with its category and install command as text. Useful for moodboards, design handoff and
"paste a Kinora piece into Figma" without screenshots.

It inserts the **recorded preview still** (the same WebP the cards use), not live React or editable
Figma layers. Components are WebGL/CSS/React, so a vector import would not reproduce them.

## Install (local plugin)

1. Download or clone this repository.
2. Open the Figma desktop app, then **Menu → Plugins → Development → Import plugin from manifest…**
3. Select `figma/manifest.json`.
4. Run **Plugins → Development → Kinora**.

The manifest uses the local id `kinora-local`. If Figma refuses it, create a new plugin once via **Plugins → Development → New Plugin…**, copy the generated `id` into `figma/manifest.json`, then import the manifest.

The plugin is not published to the Figma Community, so it needs no review or account setup.

## Use

1. Search by name, category, description or tag.
2. Pick a component.
3. **Insert preview into Figma** — a 1200×800 image frame is placed at the centre of the viewport,
   named `<Component> — Kinora`, with a text label containing the category and the shadcn command for
   the TypeScript + Tailwind variant.

The plugin fetches `https://kinora.dev/mcp/catalogue.json` and the posters under
`https://kinora.dev/assets/video/`; both are public and cached. Change `CATALOGUE` in `ui.html` if you
run against a preview deployment.
