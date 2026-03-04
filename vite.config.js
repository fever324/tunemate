import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { HttpsProxyAgent } from 'https-proxy-agent'

const httpsProxy = process.env.https_proxy || process.env.HTTPS_PROXY
const proxyAgent = httpsProxy ? new HttpsProxyAgent(httpsProxy) : undefined

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/tunemate/',
  server: {
    proxy: {
      '/api/chords': {
        target: 'https://chord-generator-api.onrender.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/chords/, '/chords'),
        agent: proxyAgent,
      },
    },
  },
})
