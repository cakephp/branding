# Working on cakephp/branding

## Keep the README current

**Update README.md in the same change whenever you add, remove, rename or revise an asset.** Keep previews, design names, links, examples and usage guidance consistent with the gallery. The preview table references the SVGs directly, so an artwork-only change may already be visible without a Markdown diff. Verify the rendered result in both themes.

- Edit the gallery entries in `#cake-shop` in `index.html`. Run `php scripts/build.php` to refresh the README gallery and the project palette in `guidelines/colours.md`. Show both the symbol and the full logo with the project name for each variation. Edit the surrounding prose by hand.
- Run `php scripts/build.php --check` before finishing. Resolve missing or extra files in the gallery, source folders and colour folders.
- Keep internal review links and deployment details out of the README. Use relative asset paths and local preview instructions.
- Review affected PNG comparison sheets in `concepts/` and their links in the gallery footer. Preserve historical review sheets as snapshots of their original rounds.

## Artwork

- `logos/` holds the CakePHP framework logo for light and dark backgrounds. Keep it as the anchor for the project family. Treat project variations as proposals until approved.
- Preserve the original artwork in `logos/cakephp/`. Document sources and PNG exports in `logos/README.md`. Keep the guidance in `guidelines/` and the site in sync. Distinguish the guide’s recommendations from CakePHP’s trademark policy.
- `concepts/<design>/<project>.svg` is the monochrome symbol. Its matching full logo is `<project>-lockup.svg`. The design directory identifies a variation within a project. Use the gallery for the display name and order.
- Use the existing 256-unit symbol canvas and outlined wordmarks. Preserve the `cake`, `flavour` and, for full logos, `letters` groups with the source fill `#171616`. Include a descriptive SVG title.
- Reuse the same `letters` group and canvas width across variations of a project. For a new name, set it in Gotham Bold with kerning, convert it to paths and keep the font file out of the repository. Use a 116-unit cap height and a baseline at y=186. Start the lettering at x=283, leaving 47 units after the standard cake body. Add 16 units of right padding and round the canvas width up to the nearest unit.
- For The Cake Shop, keep the red cake silhouette and use the project's flavour colour for one distinguishing feature. Check the mark in monochrome and at 16, 24 and 32 px.
- Edit the source SVGs, the flavour colours in `index.html` and the shared palette in `scripts/build.php`. Run `php scripts/build.php` and include the generated files in `concepts/light/` and `concepts/dark/`. Remove obsolete variants from both folders when retiring a source.

## Gallery and verification

- The guide uses `index.html`, `guide.css` and `guide.js`. Check navigation, direct links and downloads on desktop and mobile in both themes.
- The Cake Shop uses `theme.css` and `picks.js` for the gallery and image sharing. Keep one section per project and one card per variation. Each card needs a name, a symbol link and a full logo link, with matching image paths and descriptive alt text.
- Serve the repository with `php -S 127.0.0.1:8000`. Keep PHP tooling local to maintenance and checks. The gallery must work on static hosting. Check the affected cards at desktop and mobile widths, including horizontal scrolling, theme changes and SVG links.
- For gallery changes, verify individual copying leaves the picks intact, only one design per project can be picked, and combined copy and PNG download include the expected artwork.
- Keep local deployment checkouts, archives and installed agent tools out of the repository. Never include credentials in artwork, documentation or Git history.
