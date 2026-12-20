import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from "vite-plugin-singlefile"

// Copies the project README.md into dist on every build, so it ships with the app
function copyReadme() {
  return {
    name: 'copy-readme',
    apply: 'build',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'README.md',
        source: readFileSync(new URL('./README.md', import.meta.url), 'utf-8'),
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), viteSingleFile(), copyReadme()],
})
