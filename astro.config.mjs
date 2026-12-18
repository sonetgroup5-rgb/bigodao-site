import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://bigodao.fyi',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
});
