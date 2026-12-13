/**
 * The app's addresses. The landing page, the templates page and the banner
 * size guide live at `/`, `/templates` and `/linkedin-banner-size`; the editor
 * lives at `/edit`, so browser Back leaves the editor for the page the visitor
 * came from. Each address is built into its own HTML file (scripts/prerender.mjs),
 * and any other path is a 404.
 */
export type Route = 'home' | 'templates' | 'guide' | 'editor'

const PATHS: Record<Route, string> = { home: '/', templates: '/templates', guide: '/linkedin-banner-size', editor: '/edit' }

export function routeOf(path: string = location.pathname): Route {
  const clean = path.replace(/\/+$/, '') || '/'
  for (const route of Object.keys(PATHS) as Route[]) if (PATHS[route] === clean) return route
  return 'home'
}

export function pathOf(route: Route): string {
  return PATHS[route]
}

/** Puts `route` in the address bar. Does nothing if it is already there, so repeated clicks don't pile up Back steps. */
export function navigate(route: Route, { replace = false }: { replace?: boolean } = {}): void {
  if (routeOf() === route) return
  if (replace) history.replaceState(null, '', PATHS[route])
  else history.pushState(null, '', PATHS[route])
}

/** True for clicks that should keep the browser's own link behaviour (new tab, new window, download). */
export function isModifiedClick(e: { metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; button: number }): boolean {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0
}
