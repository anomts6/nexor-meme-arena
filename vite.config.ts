import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
// @ts-ignore plain JS module
import { scan } from './scripts/templates.mjs'

// Build-time template manifest: import templates from 'virtual:templates'
function templates(): Plugin {
  const id = '\0virtual:templates'
  return {
    name: 'templates',
    resolveId: s => (s === 'virtual:templates' ? id : undefined),
    load: s => (s === id ? `export default ${JSON.stringify(scan())}` : undefined),
    configureServer(server) {
      const reload = (f: string) => {
        if (!f.includes('meme-templates')) return
        const mod = server.moduleGraph.getModuleById(id)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', reload).on('unlink', reload).on('change', reload)
    },
  }
}
export default defineConfig({ plugins: [react(), tailwind(), templates()] })
