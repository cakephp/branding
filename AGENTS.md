# Working on cakephp/branding

## Source files

- Keep the CakePHP framework artwork in `logos/` as the anchor. Preserve original files in `logos/cakephp/`, document provenance and PNG exports in `logos/README.md` and update `website/src/data/logos.json` for library changes. Distinguish design guidance from the [trademark policy](https://cakephp.org/logos).
- Project variations are proposals. Edit the monochrome symbol in `concepts/<variation>/<project>.svg`, its catalogue entry in `website/src/content/projects/<project>.json` and the shared outlined wordmark in `website/src/assets/wordmarks/<project>.svg` as needed. Follow the [artwork conventions](website/README.md#adding-artwork).
- Keep generated project lockups and colour versions out of Git. The build stages the complete public library under `website/.public/`. Maintain existing public download paths. Preserve the review sheets in `concepts/` as snapshots of their original rounds.
- Update the root README when its links, setup instructions or scope change. Keep previews on the site. Avoid duplicating the catalogue in Markdown.
- Edit the four pages in `website/src/pages/` and the illustrated guide topics in `website/src/content/guidelines/`. Share layout, components and browser behaviour. Use the configured base path for every internal URL.

## Verification

Run the [website checks](website/README.md#checks) from `website/`. Check affected downloads and old links on desktop and mobile in both themes. Inspect symbols at 16, 24 and 32 px in colour and monochrome. Keep each project's cards equally sized in a four-column grid that wraps onto new rows and uses fewer columns on smaller screens. Preserve one selection per project, independent copy and combined PNG export.

Keep installed tools, local deployment checkouts, archives and credentials out of Git.
