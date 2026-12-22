import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import layoutSave from './vite-plugins/layout-save'

/**
 * The drag-to-place layout editor is dev only (/anniversary?edit). Its module
 * eagerly globs every element SVG, and Rollup emits those files even when the
 * editor chunk itself is tree-shaken, so production builds swap the editor for
 * an empty stub.
 */
function stripDevEditor(): Plugin {
  const stubId = '\0dev-layout-editor-stub'
  return {
    name: 'strip-dev-layout-editor',
    apply: 'build',
    enforce: 'pre',
    resolveId(source) {
      return source.endsWith('/dev/LayoutEditor') ? stubId : null
    },
    load(id) {
      return id === stubId ? 'export default function LayoutEditor() { return null }' : null
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react(), layoutSave(), stripDevEditor()],
  css: {
    modules:
      command === 'serve'
        ? {
            // Dev only: `File__local__hash` lets the drag editor read a class
            // name off the DOM and know which .module.css rule to rewrite.
            // Production keeps Vite's default (opaque, shorter) names.
            generateScopedName: (name: string, filename: string) => {
              const cleanPath = filename.split('?')[0];
              const base = path.basename(cleanPath).replace(/\.module\.css$/, '');
              let h = 5381
              for (let i = 0; i < filename.length; i++)
                h = ((h << 5) + h + filename.charCodeAt(i)) | 0
              return `${base}__${name}__${(h >>> 0).toString(36).slice(0, 4)}`
            },
          }
        : undefined,
  },
}))
