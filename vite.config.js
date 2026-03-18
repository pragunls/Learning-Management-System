import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import Restart from 'vite-plugin-restart'

export default defineConfig({
  plugins: [
    react(),
    Restart({
      restart: [
        'vite.config.[jt]s',
        'tailwind.config.[jt]s',
        'postcss.config.[jt]s',
        'src/server/**/*',
      ],
    }),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})