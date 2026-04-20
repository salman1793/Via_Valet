import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// ─────────────────────────────────────────────────────────────────────────────
// Vitest configuration for Via Valet frontend
// Uses jsdom so React components and DOM APIs work inside tests.
// ─────────────────────────────────────────────────────────────────────────────
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.js'],
    include: ['src/tests/**/*.test.{js,jsx,ts,tsx}'],
  },
})
