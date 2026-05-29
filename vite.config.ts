import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
  // server: {
  //   port: 3000,
  //   open: true,
  //   host: true, // 允许通过 IP 地址访问
  // },
   server: {
    host: '0.0.0.0',
    allowedHosts: ['neat.x3322.net'],
    port: 3000,
  },
})