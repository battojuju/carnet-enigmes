import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' so the same build works locally and under battojuju.github.io/<repo>/
export default defineConfig({ plugins: [react()], base: './' })
