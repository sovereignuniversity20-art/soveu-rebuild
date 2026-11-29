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
 * `?learner=<supabase user id>` is appended to the iframe src by
 * ModulePage.jsx itself (not stored here), so each module's own vault
 * submission system -- previously a random anonymous per-browser key --
 * attributes reflections in Hero's shared Make.com vault to the real
 * logged-in student instead. See each module repo's own learner-identity
 * file (patched locally, not pushed back to that repo's GitHub remote)
 * for the override logic.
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
}
