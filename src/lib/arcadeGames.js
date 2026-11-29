/**
 * The Arcade's game catalog -- planned 2026-11-29 with Hero via screen
 * recordings of the current Wix Arcade page and the games' own
 * lovable.dev / base44.app dashboards, to settle one question before any
 * code: can each game be exported and self-hosted, or does it stay
 * iframed from its original host?
 *
 * Two embed types came out of that:
 *
 *   'self' -- a Lovable-built game whose source Hero connected to her own
 *   GitHub org (sovereignuniversity20-art). Built to static output and
 *   copied into public/arcade/<slug>/ in *this* repo, so it's genuinely
 *   self-hosted and same-origin -- no third-party host dependency, no
 *   cross-origin embedding risk. Mahjong and Spades are the only two
 *   Lovable-built games in the catalog; everything else was built on
 *   base44, which (as of this check) gates its GitHub/code-export feature
 *   behind a paid Builder-plan upgrade Hero isn't subscribing to -- so
 *   those stay type 'iframe', pointed at their live base44.app host.
 *
 *   'iframe' -- embedded cross-origin from the game's existing host.
 *   Same visual cabinet frame either way (see ArcadePage.jsx); the
 *   difference is invisible to a player, it only matters for *our*
 *   hosting dependency and load reliability.
 *
 * `url` for a 'self' game is repo-relative (served straight out of
 * public/); for 'iframe' it's the game's live external URL.
 *
 * Trivia ("Chronos Trivia") stays iframe for a second reason beyond the
 * base44 paywall: its content is labeled "Updated Monthly" on the old
 * site, i.e. base44 is the system of record for that content -- pulling
 * it into a static self-hosted build would freeze it, not just relocate
 * it. Revisit only if/when a Supabase-backed trivia content model
 * (flagged as an open item in the rebuild plan) actually gets built.
 */
export const GAMES = [
  {
    slug: 'mahjong',
    title: 'Mahjong: The Path of Harmony',
    blurb: 'A meditative tile-matching game of pattern, memory, and cosmic harmony.',
    embed: 'self',
    url: '/arcade/mahjong/',
  },
  {
    slug: 'spades',
    title: 'Sovereign Spades',
    blurb: 'A game of trust, rhythm, and strategy.',
    embed: 'self',
    url: '/arcade/spades/',
  },
  {
    slug: 'solitaire',
    title: 'Ancestral Solitaire',
    blurb: 'Solitary meditation, one card at a time.',
    embed: 'iframe',
    url: 'https://ancestral-solitaire-0d76a383.base44.app',
  },
  {
    slug: 'heru-warrior-scholar',
    title: 'Heru: Warrior Scholar',
    blurb: 'A platforming journey of discipline and discovery.',
    embed: 'iframe',
    url: 'https://heru-warrior-scholar-69cb8920.base44.app',
  },
  {
    slug: 'chess',
    title: 'Ancestral Echoes: Chess',
    blurb: 'Every move a reflection of strategic consciousness.',
    embed: 'iframe',
    url: 'https://ancestral-echoes-chess-21bc5303.base44.app',
  },
  {
    slug: 'checkers',
    title: 'Quantum Checkers',
    blurb: 'A familiar board, reconsidered.',
    embed: 'iframe',
    url: 'https://quantum-checkers-d7505989.base44.app',
  },
  {
    slug: 'mancala',
    title: 'Cosmic Harvest: Mancala',
    blurb: "One of humanity's oldest games of counting and capture.",
    embed: 'iframe',
    url: 'https://soveu-cosmic-harvest-mancala.base44.app',
  },
  {
    slug: 'bones',
    title: 'Bones',
    blurb: 'A domino game of blocks, draws, and deciding when to hold back.',
    embed: 'iframe',
    url: 'https://soveu-bones.base44.app',
  },
  {
    slug: 'trivia',
    title: 'Chronos Trivia',
    blurb: 'Melanated history trivia -- updated monthly.',
    embed: 'iframe',
    url: 'https://chronos-trivia-18f29dbf.base44.app',
  },
  {
    slug: 'search-daily',
    title: 'Sovereign Search Daily',
    blurb: "A new word search every day.",
    embed: 'iframe',
    url: 'https://sovereign-search-daily.base44.app',
  },
]
