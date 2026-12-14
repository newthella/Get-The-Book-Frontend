import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

const DEFAULT_API_TARGET = 'http://localhost:3000'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  if (command === 'serve' && mode !== 'test' && !env.API_KEY) {
    throw new Error('API_KEY is missing. Set it in .env.local (see .env.example).')
  }

  const target = env.API_PROXY_TARGET || DEFAULT_API_TARGET
  const proxy = {
    '/api': {
      target,
      changeOrigin: true,
      headers: { 'x-api-key': env.API_KEY },
    },
    '/uploads': {
      target,
      changeOrigin: true,
    },
  }

  return {
    plugins: [react()],
    server: {
      host: 'localhost',
      proxy,
    },
    preview: {
      host: 'localhost',
      proxy,
    },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      globals: false,
    },
  }
})
