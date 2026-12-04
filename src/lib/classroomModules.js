/**
 * Registry for `content_type: 'custom'` Classroom modules -- the
 * `component_key` escape hatch already sitting in the `modules` table
 * schema but never wired to a real component until now (2026-11-29, "The
 * Ancient Astrologer's Almanac" class's 9 modules: each a standalone
 * Lovable-built interactive app Hero connected to her own GitHub, built to
 * static output and served same-origin from
 * public/classroom-modules/<key>/ -- same self-hosting pattern as the
 * Arcade's Mahjong/Spades, see arcadeGames.js for that precedent).
 *
 * ModulePage.jsx looks up `currentModule.component_key` here and, when
 * `content_type` is 'custom', renders this entry's `embedPath` in a
 * full-width iframe in place of the plain-text reader. Deliberately no
 * maximize/pop-out toggle, unlike Arcade's games (Hero's call during
 * planning) -- these are learning flows meant to sit in the page like a
 * lesson, not something to pop in and out of.
 *
 * Saving scholar work (2026-11-30, vault Phase 1): each app's build copy
 * includes src/soveu-vault-bridge.ts (local patch, never pushed back to the
 * Lovable repo), which intercepts the app's Make.com webhook fetch and
 * posts the entry to this page instead. EmbeddedActivity.jsx validates the
 * message and saves it to the signed-in scholar's own vault_entries rows.
 * Nothing leaves for Make.com, and no user ID goes into the iframe URL
 * (this replaces the short-lived `?learner=` approach, reverted before it
 * shipped).
 *
 * Embeds can also appear inside a standard module as an `activity` content
 * block (ContentBlocks.jsx), which is how the Human Body course will use
 * them: lesson copy around one or two apps.
 */
export const CLASSROOM_MODULES = {
  'sky-ancestor-archive': { embedPath: '/classroom-modules/sky-ancestor-archive/' },
  'module-2-banneker-proof': { embedPath: '/classroom-modules/module-2-banneker-proof/' },
  'module-3-planetary-id': { embedPath: '/classroom-modules/module-3-planetary-id/' },
  'systems-of-circles': { embedPath: '/classroom-modules/systems-of-circles/' },
  'dogon-sirius': { embedPath: '/classroom-modules/dogon-sirius/' },
  'trappist-1': { embedPath: '/classroom-modules/trappist-1/' },
  'nasa-life': { embedPath: '/classroom-modules/nasa-life/' },
  'your-cosmic-sovereign-universe': { embedPath: '/classroom-modules/your-cosmic-sovereign-universe/' },
  'sovereign-paths': { embedPath: '/classroom-modules/sovereign-paths/' },

  // The Living Systems of the Human Body (2026-12-01). Used as `activity`
  // content blocks inside lessons rather than as whole-module embeds.
  // Build copies are patched locally: basename, self-hosted fonts, brown
  // skin by default, and a sendToVault() call when a scholar finishes.
  'signal-explorer': { embedPath: '/classroom-modules/signal-explorer/' }, // repo: nervous-system-network
  'brain-explorer': { embedPath: '/classroom-modules/brain-explorer/' }, // repo: mindscapes-interactive
  'heart-explorer': { embedPath: '/classroom-modules/heart-explorer/' }, // repo: heart-explorers-journey
  'blood-flow-explorer': { embedPath: '/classroom-modules/blood-flow-explorer/' }, // repo: heart-lung-body-journey
  'breathe-easy': { embedPath: '/classroom-modules/breathe-easy/' }, // repo: breathe-easy-model
  'digestive-journey-lab': { embedPath: '/classroom-modules/digestive-journey-lab/' }, // repo: soveu-digestive-journey-lab
}
