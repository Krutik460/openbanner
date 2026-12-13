import { TEMPLATES } from './templates'

/**
 * Search and share metadata for each page that can be indexed. The build's
 * prerender step (scripts/prerender.mjs) writes these into each page's static
 * HTML; the app uses the titles when it switches pages in the browser.
 */
export type IndexablePage = 'home' | 'templates' | 'guide'

export interface PageMeta {
  path: string
  title: string
  description: string
  /** The date the page's content last changed in a way a reader would notice, as YYYY-MM-DD. */
  updated: string
}

export const PAGE_META: Record<IndexablePage, PageMeta> = {
  home: {
    path: '/',
    title: 'Free LinkedIn banner maker with profile preview | Openbanner',
    description:
      'Design a LinkedIn banner on a preview of your own profile and see what your photo covers. Free, no sign-up, no watermark, and nothing leaves your browser.',
    updated: '2026-12-13',
  },
  templates: {
    path: '/templates',
    title: 'LinkedIn banner templates, free to edit | Openbanner',
    description: `${TEMPLATES.length} free LinkedIn banner templates you can edit on a preview of your profile. Replace the placeholder text and download a 1584 × 396 PNG or JPG.`,
    updated: '2026-12-13',
  },
  guide: {
    path: '/linkedin-banner-size',
    title: 'LinkedIn banner size: 1584 × 396 px, safe zones and tips',
    description:
      "LinkedIn's banner size is 1584 × 396 pixels, JPG or PNG, under 8 MB. See where your profile photo covers it on desktop and mobile, and where text is safe.",
    updated: '2026-12-13',
  },
}

/** The editor is an app screen, not a page worth a search result. */
export const EDITOR_TITLE = 'Editor | Openbanner'
