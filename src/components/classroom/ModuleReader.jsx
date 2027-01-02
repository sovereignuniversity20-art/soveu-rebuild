import { useLearningLayer } from '../../lib/learningLayer'
import { useReadingTheme } from '../../lib/readingTheme'
import ReadingThemeToggle from '../ReadingThemeToggle'
import ContentBlocks from './ContentBlocks'
import LayerToggle from './LayerToggle'
import LessonSteps from './LessonSteps'

/**
 * The reading surface for a `standard` module (2026-11-30): scoped light
 * reading mode, the Foundations/Explorer switch (only when the module
 * actually has layered blocks), and the block renderer. Modules written
 * before content blocks existed still store `body.text`; that keeps
 * rendering as a single paragraph.
 *
 * Shared by ModulePage (live, RLS-gated content) and DraftModulePreview
 * (dev-only, repo drafts awaiting Hero's approval), so a draft previews
 * exactly as it will look once it's in Supabase.
 */
export default function ModuleReader({ body, videoUrl, where, empty = false }) {
  const { isLight, toggle } = useReadingTheme()
  const { layer, setLayer } = useLearningLayer()
  const blocks = Array.isArray(body?.blocks) ? body.blocks : null
  const hasLayers = body?.showLayerToggle || blocks?.some((b) => b.layer || b.terms?.some((t) => t.layer) || b.questions?.some((q) => q.layer))

  return (
    // Scoped light-reading mode: CSS variables only cascade to descendants,
    // so this wrapper paints its own background (see index.css).
    <div className={`-mx-6 overflow-x-clip bg-[var(--color-onyx)] px-6 pb-10 ${isLight ? 'reading-light' : ''}`}>
      <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
        {hasLayers && <LayerToggle layer={layer} onChange={setLayer} labels={body?.layerLabels} />}
        <ReadingThemeToggle isLight={isLight} onToggle={toggle} />
      </div>

      {empty && (
        <div className="mt-4 rounded-sm border border-[var(--color-titanium)]/20 bg-[var(--color-onyx-2)]/50 p-6">
          <p className="text-sm text-[var(--color-titanium)]">This module doesn&apos;t have content yet.</p>
        </div>
      )}

      {!empty && blocks && (
        <div className="mt-6">
          {blocks.some((b) => b.type === 'phase') ? <LessonSteps key={`${where?.classSlug}-${where?.moduleOrder}`} blocks={blocks} layer={layer} where={where} /> : <ContentBlocks blocks={blocks} layer={layer} where={where} />}
        </div>
      )}

      {!empty && !blocks && (
        <div className="mt-4 rounded-sm border border-[var(--color-titanium)]/20 bg-[var(--color-onyx-2)]/50 p-6">
          {body?.text && <p className="text-sm leading-relaxed text-[var(--color-paper)]">{body.text}</p>}
          {videoUrl && <p className="mt-4 text-xs text-[var(--color-titanium)]">Video attached (player not built yet): {videoUrl}</p>}
        </div>
      )}
    </div>
  )
}
