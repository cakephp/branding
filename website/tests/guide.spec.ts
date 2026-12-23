import { expect, test, type Page } from '@playwright/test';
import { globSync, readFileSync } from 'node:fs';
import { projectSchema } from '../src/data/catalogue';

const projects = globSync('src/content/projects/*.json').map((path) =>
  projectSchema.parse(JSON.parse(readFileSync(path, 'utf8'))),
);

test('legacy links and the navigation keep the theme', async ({ page, isMobile }) => {
  await page.goto('./');
  await expect(page.locator('.hero h1')).toHaveText('Brand guide.');
  await expect(page.locator('.hero h1 p')).toHaveCount(0);
  await page.goto('./#colours');
  await expect(page.locator('.swatches > div').first()).toHaveCSS('display', 'grid');
  await expect(page).toHaveURL(/\/guidelines\/#colours$/);
  await expect(page.locator('.flavours strong')).toHaveCount(projects.length);
  await expect(page.locator('#dark')).toBeChecked();
  await page.locator('.theme-switch').click();
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('#navigation').getByText('The Cake Shop').click();
  await expect(page.locator('#dark')).not.toBeChecked();
  await expect(page.locator('article img').first()).toHaveAttribute('src', /concepts\/light\//);
  await page.goto('concepts/index.html');
  await expect(page).toHaveURL(/\/cake-shop\/$/);
});

test('project grids wrap equal cards without horizontal scrolling', async ({ page, isMobile }) => {
  await page.goto('cake-shop/');
  const columns = isMobile ? 1 : 4;
  for (const grid of await page.locator('.variations').all()) {
    const cards = await grid
      .locator('article')
      .evaluateAll((items) => items.map((item) => item.getBoundingClientRect().toJSON()));
    expect(await grid.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(cards.filter((card) => card.top === cards[0].top)).toHaveLength(
      Math.min(columns, cards.length),
    );
    for (const [index, card] of cards.entries()) {
      expect(card.left).toBe(cards[index % columns].left);
      expect(Math.abs(card.width - cards[0].width)).toBeLessThan(1);
      expect(Math.abs(card.height - cards[0].height)).toBeLessThan(1);
    }
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('each preview links to the matching SVG', async ({ page }) => {
  await page.goto('./#debug-kit');
  await expect(page).toHaveURL(/\/cake-shop\/#debug-kit$/);
  await expect(page.locator('section')).toHaveCount(projects.length);
  await expect(page.locator('article')).toHaveCount(projects.flatMap((p) => p.variations).length);
  await page.locator('#size').selectOption('24px');
  await expect(page.locator('#debug-kit img').first()).toHaveCSS('width', '24px');
  for (const folder of ['dark/', 'light/', '']) {
    if (folder === 'light/') await page.locator('.theme-switch').click();
    if (!folder) await page.locator('#mono').check();
    expect(
      await page.locator('article a').evaluateAll(async (links, mode) => {
        for (const link of links) {
          const img = link.querySelector('img')!;
          await img.decode();
          if (
            !img.src.endsWith('/concepts/' + mode + link.getAttribute('data-file')) ||
            img.src !== (link as HTMLAnchorElement).href
          )
            return false;
        }
        return true;
      }, folder),
    ).toBe(true);
  }
});

test('one pick per project survives navigation and exports to PNG', async ({ page }) => {
  await page.goto('cake-shop/');
  await page.locator('#debug-kit [aria-pressed]').first().click();
  await page.locator('#debug-kit [data-variant=b4] [aria-pressed]').click();
  await page.locator('#bake [aria-pressed]').first().click();
  await page.goto('logos/');
  await page.goto('cake-shop/');
  await expect(page.locator('[aria-pressed=true]')).toHaveCount(2);
  await expect(page.locator('#debug-kit [data-variant=b4] [aria-pressed]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  const pending = page.waitForEvent('download');
  await page.locator('#download').click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe('cakephp-picks.png');
  const png = readFileSync(await download.path());
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1020, 472]);
  await page.locator('#clear').click();
  await expect(page.locator('#copy')).toBeDisabled();
});

async function clipboardWidth(page: Page) {
  return page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    const bitmap = await createImageBitmap(await item.getType('image/png'));
    return bitmap.width;
  });
}

test('copying one design leaves the combined selection intact', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-write', 'clipboard-read']);
  await page.goto('cake-shop/');
  for (const id of ['debug-kit', 'bake'])
    await page
      .locator('#' + id + ' [aria-pressed]')
      .first()
      .click();
  await page.locator('#queue .copy-card').first().click();
  await expect(page.locator('#feedback')).toContainText('Image copied');
  expect(await clipboardWidth(page)).toBe(520);
  await expect(page.locator('[aria-pressed=true]')).toHaveCount(2);
  await page.locator('#copy').click();
  await expect.poll(() => clipboardWidth(page)).toBe(1020);
});

test('offers a PNG when the clipboard is unavailable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('cake-shop/');
  await page.locator('.copy-card').first().click();
  await expect(page.getByRole('button', { name: 'Download PNG', exact: true })).toBeVisible();
});
