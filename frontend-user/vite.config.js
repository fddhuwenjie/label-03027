import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 8082,
    host: '0.0.0.0',
    proxy: {
      '/api': 'http://backend:3000',
      '/uploads': 'http://backend:3000'
    }
  },
  preview: {
    port: 8082,
    host: '0.0.0.0'
  }
})
