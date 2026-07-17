import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages 배포 시 하위 경로가 필요하면 CI에서 GITHUB_PAGES=1로 켠다.
const base = process.env.GITHUB_PAGES === '1' ? '/life/' : '/'

export default defineConfig({
  base,
  plugins: [react()],
  server: { port: 5174, open: true },
})
