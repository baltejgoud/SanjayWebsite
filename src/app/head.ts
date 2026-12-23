import { site } from '../content/site'
import type { Route } from './routes'

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Everything a page needs in <head> beyond index.html. */
export function head(route: Route) {
  const title = escape(route.title.includes(site.name) ? route.title : `${route.title} | ${site.name}`)
  const description = escape(route.description)
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${site.name}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
  if (route.hidden) tags.push('<meta name="robots" content="noindex" />')
  if (route.image)
    tags.push(
      `<meta property="og:image" content="${site.url}/images/${route.image}-share.jpg" />`,
      '<meta property="og:image:width" content="1200" />',
      '<meta property="og:image:height" content="630" />',
    )
  if (!route.hidden)
    tags.push(`<link rel="canonical" href="${site.url}${route.path}" />`, `<meta property="og:url" content="${site.url}${route.path}" />`)
  if (route.schema && !route.hidden)
    tags.push(
      `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': route.schema }).replace(/</g, '\\u003c')}</script>`,
    )
  return tags.join('\n    ')
}
