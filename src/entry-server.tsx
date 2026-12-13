/**
 * Build-time rendering of the indexable pages, used by scripts/prerender.mjs.
 * The tree matches what App renders on the welcome screen, so the browser can
 * hydrate the HTML instead of replacing it.
 */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { Tooltip } from 'radix-ui'
import { Welcome, type Page } from '@/features/welcome/Welcome'
import { BANNER } from '@/lib/constants'
import { EDITOR_TITLE, PAGE_META } from '@/lib/seo'
import { TEMPLATES } from '@/lib/templates'

export function render(page: Page): string {
  return renderToString(
    <StrictMode>
      <Tooltip.Provider delayDuration={350} skipDelayDuration={200}>
        <Welcome initialPage={page} />
      </Tooltip.Provider>
    </StrictMode>,
  )
}

export { BANNER, EDITOR_TITLE, PAGE_META, TEMPLATES }
export { LINKEDIN_SPEC_URL } from '@/features/welcome/BannerSizeGuide'
export { REPO_URL } from '@/features/welcome/shared'
