/** Writes every page to dist as finished HTML, plus 404.html, robots.txt and sitemap.xml. Runs after both Vite builds. */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const dist = 'dist'
const { render, routes, notFound, site } = await import(pathToFileURL('.ssr/entry-server.js').href)
const base = new URL(site.url + '/').pathname
const template = await readFile(join(dist, 'index.html'), 'utf8')
const manifest = JSON.parse(await readFile(join(dist, '.vite/manifest.json'), 'utf8'))

/** The page's own script and what it imports, so the browser fetches them alongside the main one. */
function preloads(module, found = new Set()) {
  const entry = manifest[module]
  if (!entry || entry.isEntry || found.has(entry.file)) return found
  found.add(entry.file)
  entry.imports?.forEach((name) => preloads(name, found))
  return found
}

for (const route of [...routes, notFound]) {
  const { html, head } = await render(route)
  const scripts = [...preloads(route.module)].map((file) => `<link rel="modulepreload" crossorigin href="${base}${file}" />`)
  const page = template
    .replace('<!--head-->', () => [head, ...scripts.filter((tag) => !template.includes(tag))].join('\n    '))
    .replace('<!--app-->', () => html)
  const file = join(dist, route === notFound ? '404.html' : join(route.path, 'index.html'))
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, page)
}

const listed = routes.filter((route) => !route.hidden)
await writeFile(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed
    .map((route) => `  <url><loc>${site.url}${route.path}</loc></url>`)
    .join('\n')}\n</urlset>\n`,
)
// Search engines only read robots.txt at the root of a domain.
if (base === '/') await writeFile(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`)
await rm(join(dist, '.vite'), { recursive: true })
await rm('.ssr', { recursive: true })

console.log(`${routes.length + 1} pages written to ${dist}`)
