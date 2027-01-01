import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import type { ViteReactSSGOptions } from 'vite-react-ssg'

const normalizeRoutePath = (path: string) => `/${path.replace(/^\/+|\/+$/g, '')}`

const META_TAG_RE = /<meta\b[^>]*>/gi

/**
 * index.html carries default title/description/Open Graph tags as a fallback
 * for client-only routes. When a page renders its own Helmet metadata, drop
 * those default tags so crawlers don't see duplicates.
 */
function removeDefaultHeadTagsShadowedByHelmet(html: string): string {
  let result = html

  const shadowedMetaKeys = new Set<string>()
  for (const match of html.matchAll(META_TAG_RE)) {
    const tag = match[0]
    if (!/\bdata-rh=/.test(tag)) continue
    const key = tag.match(/\b(?:name|property)=["']([^"']+)["']/i)?.[1]?.toLowerCase()
    if (key) shadowedMetaKeys.add(key)
  }

  if (shadowedMetaKeys.size > 0) {
    result = result.replace(META_TAG_RE, (tag) => {
      if (/\bdata-rh=/.test(tag)) return tag
      const key = tag.match(/\b(?:name|property)=["']([^"']+)["']/i)?.[1]?.toLowerCase()
      return key && shadowedMetaKeys.has(key) ? '' : tag
    })
  }

  if (/<title\b[^>]*\bdata-rh=/i.test(result)) {
    result = result.replace(/<title\b(?![^>]*\bdata-rh=)[^>]*>[\s\S]*?<\/title>\s*/i, '')
  }

  return result
}

const ssgOptions: Partial<ViteReactSSGOptions> = {
  dirStyle: 'nested',
  includedRoutes: (paths) => {
    const privateRoutes = new Set(['/admin', '/add', '/prompts/admin'])
    return paths.filter((rawPath) => {
      const path = normalizeRoutePath(rawPath)
      if (privateRoutes.has(path)) return false
      if (path.startsWith('/edit/')) return false
      return true
    })
  },
  onPageRendered: (path, html) => {
    let result = html

    if (normalizeRoutePath(path) === '/__spa') {
      // SPA fallback shell: remove any server-rendered router state and let
      // createRoot render the matched client route from scratch. Keeping
      // data-server-rendered would make the client try to hydrate the shell.
      result = result.replace(
        /<div id="root"[^>]*>[\s\S]*?<\/div>/i,
        '<div id="root"></div>'
      )
    }

    return removeDefaultHeadTagsShadowedByHelmet(result)
  },
}

export default defineConfig({
  plugins: [
    react(), tailwindcss(),
  ],
  ssgOptions,
  server: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
  },
  preview: {
    headers: {
      'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
    },
  },
})
