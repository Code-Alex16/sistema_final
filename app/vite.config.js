import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://api-pase.hep.gob.ec',
        changeOrigin: true,
      }
    }
  }
})
