import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  output: 'static',
  // Preserve the existing spacing between inline elements after the Astro 7 upgrade.
  compressHTML: true,
  build: { inlineStylesheets: 'always' },
  vite: { plugins: [tailwindcss()] },
});
