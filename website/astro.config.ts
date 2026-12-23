import { site, base } from './src/data/hosting';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site,
  base,
  trailingSlash: 'always',
  publicDir: './.public',
  integrations: [mdx()],
  devToolbar: { enabled: false },
});
