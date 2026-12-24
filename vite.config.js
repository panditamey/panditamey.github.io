import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

import blog from './scripts/blog.js'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), blog()],
  // base:"/3dportfolio"
})
