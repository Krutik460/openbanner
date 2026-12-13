/**
 * Turns the single-page build into one static HTML file per address, so search
 * engines, AI crawlers and link previews (which often don't run JavaScript) get
 * the real page and the right tags. Runs after `vite build` and the SSR build
 * of src/entry-server.tsx; see the `build` script in package.json.
 *
 *   dist/index.html                  /                       prerendered, indexable
 *   dist/templates.html              /templates              prerendered, indexable
 *   dist/linkedin-banner-size.html   /linkedin-banner-size   prerendered, indexable
 *   dist/edit.html                   /edit                   app shell, noindex
 *   dist/404.html                    anything else           static, no JavaScript, noindex
 *   dist/sitemap.xml, dist/robots.txt
 *
 * The site's address comes from SITE_URL, so a fork can deploy its own copy:
 *   SITE_URL=https://banners.example.com npm run build
 */
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = `${root}dist/`
const ssrEntry = `${root}dist-ssr/entry-server.js`

const SITE_URL = (process.env.SITE_URL || 'https://openbanner.krutikpatel.dev').replace(/\/+$/, '')
if (!/^https?:\/\/[^/]+$/.test(SITE_URL)) throw new Error(`SITE_URL must be an origin like https://example.com, got "${SITE_URL}"`)

const { render, PAGE_META, EDITOR_TITLE, TEMPLATES, LINKEDIN_SPEC_URL, REPO_URL } = await import(ssrEntry)

const SITE_NAME = 'Openbanner'
const OG_IMAGE = { url: `${SITE_URL}/og.png`, width: 1200, height: 630, alt: 'Openbanner: design your LinkedIn banner on a preview of your profile' }
const url = (path) => `${SITE_URL}${path}`

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
/** JSON-LD inside a script tag: `<` is escaped so no string can close the tag. */
const jsonLd = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

const template = await readFile(`${dist}index.html`, 'utf8')

/** Replaces exactly one match, or fails the build: a silent miss would ship a page with the wrong tags. */
function replaceOnce(html, pattern, replacement, what) {
  const matches = html.match(new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`))
  if (matches?.length !== 1) throw new Error(`prerender: expected one ${what} in dist/index.html, found ${matches?.length ?? 0}`)
  return html.replace(pattern, () => replacement)
}

function page({ title, description, head = [], body = '', scripts = true }) {
  let html = template
  html = replaceOnce(html, /<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`, '<title>')
  html = replaceOnce(html, /<meta\s+name="description"[\s\S]*?\/?>/, `<meta name="description" content="${escape(description)}" />`, 'meta description')
  html = replaceOnce(html, /<\/head>/, `  ${head.join('\n    ')}\n  </head>`, '</head>')
  html = replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${body}</div>`, 'root element')
  if (!scripts) {
    html = html.replace(/\s*<script type="module"[^>]*><\/script>/g, '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
    html = html.replace(/\s*<!--[\s\S]*?-->\s*<script>[\s\S]*?<\/script>\s*<style>\[data-resuming\][^<]*<\/style>/, '')
  }
  return html
}

function socialTags({ title, description, path, type = 'website' }) {
  return [
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    `<meta property="og:url" content="${url(path)}" />`,
    `<meta property="og:image" content="${OG_IMAGE.url}" />`,
    `<meta property="og:image:width" content="${OG_IMAGE.width}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE.height}" />`,
    `<meta property="og:image:alt" content="${escape(OG_IMAGE.alt)}" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
}

function indexable(key, { type, structuredData } = {}) {
  const meta = PAGE_META[key]
  return page({
    title: meta.title,
    description: meta.description,
    head: [`<link rel="canonical" href="${url(meta.path)}" />`, ...socialTags({ ...meta, type }), ...(structuredData ? [jsonLd(structuredData)] : [])],
    body: render(key),
  })
}

const website = { '@type': 'WebSite', '@id': `${url('/')}#website`, name: SITE_NAME, url: url('/'), inLanguage: 'en' }

const files = {
  'index.html': indexable('home', {
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        website,
        {
          // No rating or review exists, so Google shows no Software App rich result;
          // this only describes what the site is. Never add made-up ratings.
          '@type': 'WebApplication',
          '@id': `${url('/')}#app`,
          name: SITE_NAME,
          url: url('/'),
          description: PAGE_META.home.description,
          applicationCategory: 'DesignApplication',
          operatingSystem: 'Any',
          browserRequirements: 'Requires JavaScript and a modern web browser',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          license: 'https://opensource.org/licenses/MIT',
          sameAs: [REPO_URL],
          image: OG_IMAGE.url,
          featureList: [
            'Preview the banner on a LinkedIn profile, on desktop and mobile',
            'Warns when text is hidden behind the profile photo',
            `${TEMPLATES.length} templates`,
            'Export PNG or JPG at 1584 × 396 or 3168 × 792',
            'No account; designs stay in the browser',
          ],
          isPartOf: { '@id': website['@id'] },
        },
      ],
    },
  }),
  'templates.html': indexable('templates'),
  'linkedin-banner-size.html': indexable('guide', {
    type: 'article',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: PAGE_META.guide.title,
      description: PAGE_META.guide.description,
      image: OG_IMAGE.url,
      datePublished: '2026-12-13',
      dateModified: PAGE_META.guide.updated,
      author: { '@type': 'Organization', name: SITE_NAME, url: url('/') },
      publisher: { '@type': 'Organization', name: SITE_NAME, url: url('/') },
      mainEntityOfPage: url(PAGE_META.guide.path),
      citation: LINKEDIN_SPEC_URL,
      isPartOf: { '@id': website['@id'] },
    },
  }),
  // The editor is an app screen with nothing to index. No canonical: a canonical
  // pointing elsewhere alongside noindex sends mixed signals.
  'edit.html': page({
    title: EDITOR_TITLE,
    description: PAGE_META.home.description,
    head: ['<meta name="robots" content="noindex" />', ...socialTags({ ...PAGE_META.home })],
  }),
  '404.html': page({
    title: `Page not found | ${SITE_NAME}`,
    description: PAGE_META.home.description,
    head: ['<meta name="robots" content="noindex" />'],
    body: render('notFound'),
    scripts: false,
  }),
  'sitemap.xml': [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Object.values(PAGE_META).map(({ path, updated }) => `  <url><loc>${url(path)}</loc><lastmod>${updated}</lastmod></url>`),
    '</urlset>',
    '',
  ].join('\n'),
  'robots.txt': ['User-agent: *', 'Allow: /', '', `Sitemap: ${url('/sitemap.xml')}`, ''].join('\n'),
}

for (const [name, content] of Object.entries(files)) await writeFile(`${dist}${name}`, content)
await rm(`${root}dist-ssr`, { recursive: true, force: true })
console.log(`prerendered ${Object.keys(files).length} files for ${SITE_URL}`)
