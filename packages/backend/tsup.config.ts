import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  outDir: 'dist',
  format: ['esm'],
  shims: true,
  dts: true,
  clean: true,
  minify: process.env.NODE_ENV === 'production',
});
