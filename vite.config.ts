import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig(({ mode }) => {
  const isSingle = mode === 'singlefile';
  return {
    plugins: isSingle
      ? [react(), tailwindcss(), viteSingleFile()]
      : [react(), tailwindcss()],
    build: {
      outDir: isSingle ? 'dist-offline' : 'dist',
      assetsInlineLimit: isSingle ? 100_000_000 : 4096,
      cssCodeSplit: !isSingle,
      rollupOptions: {
        output: isSingle ? { inlineDynamicImports: true } : undefined,
      },
    },
  };
});
