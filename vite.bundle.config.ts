import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  build: {
    target: 'es2022',
    outDir: resolve(process.cwd(), 'dist/bundle'),
    emptyOutDir: true,
    sourcemap: true,
    lib: {
      entry: resolve(process.cwd(), 'src/index.ts'),
      name: 'LambdaUI',
      formats: ['es'],
      fileName: () => 'lambdaui.js',
    },
  },
});
