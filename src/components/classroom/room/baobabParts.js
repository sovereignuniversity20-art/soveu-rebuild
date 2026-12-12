/**
 * The baobab's tappable parts (2026-12-12). x and y are percentages of the
 * picture. WORDING IS DRAFT for Hero; every fact has a source below it.
 * The soil layer text is the same as the Soil Descent in Roots Module 1.
 */
const SRC = {
  crc: { label: 'Taylor and Francis, the African baobab chapter', url: 'https://www.taylorfrancis.com/books/9780429063299/chapters/10.1201/b11391-18' },
  zoo: { label: 'San Diego Zoo, Baobab', url: 'https://animals.sandiegozoo.org/node/545' },
  mcgill: { label: 'McGill, ChemistryTrees: the baobab', url: 'https://www.mcgill.ca/bioengineering-hyperbook/article/chemistry-trees-2025/baobab' },
  nrcs: {
    label: 'USDA NRCS, Agricultural management effects on earthworm populations',
    url: 'https://www.nrcs.usda.gov/publications/tech-resources-library/tn-sq-agr-190-11-agricultural-management-effects-on-earthworm-populations.pdf',
  },
  dws: { label: 'South Africa Department of Water and Sanitation, Oxidic soils', url: 'https://www.dws.gov.za/Groundwater/Groundwater_Dictionary/oxidic_soils.htm' },
}

export const PARTS = [
  {
    id: 'leaves',
    name: 'Leaves',
    piece: 'canopy',
    x: 54.7,
    y: 20.0,
    text: [
      'A baobab grows leaves when the rains come and drops them in the dry season. Going bare saves water, and the tree can stay leafless for months.',
      'Slide the Season dial to watch one year of the tree.',
    ],
    sources: [SRC.crc, SRC.zoo],
  },
  {
    id: 'trunk',
    name: 'The water tank',
    piece: 'trunk',
    x: 48.3,
    y: 45.2,
    text: [
      'The fat trunk is full of spongy wood that soaks up water in the rainy season. The biggest baobabs can hold more than 120,000 liters. The tree draws on that supply when the rains stop.',
      'In the dry season the bare branches look like roots reaching into the sky, so baobabs are often called upside-down trees.',
    ],
    sources: [SRC.mcgill, SRC.zoo],
  },
  {
    id: 'roots',
    name: 'Roots that reach far',
    piece: 'trunk',
    x: 32.2,
    y: 61.6,
    text: [
      'Baobab roots stay fairly shallow and spread wide, so they can catch a short rain before it sinks away. Roots have been found as far as 46 meters (about 150 feet) from the tree.',
      'Tiny soil fungi help too. They link up with roots and carry water and nutrients to the tree.',
    ],
    sources: [SRC.crc, SRC.mcgill],
  },
  {
    id: 'worm',
    name: 'Earthworms',
    piece: 'trunk',
    x: 67.3,
    y: 65.0,
    text: ['Worms eat dead plant material and mix it into the soil. Their tunnels let air and water reach the roots, and roots can follow the tunnels down.'],
    sources: [SRC.nrcs],
  },
  {
    id: 'topsoil',
    name: 'Topsoil',
    detail: 'A horizon',
    piece: 'topsoil',
    x: 82.0,
    y: 72.7,
    layer: true,
    text: ['Dark and crumbly, full of organic matter, roots and life. This is the layer most plants feed from.'],
    sources: [],
  },
  {
    id: 'subsoil',
    name: 'Subsoil',
    detail: 'B horizon',
    piece: 'subsoil',
    x: 82.0,
    y: 81.4,
    layer: true,
    text: ['Lighter and often full of clay. Water and minerals washed down from the topsoil collect here. Deep roots reach it.', 'Red and orange colors in soil often come from iron minerals.'],
    sources: [SRC.dws],
  },
  {
    id: 'parent',
    name: 'Broken rock',
    detail: 'C horizon',
    piece: 'parent',
    x: 76.1,
    y: 90.6,
    layer: true,
    text: ['Broken pieces of rock that are slowly weathering. Over thousands of years, this becomes new soil.'],
    sources: [],
  },
]

/** Pieces the picture is cut into when the layers lift. from and to are fractions of the picture's height. */
export const PIECES = [
  { id: 'canopy', from: 0, to: 0.3938, lift: -18 },
  { id: 'trunk', from: 0.3938, to: 0.6886, lift: -18 },
  { id: 'topsoil', from: 0.6886, to: 0.7659, lift: -11 },
  { id: 'subsoil', from: 0.7659, to: 0.8626, lift: -5.5 },
  { id: 'parent', from: 0.8626, to: 1, lift: 0 },
]
