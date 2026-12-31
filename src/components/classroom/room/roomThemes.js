/**
 * The classroom "room kit" (2026-12-08, Hero: "one room, reskinned").
 *
 * Every classroom is the inside of the Djenné-inspired Classrooms building
 * from SoveU Campus: earthen walls, palm-wood beams, lit niches and an open
 * oculus onto the campus sky. Each class reskins the same room with its own
 * palette, its signature object at the center, and one Adinkra symbol
 * carved faintly into the niche panels. A new class needs only an entry
 * here (and its centerpiece art); nothing else is rebuilt.
 *
 * All positions are percentages of the room plate (Hero's Midjourney render,
 * 3360 x 1440, so 7:3), measured from the image itself:
 *   - the oculus is an ellipse fitted to the sky's edge in the render,
 *   - the niche glows sit on the four lit wall niches,
 *   - the floor line (where the centerpiece stands) is the front of the
 *     central walkway, between the two reflecting pools.
 */

export const ROOM = {
  aspect: 3360 / 1440,
  plate: '/media/rooms/room-plate.webp',
  plateSmall: '/media/rooms/room-plate-sm.webp',
  // The render's own sky, dimmed a little, sits behind the cut-out oculus so
  // the Milky Way stays; the live campus stars twinkle on top of it.
  sky: { src: '/media/rooms/room-sky.webp', left: 15.48, width: 70.06, height: 49.79 },
  oculus: { cx: 50.52, cy: 12.54, rx: 33.85, ry: 34.5 },
  niches: [
    { x: 8.1, y: 56, w: 7, h: 30 },
    { x: 34.2, y: 64, w: 5.5, h: 20 },
    { x: 66.4, y: 64, w: 5.5, h: 20 },
    { x: 92.2, y: 56, w: 7, h: 30 },
  ],
  // Where each class's Adinkra symbol is carved: the two inner niche panels.
  carvings: [
    { x: 34.2, y: 64.5, size: 2.4 },
    { x: 66.4, y: 64.5, size: 2.4 },
  ],
  floorY: 84,
}

export const ROOM_THEMES = {
  'living-systems-of-the-human-body': {
    // The hologram from Hero's render, cut out of its backdrop with its
    // garden: the body's vessels become roots in living plants.
    centerpiece: { src: '/media/rooms/human-body-hologram.webp', height: 52, aspect: 824 / 900 },
    // Funtunfunefu Denkyemfunefu, the two crocodiles that share one stomach:
    // many bodies, one shared life. Already taught in Human Body Module 5
    // (traced by SoveU from the public domain drawing).
    symbol: '/media/human-body/m5/funtunfunefu-denkyemfunefu.svg',
    palette: {
      glow: '#6fe3d4',
      glowSoft: 'rgba(111, 227, 212, 0.28)',
      accent: '#f08a6e',
      cover: '#0e2a2c',
      coverDeep: '#071618',
      foil: '#d9b46a',
    },
    motes: ['#f6dca8', '#f6dca8', '#8fe9dc'],
  },
  'ancient-astrologers-almanac': {
    // A brass orrery, built in code from Hero's render (Orrery.jsx), with
    // star charts of Orion and Sirius projected on the walls.
    centerpiece: { component: 'orrery', height: 60, aspect: 400 / 440 },
    wallArt: 'constellations',
    // Nsoromma, "child of the heavens" (star): guardianship (National Park
    // Service, African Burial Ground; University of Michigan DAAS).
    symbol: '/media/rooms/adinkra-nsoromma.svg',
    palette: {
      glow: '#f3c46b',
      glowSoft: 'rgba(243, 196, 107, 0.3)',
      accent: '#9d8cff',
      cover: '#12102a',
      coverDeep: '#06050f',
      foil: '#d9b46a',
      stars: true,
    },
    motes: ['#f6dca8', '#f6dca8', '#c9c2ff'],
  },
  'systems-of-change': {
    // Hero's lab bench render, cut out and shifted toward the course's
    // indigo and gold, with molecule diagrams lit on the walls.
    centerpiece: { src: '/media/rooms/chem-bench.webp', height: 36, aspect: 994 / 887, grounded: true },
    wallArt: 'molecules',
    // Mmere Dane, "time changes": change, life's dynamics (Culturally
    // Situated Design Tools, csdt.org).
    symbol: '/media/rooms/adinkra-mmere-dane.svg',
    palette: {
      glow: '#d4a574',
      glowSoft: 'rgba(212, 165, 116, 0.3)',
      accent: '#f5e6d3',
      cover: '#1e1b4b',
      coverDeep: '#0e0c26',
      foil: '#d4a574',
    },
    motes: ['#f5e6d3', '#d4a574', '#d4a574'],
  },
  'soveu-odyssey-ai-ar-vr': {
    // Its own room: Hero's curved projection wall with learning pods
    // (OdysseyScene.jsx), the wall showing a live star field.
    scene: 'odyssey',
    // Nkyinkyim, "twisting": initiative, dynamism and versatility (Culturally
    // Situated Design Tools, csdt.org; adinkrasymbols.org).
    symbol: '/media/rooms/adinkra-nkyinkyim.svg',
    palette: {
      glow: '#b69cff',
      glowSoft: 'rgba(170, 130, 255, 0.32)',
      accent: '#7fe3ff',
      cover: '#1d1446',
      coverDeep: '#0b0722',
      foil: '#d9b46a',
      stars: true,
    },
    motes: ['#c9b6ff', '#c9b6ff', '#8fe6ff'],
  },
  'physics-and-engineering': {
    // Takes over the Odyssey room (2026-12-31, Hero): the curved projection wall with
    // pods and a live star field. Technology Odyssey is on the back burner.
    scene: 'odyssey',
    symbol: '/media/rooms/adinkra-nkyinkyim.svg',
    palette: {
      glow: '#b69cff',
      glowSoft: 'rgba(170, 130, 255, 0.32)',
      accent: '#7fe3ff',
      cover: '#1d1446',
      coverDeep: '#0b0722',
      foil: '#d9b46a',
      stars: true,
    },
    motes: ['#c9b6ff', '#c9b6ff', '#8fe6ff'],
  },
  'roots-and-resilience': {
    // Earth palette: deep brown, forest green, sun gold. Centerpiece: a
    // baobab with open roots over a soil profile (Hero's art, 2026-12-12).
    centerpiece: { component: 'baobab', src: '/media/rooms/roots-baobab.webp', bareSrc: '/media/rooms/roots-baobab-bare.webp', height: 56, aspect: 1833 / 2244 },
    // Asase Ye Duru, "the earth has weight": the
    // divinity of Mother Earth (NPS African Burial Ground). SVG from
    // Wikimedia Commons (Boqino), supplied by Hero 2026-12-12.
    symbol: '/media/rooms/adinkra-asase-ye-duru.svg',
    palette: {
      glow: '#e0b85a',
      glowSoft: 'rgba(224, 184, 90, 0.3)',
      accent: '#7fbf55',
      cover: '#2a1d12',
      coverDeep: '#140d07',
      foil: '#d9b46a',
    },
    motes: ['#f6dca8', '#f6dca8', '#a8d98a'],
  },
}

export function roomThemeFor(slug) {
  return ROOM_THEMES[slug] || null
}
