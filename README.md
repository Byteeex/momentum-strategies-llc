# Momentum Strategies LLC website

The source for the Momentum Strategies LLC landing page, deployed at
https://byteeex.github.io/momentum-strategies-llc/.

The page is static HTML in `dist/index.html`. The Lumina visual system lives in
`src/lumina.css`; interaction, reveal motion, and the optional Three.js
background live in `src/lumina.ts` and `src/weave.ts`.

## Local development

```bash
npm ci
npm run build
python -m http.server 4173 --directory dist
```

The build writes optimized JavaScript and CSS to `dist/react/`. All asset
URLs are relative so the site works under the GitHub Pages repository path.
The background falls back to the static charcoal and gold treatment on
smaller screens, reduced-motion devices, or browsers without WebGL.

## Deployment

Pushing to `main` runs the GitHub Pages workflow and publishes `dist/`.
See `PHOTO-CREDITS.md` and `VIDEO_SOURCE.md` for the existing media sources.
