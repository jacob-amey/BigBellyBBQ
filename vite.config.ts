import { defineConfig } from 'vite';
export default defineConfig({
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: { minify: true,
    outDir: 'dist', emptyOutDir: false,
    lib: { entry: 'src/portal/main.tsx', formats: ['es'], fileName: () => 'portal.js' },
    rollupOptions: { output: { assetFileNames: 'portal.[ext]' } },
    sourcemap: false,
  },
});
