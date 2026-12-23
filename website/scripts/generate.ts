import { copyFileSync, rmSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { artwork, catalogue } from '../src/data/catalogue.ts';
import { generateVariation, readWordmark } from './artwork.ts';

const root = resolve(import.meta.dirname, '../..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const projectsDir = 'website/src/content/projects';
const wordmarksDir = 'website/src/assets/wordmarks';

function generate() {
  const projects = catalogue(
    globSync('*.json', { cwd: join(root, projectsDir) }).map((file) => ({
      id: file.slice(0, -5),
      data: JSON.parse(read(`${projectsDir}/${file}`)),
    })),
  );
  const files = new Map<string, string>();
  const sources = new Set<string>();
  for (const project of projects) {
    const path = `${wordmarksDir}/${project.id}.svg`;
    sources.add(path);
    const wordmark = readWordmark(read(path));
    for (const variant of project.variations) {
      const icon = artwork(project.id, variant.id);
      const full = artwork(project.id, variant.id, true);
      sources.add('concepts/' + icon);
      try {
        const result = generateVariation(read('concepts/' + icon), wordmark, project.colours);
        files.set('concepts/' + full, result.lockup);
        for (const theme of ['light', 'dark'] as const) {
          files.set(`concepts/${theme}/${icon}`, result[theme].symbol);
          files.set(`concepts/${theme}/${full}`, result[theme].lockup);
        }
      } catch (error) {
        throw new Error(`${icon}: ${error}`);
      }
    }
  }
  for (const file of globSync(['concepts/**/*.svg', wordmarksDir + '/*.svg'], { cwd: root })) {
    const path = file.replaceAll('\\', '/');
    if (!sources.has(path)) throw new Error(`Unlisted artwork: ${path}`);
  }
  return files;
}

const files = generate();
if (!process.argv.includes('--check')) {
  // Only replace the staging directory owned by this script.
  const stage = join(root, 'website/.public');
  rmSync(stage, { recursive: true, force: true });
  for (const path of globSync(['concepts/**/*.{svg,png}', 'logos/**/*.{svg,png,jpg}'], { cwd: root })) {
    const target = join(stage, path);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(root, path), target);
  }
  for (const [path, content] of files) {
    const target = join(stage, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}
console.log(`${files.size} derived SVGs ${process.argv.includes('--check') ? 'checked' : 'generated'}.`);
