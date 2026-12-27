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
    slug: 'black-stele',
    title: 'The Black Stele Protocol',
    blurb: 'Rebuild the past of Nubia from fragmented records. Question what was erased.',
    intro: [
      'A stele (STEE-lee) is an upright stone slab carved with writing or pictures. Kings and temples raised them to record laws, victories and gifts, so the story would last.',
      'Piye\u0027s Victory Stele, at Jebel Barkal, is one from Kush. Many steles were broken, moved or carved over. In this game you rebuild a broken Black Stele of Nubia from fragments of records, and ask what was erased.',
    ],
    embed: 'self',
    url: '/arcade/blackstele/',
  },
  {
    slug: 'trivia',
    title: 'Chronos Trivia',
    blurb: 'Melanated history trivia, updated monthly.',
    embed: 'iframe',
    url: 'https://chronos-trivia-18f29dbf.base44.app',
  },
  {
    slug: 'search-daily',
    title: 'Sovereign Search Daily',
    blurb: 'A new word search every day.',
    embed: 'iframe',
    url: 'https://sovereign-search-daily.base44.app',
  },
]

/**
 * Arcade aisles (2026-12-21, pairing Hero approved). Each aisle has its own
 * cabinet render and ornament band from her Midjourney set; `cab` and `band`
 * name files in public/media/arcade/. Aisle names are unapproved copy.
 */
export const AISLES = [
  { id: 'strategy', name: 'Strategy', cab: 'gold', band: 'rods', games: ['chess', 'checkers', 'mancala', 'mahjong'] },
  { id: 'cards-tiles', name: 'Cards and Tiles', cab: 'lapis', band: 'lapis', games: ['spades', 'solitaire', 'bones'] },
  { id: 'mind', name: 'Mind', cab: 'malachite', band: 'malachite', games: ['black-stele', 'trivia', 'search-daily'] },
  { id: 'adventure', name: 'Adventure', cab: 'carnelian', band: 'amber', games: ['heru-warrior-scholar'] },
]

// Where the black marquee and screen glass sit on each cabinet render, as
// fractions of the image: [x, y, w, h]. Image sizes are the cut-out sizes.
export const CABINETS = {
  gold: { w: 560, h: 1345, screen: [0.246, 0.267, 0.55, 0.323], marquee: [0.218, 0.201, 0.564, 0.062] },
  lapis: { w: 560, h: 1256, screen: [0.227, 0.369, 0.55, 0.214], marquee: [0.191, 0.173, 0.627, 0.1] },
  malachite: { w: 560, h: 1208, screen: [0.216, 0.233, 0.584, 0.323], marquee: [0.079, 0.156, 0.843, 0.069] },
  carnelian: { w: 560, h: 1039, screen: [0.248, 0.387, 0.507, 0.231], marquee: [0.186, 0.184, 0.63, 0.097] },
}

// Cabinets from the same set that no aisle uses yet. They stand dark at the
// back of the hall until a game takes each one.
Object.assign(CABINETS, {
  s1: { w: 420, h: 767, screen: [0.238, 0.383, 0.59, 0.25], marquee: [0.167, 0.19, 0.662, 0.099] },
  s2: { w: 420, h: 747, screen: [0.25, 0.387, 0.49, 0.228], marquee: [0.167, 0.174, 0.669, 0.124] },
  s3: { w: 420, h: 798, screen: [0.236, 0.332, 0.605, 0.302], marquee: [0.167, 0.192, 0.664, 0.099] },
  s4: { w: 420, h: 1102, screen: [0.188, 0.354, 0.619, 0.238], marquee: [0.326, 0.226, 0.519, 0.061] },
  s5: { w: 420, h: 942, screen: [0.226, 0.368, 0.55, 0.214], marquee: [0.19, 0.173, 0.626, 0.1] },
  s6: { w: 420, h: 978, screen: [0.2, 0.301, 0.593, 0.309], marquee: [0.2, 0.235, 0.6, 0.055] },
})
export const SPARE_CABS = ['s1', 's2', 's4', 's6', 's5', 's3']
