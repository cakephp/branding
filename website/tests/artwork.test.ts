import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generateVariation, readWordmark } from '../scripts/artwork.ts';
import { catalogue, palette, projectSchema } from '../src/data/catalogue.ts';

const read = (file: string) => readFileSync(file, 'utf8');
const symbol = read('../concepts/b/debug-kit.svg');
const letters = read('src/assets/wordmarks/debug-kit.svg');
const project = projectSchema.parse(JSON.parse(read('src/content/projects/debug-kit.json')));

test('one outlined wordmark works across variations without carrying over fills', () => {
  const wordmark = readWordmark(letters);
  for (const { id } of project.variations) {
    const output = generateVariation(read(`../concepts/${id}/debug-kit.svg`), wordmark, project.colours);
    assert.equal(output.lockup.match(/fill="#171616"/g)?.length, 3);
    for (const theme of ['light', 'dark'] as const) {
      const { symbol, lockup } = output[theme];
      for (const file of [symbol, lockup]) {
        assert.ok(file.includes(`id="cake" fill="${palette.cake}"`));
        assert.ok(file.includes(`id="flavour" fill="${project.colours[theme]}"`));
      }
      assert.doesNotMatch(symbol, /id="letters"/);
      assert.ok(lockup.includes(`id="letters" fill="${palette[theme]}"`));
      assert.ok(lockup.includes(`viewBox="0 0 ${wordmark.width} 256"`));
    }
  }
});

test('reject invalid SVGs before publishing', () => {
  for (const invalid of [
    symbol.slice(0, -10),
    symbol.replace('flavour', 'cake'),
    symbol.replace('height="256"', 'height="128"'),
    symbol.replace('<path', '<path fill="red"'),
    symbol.replace('<g', '<g display="none"'),
  ]) {
    assert.throws(() => generateVariation(invalid, readWordmark(letters), project.colours));
  }
  assert.throws(() => readWordmark(letters.replace('283 186', '280 180')));
});

test('validate variation ids, defaults, colours and project order', () => {
  for (const invalid of [
    { default: 'unknown' },
    { variations: [...project.variations, project.variations[0]] },
    { colours: { light: 'red', dark: '#FFFFFF' } },
  ]) {
    assert.throws(() => projectSchema.parse({ ...project, ...invalid }));
  }
  assert.throws(
    () =>
      catalogue([
        { id: 'first', data: project },
        { id: 'second', data: project },
      ]),
    /unique display order/,
  );
});
