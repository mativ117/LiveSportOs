import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

function pwa(): Plugin {
  return {
    name: 'livesportos-pwa',
    transformIndexHtml: {
      order: 'pre',
      handler(html, context) {
        return context.server ? html.replace(/^\s*<meta http-equiv="Content-Security-Policy"[^>]+>\n/m, '\n') : html
      },
    },
    generateBundle(_options, bundle) {
      const catalog = JSON.parse(readFileSync(new URL('./public/data/catalog.json', import.meta.url), 'utf8'))
      this.emitFile({
        type: 'asset',
        fileName: 'data/openligadb.json',
        source: JSON.stringify(catalog.events.filter((event: { id: string }) => event.id.startsWith('openligadb:')), null, 2) + '\n',
      })
      const publicFiles = ['icon-192.png', 'icon-512.png', 'manifest.webmanifest', 'arena-hero.webp', 'data/ATTRIBUTION.txt']
        .filter(path => existsSync(new URL('./public/' + path, import.meta.url)))
      const source = readFileSync(new URL('./scripts/service-worker.js', import.meta.url), 'utf8')
      const hash = createHash('sha256')
      hash.update(source)
      hash.update(readFileSync(new URL('./index.html', import.meta.url)))
      for (const name of publicFiles) hash.update(readFileSync(new URL('./public/' + name, import.meta.url)))
      const assets = Object.keys(bundle).filter(name => name.startsWith('assets/') && !name.endsWith('.map')).sort()
      const version = hash.update(assets.join('\n')).digest('hex').slice(0, 16)
      const config = 'const shellVersion = ' + JSON.stringify(version) + ';\n' +
        'const shellPaths = ' + JSON.stringify(['./', ...[...assets, ...publicFiles].map(name => './' + name)]) + ';\n'
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: config + source })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [pwa(), react()],
})
