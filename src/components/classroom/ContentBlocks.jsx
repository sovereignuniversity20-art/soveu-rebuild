import { Fragment, useEffect, useState } from 'react'

import { useAuth } from '../../lib/AuthContext'
import { CLASSROOM_MODULES } from '../../lib/classroomModules'
import { blockVisibleIn } from '../../lib/learningLayer'
import { saveVaultEntry } from '../../lib/vault'
import VaultNote from '../vault/VaultNote'
import EmbeddedActivity from './EmbeddedActivity'
import { Checklist, CourseProfile, CycleTap, DeepDive, FlipCards, OrderReveal, SoilParts, TapLine } from './roots/RootsBasics'
import { GrowLab, JarTest, LivingPlot, SoilDescent, SystemsLedger } from './roots/RootsLabs'
import { DecompBags, FoodWebBuilder, HabitatScene, NutrientSim, Symbiosis } from './roots/RootsLife'
import { ActionLab, ClimateChain, HeatLayers } from './roots/RootsClimate'
import { CapstonePick, Commitment, PlanBuilder, PrinciplesPick, StewardCertificate, StewardMap, LedgerRecap } from './roots/RootsCapstone'
import { HazeSlider, SeasonSim, SignMatch, SkyChoice, SkyScene, SkyWatch, WeatherSort } from './roots/RootsWeather'
import { CottonCrisis, LiberationMatch, NitrogenLab, RotationPlanner, RotationWheel } from './roots/RootsCarver'
import { EvidenceCheck, FoodMap, FoodTimeline, HerbShelf, MealBuilder, RecordTrail, SebiIdeas, WellnessWheel } from './roots/RootsFood'
import { AphidChoice, CompostPile, CycleLoop, FarmSim, FertilityPicker, IpmCase, Irrigation, MulchLab, PestMatch, WaterWisdom } from './roots/RootsCare'
import { BalanceSim, CabbageLab, NpkMatch, NutrientExplorer, PhSlider, Runoff, SoilTest, Uptake } from './roots/RootsNutrients'
import { Germination, GrowthSim, LifeCycles, PlantParts, Photosynthesis, Pollination, Transpiration, WaterRoots } from './roots/RootsPlants'
import { Credit, FIT_IMG, GlowFigure, HotspotsBlock, SystemsBlock, VideoBlock } from './MediaBlocks'
import ParallaxCover from './ParallaxCover'
import Editorial, { PullQuote } from './Editorial'
import { MagCards, PullThread } from './MagInteractions'
import ReflexArc from './ReflexArc'
import AirPath from './AirPath'
import FoodPath from './FoodPath'
import LungModel from './LungModel'
import BoneSoak from './BoneSoak'
import FuelLab from './FuelLab'
import BalanceLab from './BalanceLab'
import ChallengeBoard from './ChallengeBoard'
import EvidenceLab from './EvidenceLab'
import ParticleStates from './ParticleStates'
import ChangeSort from './ChangeSort'
import AtomCount from './AtomCount'
import AlchemyLab from './chem/AlchemyLab'
import BuildAtom from './chem/BuildAtom'
import ChangeDemo from './chem/ChangeDemo'
import PeriodicTable from './chem/PeriodicTable'
import LightGrid from './chem/LightGrid'
import MatterZoom from './chem/MatterZoom'
import ThenNow from './chem/ThenNow'
import SpeedSort from './chem/SpeedSort'
import RateSimulator from './chem/RateSimulator'
import LabelReaction from './chem/LabelReaction'
import ChoicePoll from './chem/ChoicePoll'
import FireThread from './chem/FireThread'
import SystemsOrbit from './chem/SystemsOrbit'
import SystemsRemix from './chem/SystemsRemix'
import ToolMorph from './chem/ToolMorph'
import RateParticles from './chem/RateParticles'
import RateMeter from './chem/RateMeter'
import CollisionLab from './chem/CollisionLab'
import EnergyHill from './chem/EnergyHill'
import TermMatch from './chem/TermMatch'
import ScenarioPick from './chem/ScenarioPick'
import IdeaTrio from './chem/IdeaTrio'
import CollisionSort from './chem/CollisionSort'
import ExplainBuilder from './chem/ExplainBuilder'
import BadgeUnlock from './chem/BadgeUnlock'
import ReactionDesigner from './chem/ReactionDesigner'
import SafetyShield from './chem/SafetyShield'
import { CapstoneStudio, RubricCheck, CourseComplete } from './chem/CapstoneBlocks'
import { PowerExplorer, WaterScenario, LeaderChoice, FutureCity, CommunityWeb } from './chem/PowerBlocks'
import NextModule from './chem/NextModule'
import SourceDoc from './SourceDoc'
import SkinLab from './SkinLab'
import MuscleLab from './MuscleLab'
import MuscleTypes from './MuscleTypes'
import SystemHub from './SystemHub'
import BackpackCompare from './BackpackCompare'
import XRayLab from './XRayLab'
import SystemWeb from './SystemWeb'
import Notepad from './Notepad'
import { useSketchState } from '../sketch/SketchSurface'
import { cleanSketch, sketchSize, MAX_SKETCH_CHARS } from '../../lib/sketch'
import { readDraft, writeDraft } from '../../lib/drafts'
import SavedToPortfolio from '../vault/SavedToPortfolio'

/**
 * Flexible content blocks (2026-11-30, Hero's decision for the Human Body
 * course and every course after it). A module's `module_content.body` holds
 * `{ blocks: [...] }`; each block is one of the types below, and any block
 * can carry `layer: 'foundations' | 'explorer'` to show in only one layer.
 *
 * Text fields support **bold** and *italic* only. They're parsed into React
 * elements, never injected as HTML, so content can't carry scripts.
 *
 * Block types: meta, phase, heading, paragraph, list, callout, artifact,
 * vocab, activity, reflection, quiz, choices, career, sources.
 */

