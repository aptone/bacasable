import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Source : dev.html + src/. Le build produit un seul fichier (Rapier compris) dans dist/dev.html,
// que `npm run build` recopie en index.html à la racine : c'est lui que sert GitHub Pages,
// et il s'ouvre aussi directement depuis le disque, hors ligne.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  server: { open: '/dev.html' },
  build: { target: 'es2022', chunkSizeWarningLimit: 4000, rollupOptions: { input: 'dev.html' } },
});
