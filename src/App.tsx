import { useEffect, useLayoutEffect, useState } from 'react'
import { Tooltip } from 'radix-ui'
import { Editor } from '@/features/editor/Editor'
import { Welcome } from '@/features/welcome/Welcome'
import { EDITOR_TITLE } from '@/lib/seo'
import { useEditor } from '@/store/editor'
import { followHistory, restore, startAutosave } from '@/store/persistence'

/**
 * `prerendered` is true when the page arrived as HTML built at deploy time and is
 * being hydrated. The welcome screen then shows while saved work is still loading,
 * so the first render matches that HTML. (It must be a prop: during hydration the
 * store hook reports the store's initial state, where the screen is 'loading'.)
 */
export function App({ prerendered = false }: { prerendered?: boolean }) {
  const screen = useEditor((s) => s.screen)
  const [restored, setRestored] = useState(false)

  useEffect(() => {
    void restore().finally(() => setRestored(true))
    const stopAutosave = startAutosave()
    const stopHistory = followHistory()
    return () => (stopAutosave(), stopHistory())
  }, [])

  // index.html hides the prerendered landing page from someone who has a saved
  // design, since restore() is about to take them to the editor. Show the page
  // again once that has happened, before the browser paints.
  useLayoutEffect(() => {
    if (restored) delete document.documentElement.dataset.resuming
  }, [restored])

  useEffect(() => {
    if (screen === 'editor') document.title = EDITOR_TITLE
  }, [screen])

  return (
    <Tooltip.Provider delayDuration={350} skipDelayDuration={200}>
      {screen === 'editor' ? <Editor /> : screen === 'welcome' || prerendered ? <Welcome /> : null}
    </Tooltip.Provider>
  )
}
