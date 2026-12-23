import { globSync, readFileSync } from 'node:fs';
import { relative, join } from 'node:path';
import { parse, type DefaultTreeAdapterMap } from 'parse5';
import { base, site } from '../src/data/hosting.ts';

const files = new Set(
  globSync('**/*', { cwd: 'dist', withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => '/' + relative('dist', join(entry.parentPath, entry.name)).replaceAll('\\', '/')),
);
const ids = new Map<string, Set<string>>();
const links: { file: string; href: string }[] = [];
const errors: string[] = [];

for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const anchors = new Set<string>();
  ids.set(file, anchors);
  function visit(node: DefaultTreeAdapterMap['node']) {
    if ('attrs' in node)
      for (const { name, value } of node.attrs) {
        if (name === 'id') {
          if (anchors.has(value)) errors.push(`${file}: duplicate ID ${value}`);
          anchors.add(value);
        }
        if (name === 'href' || name === 'src') links.push({ file, href: value });
      }
    if ('childNodes' in node) node.childNodes.forEach(visit);
  }
  visit(parse(readFileSync('dist' + file, 'utf8')));
}
if (!ids.size) throw new Error('No HTML pages found');

for (const { file, href } of links) {
  const url = new URL(href, site + base + file.slice(1));
  if (url.origin !== site) continue;
  const target =
    '/' +
    decodeURIComponent(url.pathname.slice(base.length)) +
    (url.pathname.endsWith('/') ? 'index.html' : '');
  const anchor = decodeURIComponent(url.hash.slice(1));
  if (!url.pathname.startsWith(base) || !files.has(target) || (anchor && !ids.get(target)?.has(anchor)))
    errors.push(`${file}: broken link ${href}`);
}
if (errors.length) throw new Error(errors.join('\n'));
console.log(`Checked ${links.length} links across ${ids.size} pages.`);
