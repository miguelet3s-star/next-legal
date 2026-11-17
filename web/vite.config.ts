import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // En GitHub Pages el sitio vive en /next-legal/; en local, en la raíz.
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  // El logo de los videos del stand se importa desde ../marca (carpeta hermana de web).
  server: { fs: { allow: ['..'] } },
})
