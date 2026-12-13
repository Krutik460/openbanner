import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './lib/fonts'
import './index.css'
import { App } from './App'
import { useEditor } from './store/editor'
import { useView } from './store/view'

// Handy in the console and for automated checks during development.
if (import.meta.env.DEV) Object.assign(window, { __editor: useEditor, __view: useView })

const root = document.getElementById('root')!
// Pages built at deploy time (scripts/prerender.mjs) arrive with their HTML. Adopt
// it instead of drawing it again, so nothing flickers or replays its entrance.
const prerendered = root.firstElementChild !== null
const app = (
  <StrictMode>
    <App prerendered={prerendered} />
  </StrictMode>
)

if (prerendered) hydrateRoot(root, app)
else createRoot(root).render(app)
