# Momentum Strategies LLC website

Source for the public website at https://byteeex.github.io/momentum-strategies-llc/.

The site is a static single page. Content and semantic HTML live in `dist/index.html`. The design system and responsive layouts live in `src/lumina.css`; navigation, reveals, and the accessible capabilities explorer live in `src/lumina.ts`. The procedural Three.js architectural scene and scroll response live in `src/weave.ts`.

## Local development

```bash
npm ci
npm run build
python -m http.server 4173 --directory dist
```

The build writes CSS and JavaScript to `dist/react/`. All local asset URLs are relative so the site works under the GitHub Pages repository path. Pushing to `main` triggers the GitHub Pages workflow.

The 3D scene loads only when the story enters the viewport on screens wider than 760px. It pauses when offscreen or when the tab is hidden. Smaller screens, reduced-motion devices, and browsers without WebGL display the static architectural treatment. The page's essential text remains regular HTML.

The existing images and video remain in `dist/assets/` for provenance and possible future use, but the current page does not load them. Their sources are documented in `PHOTO-CREDITS.md` and `VIDEO_SOURCE.md`.

Contact uses a `mailto:` link; there is no form backend or CRM integration in this repository. Results are attributed on the page to Momentum Strategies LLC.
