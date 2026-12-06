import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  preview: { allowedHosts: ['.ts.net'] },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
