# CakePHP artwork

Use the [CakePHP trademark and logo policy](https://cakephp.org/logos) to check which marks you may use. A download here does not grant permission to use a trademark. See the [policy contact](https://cakephp.org/logos#general-information) for other uses.

## Framework

The two horizontal signatures at the root of this folder are the branding repository’s versions for light and dark surfaces. Their spacing and colours differ from the source artwork. The original files in `cakephp/` retain their source colours, whitespace and lettering.

| Artwork | Files | Origin |
| --- | --- | --- |
| Light background | [SVG](cakephp-logo-light.svg) · [PNG](cakephp-logo-light.png) | Repository version |
| Dark background | [SVG](cakephp-logo-dark.svg) · [PNG](cakephp-logo-dark.png) | Repository version |
| Symbol | [SVG](cakephp/favicon.svg) · [PNG](cakephp/favicon.png) | [CakePHP website icon](https://cakephp.org/favicons/favicon.svg) |
| Tagline below | [SVG](cakephp/CakePHP_Logo.svg) · [PNG](cakephp/CakePHP_Logo.png) | [Framework signature](https://cakephp.org/v2/img/logos/CakePHP_Logo.svg) |
| White inline tagline | [SVG](cakephp/cake-logo.svg) · [PNG](cakephp/cake-logo.png) | [Website header](https://cakephp.org/img/cake-logo.svg) |
| White signature | [SVG](references/cakephp-white.svg) · [PNG](cakephp/logo-cake%281%29.png) | Recreated SVG and [original PNG](https://cakephp.org/img/rebranding/logo-cake%281%29.png) |

The first five PNGs are transparent exports at 1482 px wide. Recreate them from the repository root with [librsvg](https://gitlab.gnome.org/GNOME/librsvg).

```sh
for logo in logos/cakephp-logo-light logos/cakephp-logo-dark logos/cakephp/favicon logos/cakephp/CakePHP_Logo logos/cakephp/cake-logo; do
    rsvg-convert -w 1482 "$logo.svg" -o "$logo.png"
done
```

## Framework references

These SVGs reproduce the eight layouts in [CakePHP’s logo catalogue](https://cakephp.org/logos#our-guidelines). They use the cake, wordmark and tagline from [CakePHP’s vector artwork](cakephp/CakePHP_Logo.svg) with the [guide palette](https://cakephp.github.io/branding/guidelines/#colours). The 3.2 Red Velvet release lettering was redrawn for this collection. The original JPEGs are included for comparison.

| Layout | Vector | Original |
| --- | --- | --- |
| Horizontal | [SVG](references/cakephp-horizontal.svg) | [JPG](cakephp/logo-1.jpg) |
| Vertical | [SVG](references/cakephp-vertical.svg) | [JPG](cakephp/logo-2.jpg) |
| Tagline below | [SVG](references/cakephp-tagline-below.svg) | [JPG](cakephp/logo-3.jpg) |
| Inline tagline | [SVG](references/cakephp-tagline-inline.svg) | [JPG](cakephp/logo-4.jpg) |
| 3.2 horizontal | [SVG](references/cakephp-3.2-horizontal.svg) | [JPG](cakephp/logo-5.jpg) |
| 3.2 vertical | [SVG](references/cakephp-3.2-vertical.svg) | [JPG](cakephp/logo-6.jpg) |
| 3.2 Red Velvet horizontal | [SVG](references/cakephp-3.2-red-velvet-horizontal.svg) | [JPG](cakephp/logo-7.jpg) |
| 3.2 Red Velvet vertical | [SVG](references/cakephp-3.2-red-velvet-vertical.svg) | [JPG](cakephp/logo-8.jpg) |

The version examples show the historical 3.2 release. Use the unversioned artwork for general references to CakePHP.

The same collection illustrates the [ellipse](cakephp/brand-stylistic.jpg) and [baking imagery](cakephp/iconography.jpg). The [construction grid](cakephp/logo-grid.png) and [layer detail](cakephp/logo-detail.png) come from [CakePHP’s design history](https://cakephp.org/pages/rebranding) under `/img/rebranding/`. Both contain white lines best seen on a dark background.