export const PHASES = {
  engage: 'Engage',
  explore: 'Explore',
  explain: 'Explain',
  express: 'Express',
  empower: 'Empower',
  check: 'Check',
  welcome: 'Welcome',
  lab: 'Lab',
  ledger: 'Ledger',
  safety: 'Safety',
  path: 'Your path',
  warmup: 'Warm-up',
  profile: 'Profile',
  lens: 'Lens',
}

function Inline({ text }) {
  if (!text) return null
  const parts = String(text).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <em key={i}>{part.slice(1, -1)}</em>
    return <Fragment key={i}>{part}</Fragment>
  })
}

function Paragraphs({ text, className = '' }) {
  return String(text || '')
    .split(/\n{2,}/)
    .map((p, i) => (
      <p key={i} className={`${i > 0 ? 'mt-3' : ''} ${className}`}>
        <Inline text={p} />
      </p>
    ))
}

const bodyText = 'text-base leading-relaxed text-[var(--color-titanium)] md:text-[1.05rem]'

function MetaBlock({ block }) {
  return (
    <div className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx-2)]/60 p-5">
      {block.identity && (
        <p className="font-display text-xl text-[var(--color-paper)] md:text-2xl">
          <Inline text={block.identity} />
        </p>
      )}
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        {block.minutes && (
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--color-gold)]/90">Time</dt>
            <dd className="mt-1 text-[var(--color-titanium)]">{block.minutes}</dd>
          </div>
        )}
        {block.realWorld && (
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--color-gold)]/90">Real-world problem</dt>
            <dd className="mt-1 text-[var(--color-titanium)]">
              <Inline text={block.realWorld} />
            </dd>
          </div>
        )}
        {block.softSkills?.length > 0 && (
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--color-gold)]/90">Skills you build</dt>
            <dd className="mt-1 text-[var(--color-titanium)]">{block.softSkills.join(', ')}</dd>
          </div>
        )}
        {block.career && (
          <div>
            <dt className="text-xs uppercase tracking-wide text-[var(--color-gold)]/90">Career connection</dt>
            <dd className="mt-1 text-[var(--color-titanium)]">
              <Inline text={block.career} />
            </dd>
          </div>
        )}
      </dl>
    </div>
  )
}

function PhaseBlock({ block }) {
  if (block.mag) {
    return (
      <div className="pt-10">
        <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-gold)]">
          <span aria-hidden="true" className="h-px w-8 bg-[var(--color-gold)]" />
          {PHASES[block.phase] || block.phase}
          {block.minutes ? <span className="font-normal text-[var(--color-titanium)]/70">{block.minutes}</span> : null}
        </p>
        {block.title && (
          <h2 className="mt-3 font-[family-name:var(--font-impact)] text-[clamp(2.4rem,11vw,4.6rem)] uppercase leading-[0.9] tracking-[0.01em] text-[var(--color-paper)]">
            <Inline text={block.title} />
          </h2>
        )}
      </div>
    )
  }
  return (
    <div className="border-t border-[var(--color-gold)]/30 pt-8">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold)]">
        {PHASES[block.phase] || block.phase}
        {block.minutes ? <span className="text-[var(--color-titanium)]/70"> ({block.minutes})</span> : null}
      </p>
      {block.title && (
        <h2 className="mt-2 font-display text-2xl font-semibold text-[var(--color-paper)] md:text-3xl">
          <Inline text={block.title} />
        </h2>
      )}
    </div>
  )
}

const CALLOUT_STYLES = {
  ritual: 'border-[var(--color-gold)]/40 bg-[var(--color-onyx-2)]/70',
  mystery: 'border-[var(--color-gold)]/50 bg-[var(--color-onyx-2)]/70',
  remember: 'border-[var(--color-titanium)]/30 bg-[var(--color-onyx-2)]/40',
  think: 'border-[var(--color-titanium)]/30 bg-transparent',
  deeper: 'border-dashed border-[var(--color-gold)]/40 bg-transparent',
}

/**
 * The Sankofa bird (2026-12-05, Hero's file): marks every Sankofa callout,
 * where scholars look back and add to their System Web. Drawn as a mask so
 * it takes the gold in both reading modes. Decorative; the title says it.
 * Symbol by LunaEclipse on Wikimedia Commons, CC0.
 */
function SankofaMark() {
  const mask = 'url(/media/symbols/sankofa-bird.svg) center / contain no-repeat'
  return <span aria-hidden="true" className="inline-block h-9 w-[1.66rem] shrink-0 bg-[var(--color-gold)]" style={{ WebkitMask: mask, mask }} />
}

