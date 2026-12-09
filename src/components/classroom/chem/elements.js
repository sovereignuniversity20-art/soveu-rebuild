/**
 * The 118 elements for Chemistry Module 3's periodic table (2026-12-09).
 * [atomic number, symbol, name] in order; the table position (group,
 * period) is worked out from the atomic number. Lanthanides (57 to 71) and
 * actinides (89 to 103) sit in the two rows under the main table.
 */
const LIST = `1 H Hydrogen|2 He Helium|3 Li Lithium|4 Be Beryllium|5 B Boron|6 C Carbon|7 N Nitrogen|8 O Oxygen|9 F Fluorine|10 Ne Neon|11 Na Sodium|12 Mg Magnesium|13 Al Aluminum|14 Si Silicon|15 P Phosphorus|16 S Sulfur|17 Cl Chlorine|18 Ar Argon|19 K Potassium|20 Ca Calcium|21 Sc Scandium|22 Ti Titanium|23 V Vanadium|24 Cr Chromium|25 Mn Manganese|26 Fe Iron|27 Co Cobalt|28 Ni Nickel|29 Cu Copper|30 Zn Zinc|31 Ga Gallium|32 Ge Germanium|33 As Arsenic|34 Se Selenium|35 Br Bromine|36 Kr Krypton|37 Rb Rubidium|38 Sr Strontium|39 Y Yttrium|40 Zr Zirconium|41 Nb Niobium|42 Mo Molybdenum|43 Tc Technetium|44 Ru Ruthenium|45 Rh Rhodium|46 Pd Palladium|47 Ag Silver|48 Cd Cadmium|49 In Indium|50 Sn Tin|51 Sb Antimony|52 Te Tellurium|53 I Iodine|54 Xe Xenon|55 Cs Cesium|56 Ba Barium|57 La Lanthanum|58 Ce Cerium|59 Pr Praseodymium|60 Nd Neodymium|61 Pm Promethium|62 Sm Samarium|63 Eu Europium|64 Gd Gadolinium|65 Tb Terbium|66 Dy Dysprosium|67 Ho Holmium|68 Er Erbium|69 Tm Thulium|70 Yb Ytterbium|71 Lu Lutetium|72 Hf Hafnium|73 Ta Tantalum|74 W Tungsten|75 Re Rhenium|76 Os Osmium|77 Ir Iridium|78 Pt Platinum|79 Au Gold|80 Hg Mercury|81 Tl Thallium|82 Pb Lead|83 Bi Bismuth|84 Po Polonium|85 At Astatine|86 Rn Radon|87 Fr Francium|88 Ra Radium|89 Ac Actinium|90 Th Thorium|91 Pa Protactinium|92 U Uranium|93 Np Neptunium|94 Pu Plutonium|95 Am Americium|96 Cm Curium|97 Bk Berkelium|98 Cf Californium|99 Es Einsteinium|100 Fm Fermium|101 Md Mendelevium|102 No Nobelium|103 Lr Lawrencium|104 Rf Rutherfordium|105 Db Dubnium|106 Sg Seaborgium|107 Bh Bohrium|108 Hs Hassium|109 Mt Meitnerium|110 Ds Darmstadtium|111 Rg Roentgenium|112 Cn Copernicium|113 Nh Nihonium|114 Fl Flerovium|115 Mc Moscovium|116 Lv Livermorium|117 Ts Tennessine|118 Og Oganesson`

const METALLOIDS = new Set([5, 14, 32, 33, 51, 52])
const NONMETALS = new Set([1, 6, 7, 8, 15, 16, 34])
const HALOGENS = new Set([9, 17, 35, 53, 85])
const NOBLE = new Set([2, 10, 18, 36, 54, 86])

function place(z) {
  if (z === 1) return [1, 1]
  if (z === 2) return [18, 1]
  const starts = [
    [3, 2],
    [11, 3],
    [19, 4],
    [37, 5],
    [55, 6],
    [87, 7],
  ]
  let period = 2
  let start = 3
  for (const [s, p] of starts) if (z >= s) [start, period] = [s, p]
  const i = z - start
  if (period <= 3) return [i < 2 ? i + 1 : i + 11, period]
  if (period <= 5) return [i + 1, period]
  // periods 6 and 7: two s-block, then the f-block row, then groups 4 to 18
  if (i < 2) return [i + 1, period]
  if (i < 17) return [i + 1, period === 6 ? 9 : 10, true] // f-block rows (columns 3 to 17)
  return [i - 13, period]
}

function category(z, group) {
  if (z >= 57 && z <= 71) return 'lanthanide'
  if (z >= 89 && z <= 103) return 'actinide'
  if (z >= 109) return 'unknown'
  if (NOBLE.has(z)) return 'noble'
  if (HALOGENS.has(z)) return 'halogen'
  if (NONMETALS.has(z)) return 'nonmetal'
  if (METALLOIDS.has(z)) return 'metalloid'
  if (group === 1) return 'alkali'
  if (group === 2) return 'alkaline'
  if (group >= 3 && group <= 12) return 'transition'
  return 'other'
}

export const ELEMENTS = LIST.split('|').map((row) => {
  const [n, symbol, name] = row.split(' ')
  const z = Number(n)
  const [col, row2] = place(z)
  return { z, symbol, name, col, row: row2, category: category(z, row2 <= 7 ? col : null) }
})

export const CATEGORIES = {
  alkali: { label: 'Alkali metals', color: '#f08a5d' },
  alkaline: { label: 'Alkaline earth metals', color: '#f6c177' },
  transition: { label: 'Transition metals', color: '#d4a574' },
  other: { label: 'Other metals', color: '#9fb4c7' },
  metalloid: { label: 'Metalloids', color: '#8bd3a0' },
  nonmetal: { label: 'Nonmetals', color: '#7dd3fc' },
  halogen: { label: 'Halogens', color: '#a78bfa' },
  noble: { label: 'Noble gases', color: '#f0abfc' },
  lanthanide: { label: 'Lanthanides', color: '#c4b5a0' },
  actinide: { label: 'Actinides', color: '#e8a0a0' },
  unknown: { label: 'Properties still unknown', color: '#6b7280' },
}
