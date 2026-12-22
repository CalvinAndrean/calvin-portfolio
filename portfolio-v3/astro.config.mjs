import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: { build: { target: ['chrome100', 'firefox100', 'safari15.4'] } },
  build: { inlineStylesheets: 'never' },
});