function CalloutBlock({ block }) {
  const sankofa = typeof block.title === 'string' && /^Sankofa\b/.test(block.title)
  return (
    <aside className={`rounded-sm border p-5 ${CALLOUT_STYLES[block.variant] || CALLOUT_STYLES.remember}`}>
      {block.title && (
        <p className="flex items-center gap-3 font-display text-lg font-semibold text-[var(--color-paper)]">
          {sankofa && <SankofaMark />}
          <span>
            <Inline text={block.title} />
          </span>
        </p>
      )}
      <div className={`${block.title ? 'mt-2' : ''} ${bodyText}`}>
        <Paragraphs text={block.text} />
      </div>
      {block.items?.length > 0 && (
        <ul className="mt-3 space-y-1.5">
          {block.items.map((item, i) => (
            <li key={i} className={`flex gap-3 ${bodyText}`}>
              <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" />
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}

function ListBlock({ block }) {
  const Tag = block.ordered ? 'ol' : 'ul'
  return (
    <Tag className="space-y-2">
      {block.items.map((item, i) => (
        <li key={i} className={`flex gap-3 ${bodyText}`}>
          {block.ordered ? (
            <span className="w-5 shrink-0 font-semibold text-[var(--color-gold)]">{i + 1}.</span>
          ) : (
            <span className="mt-[0.65em] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" />
          )}
          <span>
            <Inline text={item} />
          </span>
        </li>
      ))}
    </Tag>
  )
}

/**
 * An artifact with its credit. Phase 1 carries the artifact inline in the
 * block; once the artifacts table is populated, blocks can reference one by
 * slug and this will look it up instead.
 */
function ArtifactBlock({ block }) {
  const a = block.artifact || {}
  const credit = (a.creditLine || a.sourceUrl) && (
    <figcaption className="mt-3 text-xs text-[var(--color-titanium)]/80">
      {a.creditLine}
      {a.sourceUrl && (
        <>
          {a.creditLine ? ' ' : ''}
          <a href={a.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--color-gold)] hover:underline">
            Source
          </a>
        </>
      )}
    </figcaption>
  )

  if (a.type === 'quote') {
    return (
      <figure className="border-l-2 border-[var(--color-gold)] py-2 pl-5">
        {a.original && (
          <p lang={a.lang} className="font-display text-2xl italic text-[var(--color-gold)] md:text-3xl">
            {a.original}
          </p>
        )}
        <blockquote className="mt-2 font-display text-xl text-[var(--color-paper)] md:text-2xl">
          <Inline text={a.text} />
        </blockquote>
        {credit}
      </figure>
    )
  }

  if (a.type === 'image' && a.mediaUrl) {
    return (
      <figure>
        <img src={a.mediaUrl} alt={a.altText || ''} className={`${FIT_IMG} rounded-sm`} loading="lazy" />
        {a.title && <p className="mt-2 text-sm text-[var(--color-paper)]">{a.title}</p>}
        {credit}
      </figure>
    )
  }
  return null
}

/**
 * Vocabulary as flip cards (2026-12-01). Front: the word. Back: what it
 * means. Each card is one button, so it works by tap, click, or keyboard,
 * and screen readers hear the word and then, once flipped, the meaning.
 * Both faces share one grid cell so the card grows to fit the longer side.
 * With reduced motion on, the card swaps faces without turning.
 */
function FlipCard({ term, meaning }) {
  const [flipped, setFlipped] = useState(false)
  const face = 'col-start-1 row-start-1 flex flex-col justify-center rounded-sm border p-4 [backface-visibility:hidden]'
  return (
    <button
      type="button"
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={flipped ? `${term}: ${meaning}` : `${term}. Tap to see what it means.`}
      className="group text-left [perspective:900px]"
    >
      <span className={`grid min-h-[7.5rem] transition-transform duration-500 [transform-style:preserve-3d] motion-reduce:transition-none ${flipped ? '[transform:rotateY(180deg)]' : ''}`}>
        <span className={`${face} border-[var(--color-gold)]/35 bg-[var(--color-onyx-2)]/60 group-hover:border-[var(--color-gold)]/70`}>
          <span className="font-display text-xl font-semibold text-[var(--color-gold)]">{term}</span>
          <span className="mt-2 text-xs text-[var(--color-titanium)]/80">Tap to flip</span>
        </span>
        <span className={`${face} border-[var(--color-gold)]/60 bg-[var(--color-onyx-2)] [transform:rotateY(180deg)]`}>
          <span className="text-xs text-[var(--color-gold)]/90">{term}</span>
          <span className="mt-1 text-sm leading-relaxed text-[var(--color-paper)]">
            <Inline text={meaning} />
          </span>
        </span>
      </span>
    </button>
  )
}

function VocabBlock({ block, layer }) {
  const terms = block.terms.filter((t) => blockVisibleIn(t, layer))
  return (
    <div>
      <p className="mb-3 text-xs text-[var(--color-titanium)]">Words to know. Tap a card to flip it.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {terms.map((t) => (
          <FlipCard key={t.term} term={t.term} meaning={t.meaning} />
        ))}
      </div>
    </div>
  )
}

/**
 * Tap to reveal (2026-12-01): holds an answer back until the scholar has
 * made their own guess, like "Solving the case".
 */
function RevealBlock({ block }) {
  const [open, setOpen] = useState(false)
  const id = `reveal-${block.id || block.title}`.replace(/[^a-z0-9-]/gi, '-')
  return (
    <div className="rounded-sm border border-[var(--color-gold)]/40 bg-[var(--color-onyx-2)]/60 p-5">
      {block.title && (
        <p className="font-display text-xl font-semibold text-[var(--color-paper)]">
          <Inline text={block.title} />
        </p>
      )}
      {block.prompt && (
        <p className="mt-1 text-sm text-[var(--color-titanium)]">
          <Inline text={block.prompt} />
        </p>
      )}
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-controls={id}
          className="mt-4 rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
        >
          {block.buttonLabel || 'Reveal'}
        </button>
      ) : (
        <div id={id} className={`mt-3 ${bodyText}`}>
          <Paragraphs text={block.text} />
        </div>
      )}
    </div>
  )
}

function GuestNote({ kind = 'guest' }) {
  return (
    <p className="mt-2">
      <VaultNote kind={kind} />
    </p>
  )
}

function ReflectionBlock({ block, where }) {
  const { user, canSaveToVault } = useAuth()
  const draftKey = `${where?.classSlug}|${where?.moduleOrder}|${block.promptId}`
  const [draft] = useState(() => readDraft(draftKey))
  const [text, setText] = useState(() => (typeof draft?.text === 'string' ? draft.text : ''))
  const sketch = useSketchState(Array.isArray(draft?.strokes) ? cleanSketch({ strokes: draft.strokes }).strokes : [])
  const [mode, setMode] = useState(draft?.mode === 'sketch' ? 'sketch' : 'write')
  const [status, setStatus] = useState(null) // saving | saved | error | toobig | guest | free

  // Keep unsaved work through full screen and view switches.
  useEffect(() => {
    writeDraft(draftKey, { text, strokes: sketch.strokes, mode })
  }, [draftKey, text, sketch.strokes, mode])

  const hasWords = text.trim().length > 0
  const hasDrawing = sketch.strokes.length > 0
  const canSave = hasWords || hasDrawing

  // A fresh change after saving means there is something new to save.
  function touched() {
    if (status === 'saved' || status === 'toobig') setStatus(null)
  }

  async function handleSave() {
    if (!canSave) return
    if (!user) {
      setStatus('guest')
      return
    }
    if (!canSaveToVault) {
      setStatus('free')
      return
    }
    const drawing = hasDrawing ? cleanSketch({ strokes: sketch.strokes }) : null
    if (drawing && sketchSize(drawing) > MAX_SKETCH_CHARS) {
      setStatus('toobig')
      return
    }
    setStatus('saving')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'reflection',
        prompt_id: block.promptId,
        tags: block.variant ? [block.variant] : [],
        content: { prompt: block.prompt, response: text.trim(), ...(drawing ? { sketch: drawing } : {}) },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const id = `reflection-${block.promptId}`
  return (
    <div className="rounded-sm border border-[var(--color-titanium)]/25 bg-[var(--color-onyx-2)]/40 p-5">
      {block.variant === 'exit_ticket' && <p className="text-xs uppercase tracking-wide text-[var(--color-gold)]/90">Exit ticket</p>}
      <label id={`${id}-label`} htmlFor={id} className="mt-1 block font-display text-lg text-[var(--color-paper)]">
        <Inline text={block.prompt} />
      </label>
      {block.hint && (
        <p className="mt-1 text-sm text-[var(--color-titanium)]/80">
          <Inline text={block.hint} />
        </p>
      )}
      <Notepad
        id={id}
        labelledBy={`${id}-label`}
        text={text}
        onText={(v) => {
          setText(v)
          touched()
        }}
        sketch={{
          ...sketch,
          change: (next) => {
            sketch.change(next)
            touched()
          },
        }}
        placeholder={block.placeholder || 'Write your thinking here...'}
        mode={mode}
        onMode={setMode}
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-[var(--color-titanium)]">
          {status === 'saved' && <SavedToPortfolio className="" />}
          {status === 'error' && 'That could not be saved. Please try again.'}
          {status === 'toobig' && 'This sketch is too big to save. Erase a few lines and try again.'}
        </p>
        <button
          type="button"
          onClick={handleSave}
          disabled={!canSave || status === 'saving'}
          className="shrink-0 rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)] disabled:opacity-40"
        >
          {status === 'saving' ? 'Saving...' : 'Save to my Portfolio'}
        </button>
      </div>
      {(status === 'guest' || status === 'free') && <GuestNote kind={status} />}
    </div>
  )
}

function QuizBlock({ block, where, layer }) {
  const { user, canSaveToVault } = useAuth()
  const [chosen, setChosen] = useState({})
  const [saveStatus, setSaveStatus] = useState(null)
  const questions = block.questions.filter((q) => blockVisibleIn(q, layer))
  const total = questions.length

  async function choose(qi, oi) {
    if (chosen[qi] !== undefined) return
    const next = { ...chosen, [qi]: oi }
    setChosen(next)
    if (Object.keys(next).length === total) {
      const score = questions.reduce((n, q, i) => n + (next[i] === q.answer ? 1 : 0), 0)
      if (!user) {
        setSaveStatus('guest')
        return
      }
      if (!canSaveToVault) {
        setSaveStatus('free')
        return
      }
      const { ok } = await saveVaultEntry(
        {
          source_app: 'soveu-classroom',
          module_id: null,
          entry_type: 'quiz',
          prompt_id: block.promptId,
          tags: [],
          content: {
            score,
            total,
            layer,
            answers: questions.map((q, i) => ({
              question: q.q,
              chosen: q.options[next[i]],
              correct: next[i] === q.answer,
              // 2026-12-05: the right answer too, so the vault note makes
              // sense on its own later.
              answer: q.options[q.answer],
            })),
          },
          vault_version: '1.0',
          client_timestamp: new Date().toISOString(),
        },
        where
      )
      setSaveStatus(ok ? 'saved' : 'error')
    }
  }

  const answered = Object.keys(chosen).length
  const score = questions.reduce((n, q, i) => n + (chosen[i] === q.answer ? 1 : 0), 0)

  return (
    <div className={block.mag ? 'my-10' : 'rounded-sm border border-[var(--color-gold)]/30 p-5'}>
      {block.title && (
        <p
          className={
            block.mag ? 'font-[family-name:var(--font-impact)] text-[clamp(2.4rem,11vw,4rem)] uppercase leading-[0.9] text-[var(--color-paper)]' : 'font-display text-xl text-[var(--color-paper)]'
          }
        >
          {block.title}
        </p>
      )}
      <ol className={block.mag ? 'mt-6 space-y-12' : 'mt-4 space-y-6'}>
        {questions.map((q, qi) => (
          <li key={qi}>
            <p
              className={
                block.mag ? 'relative font-[family-name:var(--font-impact)] text-[clamp(1.7rem,7.5vw,2.6rem)] uppercase leading-[1] text-[var(--color-paper)]' : 'text-base text-[var(--color-paper)]'
              }
            >
              <span className={block.mag ? 'mb-1 block text-[11px] font-semibold tracking-[0.28em] text-[var(--color-gold)]' : 'mr-2 font-semibold text-[var(--color-gold)]'}>
                {block.mag ? `QUESTION ${qi + 1} OF ${total}` : `${qi + 1}.`}
              </span>
              <Inline text={q.q} />
            </p>
            <div className={block.mag ? 'mt-4 grid' : 'mt-3 grid gap-2'}>
              {q.options.map((opt, oi) => {
                const picked = chosen[qi] === oi
                const done = chosen[qi] !== undefined
                const right = oi === q.answer
                const tone = !done
                  ? 'border-[var(--color-titanium)]/30 hover:border-[var(--color-gold)]'
                  : right
                    ? 'border-[var(--color-gold)] text-[var(--color-paper)]'
                    : picked
                      ? 'border-red-400/70 text-[var(--color-titanium)]'
                      : 'border-[var(--color-titanium)]/15 text-[var(--color-titanium)]/60'
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={done}
                    onClick={() => choose(qi, oi)}
                    aria-pressed={picked}
                    className={
                      block.mag
                        ? `group flex items-baseline gap-4 border-t px-1 py-4 text-left text-[17px] leading-snug transition-all ${tone} ${done && right ? 'border-l-[3px] pl-3' : ''} ${!done ? 'hover:pl-3 hover:text-[var(--color-paper)]' : ''}`
                        : `rounded-sm border px-4 py-2.5 text-left text-sm text-[var(--color-titanium)] transition-colors ${tone}`
                    }
                  >
                    {block.mag && <span className="w-5 shrink-0 text-[11px] font-semibold tracking-[0.2em] text-[var(--color-gold)]/80">{'ABCD'[oi]}</span>}
                    {opt}
                    {done && right && <span className="ml-2 text-[var(--color-gold)]">(correct)</span>}
                  </button>
                )
              })}
            </div>
            {chosen[qi] !== undefined && q.explain && (
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-titanium)]">
                <Inline text={q.explain} />
              </p>
            )}
          </li>
        ))}
      </ol>
      {answered === total && (
        <p aria-live="polite" className="mt-5 text-sm text-[var(--color-paper)]">
          You got {score} of {total}. {saveStatus === 'saved' && <SavedToPortfolio className="text-[var(--color-titanium)]" />}
          {saveStatus === 'error' && <span className="text-[var(--color-titanium)]">Your score could not be saved.</span>}
        </p>
      )}
      {(saveStatus === 'guest' || saveStatus === 'free') && <GuestNote kind={saveStatus} />}
    </div>
  )
}

function ChoicesBlock({ block }) {
  return (
    <div>
      {block.title && <p className="font-display text-lg text-[var(--color-paper)]">{block.title}</p>}
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {block.options.map((o) => (
          <li key={o.title} className="rounded-sm border border-[var(--color-titanium)]/25 p-4">
            <p className="font-semibold text-[var(--color-gold)]">{o.title}</p>
            <p className={`mt-1 text-sm leading-relaxed text-[var(--color-titanium)]`}>
              <Inline text={o.text} />
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Two or more photos side by side (2026-12-03), each with its own caption and credit. */
function GalleryBlock({ block }) {
  return (
    <div className={`grid gap-5 ${block.items.length > 1 ? 'sm:grid-cols-2' : ''}`}>
      {block.items.map((item) => (
        <figure key={item.src}>
          <img src={item.src} alt={item.alt || ''} className="mx-auto block h-auto w-auto max-w-full max-h-[60svh] rounded-sm" loading="lazy" />
          {item.caption && <figcaption className="mt-2 text-sm text-[var(--color-titanium)]">{item.caption}</figcaption>}
          <Credit credit={item.credit} />
        </figure>
      ))}
    </div>
  )
}

/**
 * The U.S. Air Quality Index colors (2026-12-03), built in the page instead
 * of an image so every word stays readable and translatable. Colors are
 * AirNow's official hex values; each band also says its name, so color is
 * never the only cue.
 */
function AqiScale({ block }) {
  return (
    <figure>
      {block.title && <p className="mb-3 font-display text-lg text-[var(--color-paper)]">{block.title}</p>}
      <ol className="overflow-hidden rounded-sm border border-[var(--color-titanium)]/20">
        {block.levels.map((lv) => (
          <li key={lv.name} className="flex items-stretch border-b border-[var(--color-titanium)]/15 last:border-b-0">
            <span className="flex w-24 shrink-0 items-center justify-center px-2 py-3 text-center text-sm font-semibold sm:w-28" style={{ background: lv.color, color: lv.ink }}>
              {lv.range}
            </span>
            <span className="px-4 py-3 text-sm leading-relaxed">
              <span className="block font-semibold text-[var(--color-paper)]">{lv.name}</span>
              <span className="text-[var(--color-titanium)]">{lv.text}</span>
            </span>
          </li>
        ))}
      </ol>
      <Credit credit={block.credit} />
    </figure>
  )
}

function CareerBlock({ block }) {
  return (
    <aside className="overflow-hidden rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx-2)]/60">
      {block.image && (
        <figure className="border-b border-[var(--color-gold)]/20">
          <img src={block.image.src} alt={block.image.alt || ''} className={FIT_IMG} loading="lazy" />
          <div className="px-5 pb-1">
            <Credit credit={block.image.credit} />
          </div>
        </figure>
      )}
      {/* Portraits (2026-12-02): one or two archival photos of the featured person, side by side. */}
      {block.portraits?.length > 0 && (
        <div className={`mx-auto grid max-w-md gap-4 px-5 pt-5 ${block.portraits.length > 1 ? 'grid-cols-2' : 'max-w-[14rem] grid-cols-1'}`}>
          {block.portraits.map((p) => (
            <figure key={p.src}>
              {/* 2026-12-05: whole photo, never cropped or enlarged past its own size. */}
              <img src={p.src} alt={p.alt || ''} className="mx-auto block h-auto w-auto max-w-full max-h-[50svh] rounded-sm" loading="lazy" />
              <Credit credit={p.credit} />
            </figure>
          ))}
        </div>
      )}
      <div className="p-5">
        <p className="text-xs uppercase tracking-wide text-[var(--color-gold)]/90">Career spotlight</p>
        <p className="mt-1 font-display text-xl text-[var(--color-paper)]">{block.role}</p>
        {/* Inserts (2026-12-06, Hero: put the photos "within the paragraph instead of
            after it"): { after: n, items } shows a gallery right after paragraph n. */}
        {block.inserts?.length ? (
          block.text.split(/\n\n+/).map((para, i) => {
            const ins = block.inserts.filter((x) => x.after === i)
            return (
              <div key={i}>
                <div className={`mt-2 ${bodyText}`}>
                  <Paragraphs text={para} />
                </div>
                {ins.map((x, j) => (
                  <div key={j} className="my-5">
                    <GalleryBlock block={x} />
                  </div>
                ))}
              </div>
            )
          })
        ) : (
          <div className={`mt-2 ${bodyText}`}>
            <Paragraphs text={block.text} />
          </div>
        )}
      </div>
    </aside>
  )
}

function SourcesBlock({ block }) {
  return (
    <div className="border-t border-[var(--color-titanium)]/20 pt-6">
      <p className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/80">Sources</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {block.items.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noreferrer" className="text-[var(--color-titanium)] underline decoration-[var(--color-gold)]/40 hover:text-[var(--color-gold)]">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ActivityBlock({ block, where }) {
  const entry = CLASSROOM_MODULES[block.componentKey]
  if (!entry) return null
  return (
    <div>
      <EmbeddedActivity
        src={entry.embedPath}
        title={block.title || block.componentKey}
        componentKey={block.componentKey}
        classSlug={where.classSlug}
        moduleOrder={where.moduleOrder}
        heightClass="h-[70vh]"
      />
    </div>
  )
}

export default function ContentBlocks({ blocks, layer, where }) {
  const visible = (blocks || []).filter((b) => blockVisibleIn(b, layer))
  return (
    <div className="space-y-8">
      {visible.map((block, i) => {
        const key = block.id || `${block.type}-${i}`
        switch (block.type) {
          case 'meta':
            return <MetaBlock key={key} block={block} />
          case 'phase':
            return <PhaseBlock key={key} block={block} />
          case 'heading':
            return (
              <h3 key={key} className="font-display text-xl font-semibold text-[var(--color-paper)] md:text-2xl">
                <Inline text={block.text} />
              </h3>
            )
          case 'paragraph':
            return (
              <div key={key} className={bodyText}>
                <Paragraphs text={block.text} />
              </div>
            )
          case 'list':
            return <ListBlock key={key} block={block} />
          case 'callout':
            return <CalloutBlock key={key} block={block} />
          case 'artifact':
            return <ArtifactBlock key={key} block={block} />
          case 'vocab':
            return <VocabBlock key={key} block={block} layer={layer} />
          case 'reveal':
            return <RevealBlock key={key} block={block} />
          case 'systems':
            return <SystemsBlock key={key} block={block} />
          case 'video':
            return <VideoBlock key={key} block={block} />
          case 'hotspots':
            return <HotspotsBlock key={key} block={block} />
          case 'reflexarc':
            return <ReflexArc key={key} block={block} />
          case 'airpath':
            return <AirPath key={key} block={block} />
          case 'foodpath':
            return <FoodPath key={key} block={block} />
          case 'lungmodel':
            return <LungModel key={key} block={block} Inline={Inline} />
          case 'periodictable':
            return <PeriodicTable key={key} block={block} Inline={Inline} />
          case 'buildatom':
            return <BuildAtom key={key} block={block} />
          case 'sourcedoc':
            return <SourceDoc key={key} block={block} Inline={Inline} Credit={Credit} />
          case 'ratesim':
            return <RateSimulator key={key} block={block} Inline={Inline} where={where} />
          case 'labelreaction':
            return <LabelReaction key={key} block={block} Inline={Inline} />
          case 'choicepoll':
            return <ChoicePoll key={key} block={block} Inline={Inline} where={where} />
          case 'systemsorbit':
            return <SystemsOrbit key={key} block={block} />
          case 'systemsremix':
            return <SystemsRemix key={key} block={block} Inline={Inline} where={where} />
          case 'rateparticles':
            return <RateParticles key={key} block={block} />
          case 'ratemeter':
            return <RateMeter key={key} block={block} Inline={Inline} />
          case 'collisionlab':
            return <CollisionLab key={key} block={block} Inline={Inline} />
          case 'energyhill':
            return <EnergyHill key={key} block={block} />
          case 'termmatch':
            return <TermMatch key={key} block={block} where={where} />
          case 'scenariopick':
            return <ScenarioPick key={key} block={block} Inline={Inline} where={where} />
          case 'ideatrio':
            return <IdeaTrio key={key} block={block} />
          case 'collisionsort':
            return <CollisionSort key={key} block={block} Inline={Inline} where={where} />
          case 'explainbuilder':
            return <ExplainBuilder key={key} block={block} where={where} />
          case 'reactiondesigner':
            return <ReactionDesigner key={key} block={block} Inline={Inline} />
          case 'capstonestudio':
            return <CapstoneStudio key={key} block={block} Inline={Inline} where={where} />
          case 'rubriccheck':
            return <RubricCheck key={key} block={block} where={where} />
          case 'coursecomplete':
            return <CourseComplete key={key} block={block} />
          case 'powerexplorer':
            return <PowerExplorer key={key} block={block} Inline={Inline} where={where} />
          case 'waterscenario':
            return <WaterScenario key={key} block={block} Inline={Inline} where={where} />
          case 'leaderchoice':
            return <LeaderChoice key={key} block={block} where={where} />
          case 'futurecity':
            return <FutureCity key={key} block={block} Inline={Inline} where={where} />
          case 'communityweb':
            return <CommunityWeb key={key} block={block} />
          case 'safetyshield':
            return <SafetyShield key={key} block={block} />
          case 'badgeunlock':
            return <BadgeUnlock key={key} block={block} where={where} />
          case 'toolmorph':
            return <ToolMorph key={key} block={block} Inline={Inline} />
          case 'firethread':
            return <FireThread key={key} block={block} Inline={Inline} />
          case 'plotpreview':
            return (
              <figure key={key} className="mx-auto my-6 max-w-sm">
                <LivingPlot levels={{}} />
              </figure>
            )
          case 'tapline':
            return <TapLine key={key} block={block} />
          case 'deepdive':
            return <DeepDive key={key} block={block} />
          case 'cycletap':
            return <CycleTap key={key} block={block} />
          case 'checklist':
            return <Checklist key={key} block={block} />
          case 'orderreveal':
            return block.mag ? <PullThread key={key} block={block} /> : <OrderReveal key={key} block={block} />
          case 'flipcards':
            return block.mag ? <MagCards key={key} block={block} /> : <FlipCards key={key} block={block} />
          case 'soilparts':
            return <SoilParts key={key} block={block} />
          case 'courseprofile':
            return <CourseProfile key={key} block={block} />
          case 'soildescent':
            return <SoilDescent key={key} block={block} />
          case 'growlab':
            return <GrowLab key={key} block={block} where={where} />
          case 'jartest':
            return <JarTest key={key} block={block} />
          case 'habitat':
            return <HabitatScene key={key} block={block} />
          case 'symbiosis':
            return <Symbiosis key={key} block={block} />
          case 'foodweb':
            return <FoodWebBuilder key={key} block={block} where={where} />
          case 'nutrientsim':
            return <NutrientSim key={key} block={block} where={where} />
          case 'decompbags':
            return <DecompBags key={key} block={block} where={where} />
          case 'handslab':
            return <DecompBags key={key} block={block} where={where} />
          case 'plantparts':
            return <PlantParts key={key} block={block} />
          case 'waterroots':
            return <WaterRoots key={key} block={block} />
          case 'photosynthesis':
            return <Photosynthesis key={key} block={block} />
          case 'transpiration':
            return <Transpiration key={key} block={block} />
          case 'germination':
            return <Germination key={key} block={block} />
          case 'lifecycles':
            return <LifeCycles key={key} block={block} />
          case 'pollination':
            return <Pollination key={key} block={block} />
          case 'growthsim':
            return <GrowthSim key={key} block={block} where={where} />
          case 'nutrientexplorer':
            return <NutrientExplorer key={key} block={block} />
          case 'uptake':
            return <Uptake key={key} block={block} />
          case 'phslider':
            return <PhSlider key={key} block={block} />
          case 'npkmatch':
            return <NpkMatch key={key} block={block} />
          case 'soiltest':
            return <SoilTest key={key} block={block} />
          case 'runoff':
            return <Runoff key={key} block={block} />
          case 'cabbagelab':
            return <CabbageLab key={key} block={block} where={where} />
          case 'nutrientbalance':
            return <BalanceSim key={key} block={block} where={where} />
          case 'irrigation':
            return <Irrigation key={key} block={block} />
          case 'waterwisdom':
            return <WaterWisdom key={key} block={block} where={where} />
          case 'mulchlab':
            return <MulchLab key={key} block={block} />
          case 'aphidchoice':
            return <AphidChoice key={key} block={block} />
          case 'pestmatch':
            return <PestMatch key={key} block={block} where={where} />
          case 'ipmcase':
            return <IpmCase key={key} block={block} />
          case 'compostpile':
            return <CompostPile key={key} block={block} />
          case 'fertilitypicker':
            return <FertilityPicker key={key} block={block} where={where} />
          case 'cycleloop':
            return <CycleLoop key={key} block={block} />
          case 'farmsim':
            return <FarmSim key={key} block={block} where={where} />
          case 'foodmap':
            return <FoodMap key={key} block={block} />
          case 'foodtimeline':
            return <FoodTimeline key={key} block={block} />
          case 'herbshelf':
            return <HerbShelf key={key} block={block} />
          case 'recordtrail':
            return <RecordTrail key={key} block={block} />
          case 'sebiideas':
            return <SebiIdeas key={key} block={block} where={where} />
          case 'evidencecheck':
            return <EvidenceCheck key={key} block={block} where={where} />
          case 'mealbuilder':
            return <MealBuilder key={key} block={block} where={where} />
          case 'wellnesswheel':
            return <WellnessWheel key={key} block={block} where={where} />
          case 'cottoncrisis':
            return <CottonCrisis key={key} block={block} />
          case 'rotationwheel':
            return <RotationWheel key={key} block={block} />
          case 'nitrogenlab':
            return <NitrogenLab key={key} block={block} />
          case 'liberationmatch':
            return <LiberationMatch key={key} block={block} where={where} />
          case 'climatechain':
            return <ClimateChain key={key} block={block} where={where} />
          case 'heatlayers':
            return <HeatLayers key={key} block={block} />
          case 'actionlab':
            return <ActionLab key={key} block={block} where={where} />
          case 'capstonepick':
            return <CapstonePick key={key} block={block} where={where} />
          case 'planbuilder':
            return <PlanBuilder key={key} block={block} where={where} />
          case 'stewardmap':
            return <StewardMap key={key} block={block} where={where} />
          case 'principlespick':
            return <PrinciplesPick key={key} block={block} where={where} />
          case 'commitment':
            return <Commitment key={key} block={block} where={where} />
          case 'ledgerrecap':
            return <LedgerRecap key={key} block={block} />
          case 'stewardcert':
            return <StewardCertificate key={key} block={block} />
          case 'skyscene':
            return <SkyScene key={key} block={block} />
          case 'skywatch':
            return <SkyWatch key={key} block={block} where={where} />
          case 'hazeslider':
            return <HazeSlider key={key} block={block} />
          case 'weathersort':
            return <WeatherSort key={key} block={block} where={where} />
          case 'skychoice':
            return <SkyChoice key={key} block={block} where={where} />
          case 'signmatch':
            return <SignMatch key={key} block={block} where={where} />
          case 'seasonsim':
            return <SeasonSim key={key} block={block} where={where} />
          case 'rotationplanner':
            return <RotationPlanner key={key} block={block} where={where} />
          case 'systemsledger':
            return <SystemsLedger key={key} block={block} where={where} />
          case 'nextmodule':
            return <NextModule key={key} block={block} Inline={Inline} where={where} />
          case 'speedsort':
            return <SpeedSort key={key} block={block} Inline={Inline} where={where} />
          case 'alchemylab':
            return <AlchemyLab key={key} block={block} Inline={Inline} where={where} />
          case 'matterzoom':
            return <MatterZoom key={key} block={block} />
          case 'changedemo':
            return <ChangeDemo key={key} block={block} Inline={Inline} />
          case 'lightgrid':
            return <LightGrid key={key} block={block} Inline={Inline} />
          case 'thennow':
            return <ThenNow key={key} block={block} Inline={Inline} />
          case 'particlestates':
            return <ParticleStates key={key} block={block} Inline={Inline} />
          case 'changesort':
            return <ChangeSort key={key} block={block} Inline={Inline} where={where} />
          case 'atomcount':
            return <AtomCount key={key} block={block} />
          case 'evidencelab':
            return <EvidenceLab key={key} block={block} Inline={Inline} where={where} />
          case 'challengeboard':
            return <ChallengeBoard key={key} block={block} Inline={Inline} />
          case 'balancelab':
            return <BalanceLab key={key} block={block} Inline={Inline} />
          case 'fuellab':
            return <FuelLab key={key} block={block} Inline={Inline} />
          case 'bonesoak':
            return <BoneSoak key={key} block={block} Inline={Inline} />
          case 'skinlab':
            return <SkinLab key={key} block={block} Inline={Inline} />
          case 'musclelab':
            return <MuscleLab key={key} block={block} Inline={Inline} />
          case 'muscletypes':
            return <MuscleTypes key={key} block={block} Inline={Inline} />
          case 'systemhub':
            return <SystemHub key={key} block={block} Inline={Inline} />
          case 'backpackcompare':
            return <BackpackCompare key={key} block={block} Inline={Inline} />
          case 'xraylab':
            return <XRayLab key={key} block={block} Inline={Inline} />
          case 'systemweb':
            return <SystemWeb key={key} block={block} where={where} />
          case 'parallaxcover':
            return <ParallaxCover key={key} block={block} Inline={Inline} />
          case 'pullquote':
            return <PullQuote key={key} text={block.text} accent={block.accent} />
          case 'editorial':
            return <Editorial key={key} block={block} Inline={Inline} />
          case 'image':
            if (block.wrapText) {
              // Text flows around a picture that floats to the left (the Latimer patent).
              return (
                <div key={key} className="flow-root">
                  <figure className="float-left mb-2 mr-4 w-[46%] max-w-[16rem]">
                    <div className="rounded-sm bg-white p-2">
                      <img src={block.src} alt={block.alt || ''} className="block h-auto w-full" loading="lazy" />
                    </div>
                    {block.caption && <figcaption className="mt-2 text-xs leading-snug text-[var(--color-titanium)]">{block.caption}</figcaption>}
                    <Credit credit={block.credit} />
                  </figure>
                  {String(block.wrapText)
                    .split('\n\n')
                    .map((t, i) => (
                      <p key={i} className="mb-3 text-base leading-relaxed text-[var(--color-paper)]">
                        <Inline text={t} />
                      </p>
                    ))}
                </div>
              )
            }
            return (
              <figure key={key} className={block.small ? 'mx-auto max-w-[13rem]' : block.narrow ? 'mx-auto max-w-sm' : undefined}>
                {block.panel ? (
                  // Line-art figures (Servier) have dark outlines, so they sit on a white panel.
                  <div className="mx-auto w-fit max-w-full rounded-sm bg-white p-3">
                    {block.glow ? <GlowFigure block={block} /> : <img src={block.src} alt={block.alt || ''} className={FIT_IMG} loading="lazy" />}
                  </div>
                ) : (
                  <img src={block.src} alt={block.alt || ''} className={`${FIT_IMG} rounded-sm`} loading="lazy" />
                )}
                {block.caption && <figcaption className="mt-2 text-sm text-[var(--color-titanium)]">{block.caption}</figcaption>}
                <Credit credit={block.credit} />
                {/* Images full of lettering (posters, primary sources) carry their
                    words here too: unreadable at phone width otherwise, and too
                    long for alt text. */}
                {Array.isArray(block.transcript) && block.transcript.length > 0 && (
                  <details className="mt-3 rounded-sm border border-[var(--color-titanium)]/20 px-4 py-3 text-sm">
                    <summary className="cursor-pointer text-[var(--color-gold)]">{block.transcriptLabel || 'Read the words in this image'}</summary>
                    <div className="mt-3 space-y-3 text-[var(--color-paper)]/90">
                      {block.transcript.map((line, i) => (
                        <p key={i}>
                          <Inline text={line} />
                        </p>
                      ))}
                    </div>
                  </details>
                )}
              </figure>
            )
          case 'gallery':
            return <GalleryBlock key={key} block={block} />
          case 'aqi':
            return <AqiScale key={key} block={block} />
          case 'activity':
            return <ActivityBlock key={key} block={block} where={where} />
          case 'reflection':
            return <ReflectionBlock key={key} block={block} where={where} />
          case 'quiz':
            // Keyed by layer too: switching layers changes the question set,
            // so answers in progress reset rather than pointing at the wrong
            // question.
            return <QuizBlock key={`${key}-${layer}`} block={block} where={where} layer={layer} />
          case 'choices':
            return <ChoicesBlock key={key} block={block} />
          case 'career':
            return <CareerBlock key={key} block={block} />
          case 'sources':
            return <SourcesBlock key={key} block={block} />
          default:
            return null
        }
      })}
    </div>
  )
}
