# Maintaining the brand guide

Use Node.js 24.12 or later and npm. Run these commands from `website/`.

```sh
npm ci
npm run dev
```

Open the local URL printed by Astro, normally [localhost:4321/branding/](http://localhost:4321/branding/). Both `npm run dev` and `npm run build` generate the complete artwork library before Astro starts. After editing SVGs, project colours or source downloads with the server running, run `npm run generate` in a second terminal and refresh the page.

## Editing the site

- The four pages in [src/pages](src/pages/) use MDX and a [shared layout](src/layouts/BaseLayout.astro). The extra `concepts.astro` route and [legacy links](src/components/LegacyLinks.astro) keep bookmarks working.
- Each [guideline topic](src/content/guidelines/) has a title and numeric order. Its filename is the section anchor. Add illustrations with [Astro components](src/components/).
- The [logo catalogue](src/data/logos.json) lists framework downloads relative to [logos/](../logos/). Keep [the artwork notes](../logos/README.md) current.
- The [project files](src/content/projects/) drive the gallery, overview and flavour palette. The JSON filename is the project ID. Give each project a unique `order`, a `flavour` and two HEX shades in `colours.light` and `colours.dark`. The `default` variation appears on the overview. Array order controls the gallery.
- Use `url()` from [src/data/site.ts](src/data/site.ts) for paths inside the [configured base](src/data/hosting.ts). The static site runs under `/branding/`.

## Adding artwork

1. Draw a monochrome symbol in `../concepts/<variation>/<project>.svg`. Use a 256 × 256 canvas, a descriptive title and two groups named `cake` and `flavour` filled with `#171616`. Let the paths inherit the group fill. See [DebugKit B4](../concepts/b4/debug-kit.svg).
2. Add the variation to [the project JSON](src/content/projects/debug-kit.json). For example, `{ "id": "b4", "code": "B4", "name": "Beetle" }`. The ID matches the directory and the display code is optional. Keep IDs stable for downloads and saved picks.
3. For a new project, supply one [wordmark](src/assets/wordmarks/) named `<project>.svg`. Outline Gotham Bold with kerning, keeping font files private. Use a 256-unit canvas height and a `letters` group filled with `#171616`. Match the existing transform `translate(283 186) scale(0.165714286)` for a 116-unit cap height, baseline at 186 and a 47-unit gap after the cake. Include 16 units of right padding and round the width up.
4. Run `npm run generate` and inspect the design in The Cake Shop. For removal, delete the source and catalogue entry together and update `default` if necessary.

The [generator](scripts/generate.ts) combines each symbol with its project's wordmark. It stages the original symbol, a monochrome full logo and both formats for light and dark backgrounds. [Shared colours](src/data/catalogue.ts) set CakePHP red and lettering. Project colours apply to the flavour group. Only the original artwork and data belong in Git.

For example, the dark DebugKit B4 full logo is published at [concepts/dark/b4/debug-kit-lockup.svg](https://cakephp.github.io/branding/concepts/dark/b4/debug-kit-lockup.svg). Use the published URLs for generated files. Raw GitHub paths for those files are no longer maintained.

## Checks

```sh
npm run format:check
npm run check
npm test
npm run build
npx playwright install chromium --only-shell
npm run test:e2e
```

Use `npm run format` to apply Prettier. The checks validate the artwork, data and types, test SVG composition, and check local links and anchors in the built pages. Playwright runs the built site on a separate port at desktop and mobile widths. Use `npm run preview` to inspect it yourself.

## Deployment

The [Pages workflow](../.github/workflows/pages.yml) builds `dist/` and runs the checks. Pull requests provide a `branding` artifact for 14 days. To review it, extract it into a directory named `branding` and serve its parent directory over HTTP. Open `/branding/` on that server.

Only builds on `main` deploy to GitHub Pages. CI never commits generated files. Dependabot groups weekly minor and patch updates for npm and GitHub Actions. The npm overrides for SVGO keep its selector dependencies on patched versions. Recheck `npm audit` when removing them.
