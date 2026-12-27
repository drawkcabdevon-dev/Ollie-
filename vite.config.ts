import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// SECURITY (SPEC §5): never inline any API key into the client bundle.
// Gemini key is server-side only, from secure storage at runtime.
export default defineConfig({
  server: { port: 3000, host: '127.0.0.1' },
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
});
