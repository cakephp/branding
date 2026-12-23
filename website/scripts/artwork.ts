import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { palette, type Project } from '../src/data/catalogue.ts';

function parseSvg(xml: string, groups: string[]) {
  const doc = new DOMParser({
    onError: (_level, message) => {
      throw new Error(message);
    },
  }).parseFromString(xml, 'image/svg+xml');
  const svg = doc.documentElement!;
  const width = Number(svg.getAttribute('width'));
  if (
    svg.tagName !== 'svg' ||
    !Number.isInteger(width) ||
    width < 256 ||
    svg.getAttribute('height') !== '256' ||
    svg.getAttribute('viewBox') !== `0 0 ${width} 256`
  )
    throw new Error('Invalid SVG dimensions or viewBox');
  const title = doc.getElementsByTagName('title').item(0);
  if (!title?.textContent?.trim()) throw new Error('Missing SVG title');
  const layers = Array.from(svg.getElementsByTagName('g'));
  for (const id of groups) {
    const layer = layers.find((el) => el.getAttribute('id') === id);
    if (
      !layer ||
      layer.parentNode !== svg ||
      layer.getAttribute('fill') !== palette.mono ||
      !layer.getElementsByTagName('path').length
    )
      throw new Error(`Expected one monochrome ${id} group with paths`);
  }
  if (layers.length !== groups.length) throw new Error('Unexpected or duplicate SVG group');
  for (const element of Array.from(svg.getElementsByTagName('*'))) {
    if (
      !['title', 'g', 'path', 'circle', 'ellipse', 'polygon', 'rect'].includes(element.tagName) ||
      element.hasAttribute('style') ||
      element.hasAttribute('display') ||
      (element.tagName !== 'g' && element.hasAttribute('fill'))
    )
      throw new Error('Use plain shapes that inherit their group colour');
  }
  return { doc, svg, width, title, layers };
}

export function readWordmark(xml: string) {
  const {
    width,
    layers: [letters],
  } = parseSvg(xml, ['letters']);
  if (width <= 283 || letters.getAttribute('transform') !== 'translate(283 186) scale(0.165714286)')
    throw new Error('Invalid wordmark width or positioning');
  return { width, letters };
}

// Compose the lockup once, then recolour the two independent documents.
export function generateVariation(
  symbol: string,
  wordmark: ReturnType<typeof readWordmark>,
  colours: Project['colours'],
) {
  const icon = parseSvg(symbol, ['cake', 'flavour']);
  if (icon.width !== 256) throw new Error('Symbols must be 256 units wide');
  const full = icon.doc.cloneNode(true) as typeof icon.doc;
  const svg = full.documentElement!;
  svg.setAttribute('width', String(wordmark.width));
  svg.setAttribute('viewBox', `0 0 ${wordmark.width} 256`);
  const title = full.getElementsByTagName('title').item(0)!;
  const [name, ...rest] = title.textContent!.split(' — ');
  title.textContent = [name + ' lockup', ...rest].join(' — ');
  svg.appendChild(full.createTextNode('  '));
  svg.appendChild(full.importNode(wordmark.letters, true));
  svg.appendChild(full.createTextNode('\n'));

  const serialize = (root: typeof svg) => new XMLSerializer().serializeToString(root) + '\n';
  const lockup = serialize(svg);
  function theme(mode: 'light' | 'dark') {
    for (const root of [icon.svg, svg]) {
      const fills = { cake: palette.cake, flavour: colours[mode], letters: palette[mode] };
      for (const group of Array.from(root.getElementsByTagName('g'))) {
        group.setAttribute('fill', fills[group.getAttribute('id') as keyof typeof fills]);
      }
    }
    return { symbol: serialize(icon.svg), lockup: serialize(svg) };
  }
  return { lockup, light: theme('light'), dark: theme('dark') };
}
