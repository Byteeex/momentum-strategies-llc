# Momentum Strategies LLC website

Source for the public website at https://byteeex.github.io/momentum-strategies-llc/.

This is a static, single-page site. Content and semantic HTML live in `dist/index.html`; responsive design lives in `src/lumina.css`; navigation, reveals, and scroll-driven motion live in `src/lumina.ts`. `npm run build` writes production CSS and JavaScript to `dist/react/`.

## Local development

```bash
npm ci
npm run build
npm run preview
```

Open http://127.0.0.1:4174/. The preview server supports HTTP byte ranges, which are required to test seeking through the Capitol video. Python's basic `http.server` is unsuitable for that test.

## Four chapters

1. A supplied Capitol photo opens the page; existing licensed Capitol footage crossfades in and follows scroll position. The video is paused between scroll events and reverses when scrolling upward.
2. Existing licensed office and blueprint photography moves subtly behind sequential capability descriptions. The photographs are illustrative stock imagery.
3. The supplied CRM screenshot appears in full within a perspective-animated frame. Visitors can open the original-resolution PNG from the image.
4. Editorial company, method, results, small-business pathway, team, and contact sections preserve the verified public content.

Mobile and reduced-motion layouts use static media and conventional scrolling. The contact action is a `mailto:` link; this repository has no form backend or public CRM integration.

## Media

`scripts/process-cinematic-media.ps1` re-encodes the Capitol clip, creates the poster, and copies the CRM screenshot without changing it. Pass `-CapitolPhoto` and `-CrmScreenshot` to regenerate the user-supplied assets. Asset details are in `dist/assets/media-manifest.json`, `VIDEO_SOURCE.md`, and `PHOTO-CREDITS.md`.

Pushing to `main` triggers the GitHub Pages workflow. Feature branches do not deploy the live site.
