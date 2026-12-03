import { useParams } from 'react-router-dom'

import ModuleReader from './ModuleReader'
import Whiteboard from './Whiteboard'

/**
 * DEV ONLY (2026-11-30). Previews module drafts that live in the repo under
 * src/content/drafts/ and haven't been approved by Hero yet, so they never
 * have to touch the production module_content table to be seen. App.jsx
 * only registers this route when import.meta.env.DEV is true, so neither
 * this page nor the drafts are in the production build.
 *
 * Visit /preview/<draft file name without .json>, for example
 * /preview/living-systems-m1.
 */
const DRAFTS = import.meta.glob('../../content/drafts/*.json', { eager: true })

export default function DraftModulePreview() {
  const { draftKey } = useParams()
  const draft = DRAFTS[`../../content/drafts/${draftKey}.json`]?.default

  if (!draft) {
    return <div className="mx-auto max-w-2xl px-6 py-24 text-center text-sm text-red-400">No draft named {draftKey}.</div>
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <p className="rounded-sm border border-dashed border-[var(--color-gold)]/50 px-3 py-2 text-xs text-[var(--color-gold)]">
        Draft preview, not live. Awaiting approval.
      </p>
      <h1 className="mt-6 text-2xl text-[var(--color-paper)] md:text-3xl" style={{ fontFamily: 'var(--font-impact)' }}>
        Module {draft.moduleOrder}: {draft.title}
      </h1>
      {draft.whiteboard && <Whiteboard board={draft.whiteboard} />}
      <ModuleReader body={draft.body} where={{ classSlug: draft.classSlug, moduleOrder: draft.moduleOrder }} />
    </div>
  )
}
