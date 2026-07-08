import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Cada micro-frontend (src/mfe/*) é importado dinamicamente pelo registry do shell,
// então o Rollup gera um chunk independente por MFE — deploy/carregamento isolado.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
});
