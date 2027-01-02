/* Nubia and Kush exhibit: content as data. DRAFT copy for Hero's approval (2026-12-22).
 * Order of places is real (north to south, down the Nile); spacing in the river drawing is schematic.
 * `verify` lists claims written from memory or a single source that need a second source before launch. */

export const PLACES = [
  { id: 'memphis', name: 'Memphis', y: 22, land: 'kemet' },
  { id: 'thebes', name: 'Thebes', y: 62, land: 'kemet' },
  { id: 'aswan', name: 'Aswan', y: 98, land: 'kemet' },
  { id: 'faras', name: 'Faras', y: 138, land: 'kush' },
  { id: 'kerma', name: 'Kerma', y: 208, land: 'kush' },
  { id: 'dongola', name: 'Dongola', y: 236, land: 'kush' },
  { id: 'napata', name: 'Napata', y: 264, land: 'kush' },
  { id: 'meroe', name: 'Meroë', y: 332, land: 'kush' },
  { id: 'soba', name: 'Soba', y: 388, land: 'kush' },
]
/* Cataracts: tick marks only. Numbers are the real order, positions are approximate. */
export const CATARACTS = [
  { n: 2, y: 168 },
  { n: 3, y: 192 },
  { n: 4, y: 284 },
  { n: 5, y: 306 },
  { n: 6, y: 358 },
]

/* Photos. Livius.org images are CC0 by Marjon Verburg (license shown on each Livius page; Hero saw it on the pages on 2026-12-23).
 * `frame` is the display ratio (width / height). A frame that differs from the photo's own ratio lets the picture pan as you scroll.
 * Captions and alt text are new draft copy for Hero's approval. */
const CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/'
const LIV = { credit: 'Marjon Verburg, Livius.org', license: 'CC0', licenseUrl: CC0 }
export const IMAGES = {
  meroitic: {
    kind: 'Chart',
    credit: 'Wikimedia Commons, 2008 version',
    license: 'Public domain',
    licenseUrl: 'https://commons.wikimedia.org/wiki/File:Meroitic.png',
    url: 'https://commons.wikimedia.org/wiki/File:Meroitic.png',
    src: '/media/kush/scenes/meroitic-chart.webp',
    w: 1400,
    h: 1753,
    alt: 'A chart of the Meroitic alphabet in two columns. Each row shows a sign in the cursive form, the same sign in the carved hieroglyph form, and the sound it stands for.',
    cap: 'The Meroitic signs, in cursive and in carved form, next to the sounds they stand for.',
  },
  huy1: {
    credit: 'Museo Egizio photographic archive, C00069, 1905 to 1914',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    src: '/media/kush/scenes/huy-1.webp',
    url: 'https://archiviofotografico.museoegizio.it/en/archive/theban-region/qurnet-murai/tt40-tomb-of-amenhotep-huy/',
    alt: 'A black and white photograph of a wall painting: five Nubian men in profile with feathers in their hair, hoop earrings and spotted kilts.',
    cap: 'Nubian men in the tomb of Huy, Thebes.',
  },
  huy2: {
    credit: 'Museo Egizio photographic archive, C00102, 1905 to 1914',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    src: '/media/kush/scenes/huy-2.webp',
    url: 'https://archiviofotografico.museoegizio.it/en/archive/theban-region/qurnet-murai/tt40-tomb-of-amenhotep-huy/',
    alt: 'A black and white photograph of a wall painting: a Nubian figure in profile with a feathered headband, a hoop earring and a broad collar, beside a tall plume.',
    cap: 'A Nubian figure with a feathered headband, hoop earring and collar.',
  },
  huy3: {
    credit: 'Museo Egizio photographic archive, C00159, 1905 to 1914',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    src: '/media/kush/scenes/huy-3.webp',
    url: 'https://archiviofotografico.museoegizio.it/en/archive/theban-region/qurnet-murai/tt40-tomb-of-amenhotep-huy/',
    alt: 'A black and white photograph of a wall painting: five Nubians in long robes carry trays of gold rings in a line.',
    cap: 'Five Nubians bring tribute, including trays of gold rings.',
  },
  huy4: {
    credit: 'Museo Egizio photographic archive, C00165, 1905 to 1914',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    src: '/media/kush/scenes/huy-4.webp',
    url: 'https://archiviofotografico.museoegizio.it/en/archive/theban-region/qurnet-murai/tt40-tomb-of-amenhotep-huy/',
    alt: 'A black and white photograph of a wall painting: two Nubians with feathered headbands carry gold rings toward the viceroy, with a large drum and an animal below.',
    cap: 'Two Nubians bring tribute to the viceroy of Kush.',
  },
  anubis: {
    credit: 'Marjon Verburg, Livius.org',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    src: '/media/kush/scenes/anubis-el-kurru.webp',
    url: 'https://www.livius.org/pictures/sudan/napata/el-kurru/el-kurru-tombs-wall-painting-of-anubis/',
    w: 600,
    h: 800,
    alt: 'A faded wall painting of Anubis, a standing figure with a black jackal head, red-brown arms and skin, a white kilt with a yellow panel, and a tall staff.',
    cap: 'Anubis, the god of embalming and the dead, painted on a tomb wall at el-Kurru.',
  },
  nuri: {
    credit: 'Marjon Verburg, Livius.org',
    license: 'CC0',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    src: '/media/kush/scenes/nuri-pyramids.webp',
    url: 'https://www.livius.org/pictures/sudan/napata/nuri/pyramids-of-nuri',
    w: 349,
    h: 262,
    alt: 'Five steep-sided stone pyramids, some worn down, stand on pale desert sand under a clear blue sky.',
    cap: 'Pyramids at Nuri, where later kings such as Taharqa were buried. The first pyramids stand at el-Kurru.',
  },
  deffufa: {
    credit: 'Walter Callens, via World History Encyclopedia, resized',
    license: 'CC BY',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0',
    src: '/media/kush/kerma-western-deffufa.webp',
    url: 'https://www.worldhistory.org/image/1111/western-deffufa-temple-kerma/',
    alt: 'A huge, weathered mud-brick building with two tall ruined towers rises above low excavated walls in sandy ground under a blue sky with thin clouds.',
    cap: 'The Western Deffufa at Kerma, a mud-brick temple. The building seen today dates from after about 1750 BCE.',
  },
  ram: {
    credit: 'Bertramz, Wikimedia Commons, resized',
    license: 'CC BY 3.0',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
    src: '/media/kush/barkal-ram.webp',
    url: 'https://commons.wikimedia.org/wiki/File:Ram_Amun_Tempel_Barkal.jpg',
    alt: 'A weathered granite ram statue, lying down, in the sand in front of a temple site, with palm trees far behind.',
    cap: 'A ram statue in front of the temple of Amun at Jebel Barkal. The ram was Amun\u0027s sacred animal.',
  },
  piye: {
    kind: 'Drawing',
    credit: 'Auguste Mariette (1821 to 1881), Wikimedia Commons',
    license: 'Public domain',
    licenseUrl: 'https://commons.wikimedia.org/wiki/File:Stele_Piye_submission_Mariette.jpg',
    src: '/media/kush/piye-stele-mariette.webp',
    url: 'https://commons.wikimedia.org/wiki/File:Stele_Piye_submission_Mariette.jpg',
    alt: 'A black-and-white line drawing of the top of a stone stele. Egyptian figures stand before a horse, and three figures bow low below them, above lines of hieroglyphs.',
    cap: 'Drawing of the top of King Piye\u0027s victory stele, found at Jebel Barkal. Rulers from the Egyptian Delta bring tribute, including a horse. The stele is now in the Cairo Museum.',
  },
  kerma: {
    ...LIV,
    src: '/media/kush/kerma-deffufa.webp',
    w: 800,
    h: 600,
    frame: 1.5,
    url: 'https://www.livius.org/pictures/sudan/dukki-gel-kerma-pnubs/dukki-gel-town-with-deffufa/',
    alt: 'Low mud-brick walls of an excavated ancient town in sandy ground, with a huge, weathered mud-brick building rising in the background under a pale sky.',
    cap: 'The ancient town at Kerma, with a deffufa, a huge mud-brick building, in the background.',
  },
  barkal: {
    ...LIV,
    src: '/media/kush/jebel-barkal.webp',
    w: 600,
    h: 800,
    frame: 1.5,
    url: 'https://www.livius.org/pictures/sudan/napata/gebel-barkal/gebel-barkal-the-sacred-mountain-with-temple-of-amun/',
    alt: 'A tall, glowing orange sandstone mountain with a flat, steep face. At its foot stand the ruins of a temple, including two broken columns, and one small person kneels in the sand.',
    cap: 'Jebel Barkal, the sacred mountain at Napata, with a temple of Amun at its foot.',
  },
  taharqa: {
    ...LIV,
    src: '/media/kush/taharqa-tombos.webp',
    w: 600,
    h: 450,
    url: 'https://www.livius.org/pictures/sudan/tumbos/statue-taharqo',
    alt: 'A large stone statue of a standing king lying on its back in the sand among boulders, with palm trees and the river in the distance.',
    cap: 'Statue of King Taharqa (reigned about 690 to 664 BCE) at Tombos, Sudan.',
  },
  kings: {
    ...LIV,
    src: '/media/kush/napatan-kings-pnubs.webp',
    w: 600,
    h: 613,
    url: 'https://www.livius.org/pictures/sudan/dukki-gel-kerma-pnubs/kerma-museum-pieces/pnubs-statues-of-napatan-kings/',
    alt: 'Seven dark stone statues of Kushite kings of different sizes standing together in a museum room, each wearing a close-fitting crown or cap and a short kilt.',
    cap: 'Statues of Napatan kings from Pnubs, in the Kerma Archaeological Museum, about 700 to 500 BCE.',
  },
  meroe: {
    ...LIV,
    src: '/media/kush/meroe-pyramids.webp',
    w: 800,
    h: 600,
    frame: 1.5,
    url: 'https://www.livius.org/pictures/sudan/meroe/meroe-northern-pyramids-3/',
    alt: 'Two steep stone pyramids under a deep blue sky. The one at right has a broken top, and a small chapel with a doorway stands in front of it.',
    cap: 'Pyramids in the northern cemetery at Meroë, each with a small chapel at its front.',
  },
  trade: {
    src: '/media/kush/kush-trade-links.webp',
    w: 1440,
    h: 1656,
    alt: 'Schematic map of Kush with arrows showing trade directions north along the Nile, east toward the Red Sea, and south and west toward the interior.',
    cap: 'Schematic map. Trade directions only, not surveyed routes.',
    credit: 'SoveU original',
  },
}

export const ERAS = [
  {
    id: 'kerma',
    years: 'About 2450 to 1500 BCE',
    title: 'Kerma: a great kingdom in the south',
    nodes: ['kerma'],
    imgs: ['kerma'],
    place: 'Around the Third Cataract, upstream of Egypt (Ancient Kemet, modern-day Egypt).',
    power: 'Kerma grew into a strong kingdom with its own kings, a walled capital and huge mud-brick buildings. Archaeologists count it among the first great states in inner Africa.',
    events: ['Egyptian texts already call the southern land Kush by the Middle Kingdom.', 'Kerma traded with Egypt and also fought it. By about 1500 BCE, Egypt had conquered it.'],
    record: 'Almost every written word about Kerma was written by Egyptians. Its own story comes from archaeology.',
  },
  {
    id: 'empire',
    years: 'About 1550 to 1070 BCE',
    title: 'Under Egyptian rule',
    nodes: ['thebes', 'aswan', 'faras', 'kerma', 'napata'],
    place: 'Egypt pushed its border far up the Nile, past the Third Cataract.',
    power: 'Egypt governed Nubia through a viceroy, with forts, temples and gold mines. Nubians served as soldiers, builders and officials, and Nubian and Egyptian customs blended.',
    events: ['Nubian gold flowed north to Egypt.', 'When Egypt weakened around 1070 BCE, its hold on the south ended.'],
    record: 'Egyptian royal texts often call Kush wretched. That is the voice of a conqueror, not a neutral report.',
  },
  {
    id: 'napata',
    years: 'About 780 to 660 BCE',
    title: 'Napata: Kush rises, then rules Egypt',
    nodes: ['napata', 'thebes', 'memphis'],
    imgs: ['barkal'],
    band: ['taharqa', 'kings'],
    place: 'A new capital at Napata, beside Jebel Barkal, the sacred mountain.',
    power:
      'Around 750 BCE the kings of Napata turned north. Kashta ruled from Napata and brought Upper Egypt under his control, as far as Elephantine and Thebes. At Thebes he placed his daughter Amenirdis as heir to the God\u0027s Wife of Amun, one of the most powerful priestly offices in Egypt.',
    more: [
      'His son Piye went further. Piye became king about 744 BCE. When Tefnakht of Sais began taking cities in the north, Piye sent his army down the river. Sources date this campaign to between about 739 and 728 BCE.',
      'Piye\u0027s Victory Stele, carved at Jebel Barkal, tells of river battles and sieges. It presents the war as a holy war for the god Amun. Piye accepted the surrender of the northern rulers, let many of them keep their local power, and returned to Napata.',
      'Shabaka, Shebitku, Taharqa and Tantamani followed him as the 25th Dynasty. They repaired temples and built in the Egyptian style.',
    ],
    events: [
      'The 25th Dynasty ruled Egypt for roughly 75 to 100 years, depending on the source.',
      'Kushite kings built the first pyramids in Nubia, starting at el-Kurru in the 700s BCE. Piye\u0027s pyramid there is the first with a known owner.',
      'Assyrian armies took Memphis in 671 BCE and Thebes in 663 BCE (dates differ by source). The Kushites withdrew south.',
    ],
    record: 'The Kushite kings wrote in Egyptian, so later readers often assumed Egypt, not Kush, had made their monuments.',
  },
  {
    id: 'meroe',
    years: 'About 590 BCE to 350 CE',
    title: 'Meroë: where queens ruled',
    nodes: ['meroe', 'napata'],
    imgs: ['meroe', 'trade'],
    place: 'The capital moved south to Meroë, between the Fifth and Sixth Cataracts, with grazing land, iron ore and routes to the Red Sea and the interior.',
    power: 'Queens reigned here in their own name. The title for these women was kandake, and it reached Greek and Roman writers as Candace. Tap the next slide to meet them.',
    events: [
      'About 590 BCE: the Egyptian king Psamtik II attacked Napata, and the capital moved to Meroë. Some scholars see a gradual shift.',
      'In the 3rd century BCE, Kush began writing its own language in Meroitic script, in two forms.',
      '25 to 22 BCE: Queen Amanirenas led Kush in a war against Roman Egypt. The treaty that followed kept Kush independent, and many historians call it a Kushite success.',
      'Meroë was a major iron-working center. New radiocarbon dates show iron production there for over 1,000 years.',
      'Kush built 200 or more pyramids, more than Egypt did.',
    ],
    record:
      'The main written account of the Roman war is Greek and Roman. Meroitic can be read aloud as sounds, but the language is only partly understood, so Kush\u0027s own voice is partly silent.',
  },
  {
    id: 'after',
    years: 'About 350 to 1500 CE',
    title: 'After Meroë: three Nubian kingdoms',
    nodes: ['faras', 'dongola', 'soba'],
    place: 'Nubia divided into Nobatia in the north, Makuria in the middle (capital Dongola) and Alodia in the south (capital Soba).',
    power: 'About 350 CE, pressure from Aksum to the east, from the Noba people and from others ended the kingdom of Kush. Historians do not agree on the exact cause.',
    events: [
      'In the 500s CE, the Nubian kingdoms became Christian and wrote in Old Nubian, a script built from Greek letters plus three Meroitic ones.',
      'In 652 CE, Makuria and Egypt\u0027s Muslim rulers signed the Baqt, a treaty that kept the peace for about six centuries. It included a yearly exchange of goods and enslaved people.',
      'By the 1500s, Makuria was gone. Lower Nubia came under the Ottomans, and the south under the Funj Sultanate.',
    ],
    record: 'Nubian Christian writing survives, but much of the medieval story is told by Arabic and Egyptian writers.',
  },
  {
    id: 'modern',
    years: '1800s to today',
    title: 'Rediscovery, loss and the dam',
    nodes: ['aswan', 'faras'],
    place: 'Lower Nubia, between Aswan and the Second Cataract, now lies under Lake Nasser.',
    power: 'Foreign diggers, collectors and governments shaped how Nubia was studied, and then who was moved when the Nile was dammed.',
    events: [
      '1834: an Italian treasure hunter, Giuseppe Ferlini, looted a royal pyramid at Meroë.',
      '1909 to 1911: Francis Griffith worked out the sound values of the Meroitic signs.',
      'The Aswan dams raised the water and moved Nubian villagers in 1902, 1912 and 1933, and again in the 1960s.',
      '1960 to 1980: a UNESCO campaign moved 22 ancient monuments out of the flood zone. Tens of thousands of Nubian people lost their villages too.',
    ],
    chapters: [
      {
        h: 'Taken',
        t: 'In 1834 Giuseppe Ferlini, an Italian treasure hunter, took apart the pyramid of Queen Amanishakheto at Meroë from the top down. He found her gold and silver jewelry and sold it in Europe. Today about a third is in Munich and the rest is in Berlin.',
      },
      {
        h: 'Read',
        t: 'Francis Llewellyn Griffith, an Oxford Egyptologist, studied Meroitic inscriptions found at Karanog and Shablul and worked out the sound values of the signs, published in 1911. He also led Oxford digs at Faras and Sanam from 1910. We can read the sounds of Meroitic. We still cannot read most of its meaning.',
      },
      {
        h: 'Flooded',
        t: 'The first Aswan dam opened in 1902 and was raised in 1912 and again in 1933. Each time the water rose, more of Lower Nubia went under, including the island of Philae. The High Dam, built in the 1960s, made Lake Nasser, about 500 km long, and drowned the rest of Lower Nubia.',
      },
      {
        h: 'Moved',
        t: 'A UNESCO campaign cut apart and rebuilt ancient temples on higher ground. Egypt gave four temples to the countries that helped: Debod to Spain, Taffa to the Netherlands, Dendur to the United States and Ellesiya to Italy. The Nubian people who lived there were moved too: about 50,000 in Egypt were resettled near Kom Ombo, and Sudanese Nubians were moved about 800 km away to Khashm el-Girba. Estimates of the total run from about 50,000 to over 100,000 people.',
      },
    ],
    record: 'Temples were rescued with a worldwide campaign. The living Nubian communities got far less. Nubia\u0027s heritage has often not been treated as Nubian.',
  },
]

export const GIFTS = [
  { t: 'Writing', d: 'Kush built its own script, Meroitic, with 23 signs in two forms. Three of its letters lived on in Old Nubian.' },
  { t: 'Pyramids', d: 'More pyramids stand in Sudan than in Egypt. They are smaller and steeper, and the burial chambers lie beneath them.' },
  {
    t: 'Iron',
    d: 'Meroë left enormous heaps of iron slag, and its smiths smelted iron very efficiently. When and how much is still being studied, and other parts of Africa had iron centers of their own.',
  },
  { t: 'Women in power', d: 'Kandake queens, like Amanirenas, ruled in their own right and led armies.' },
  { t: 'Statecraft', d: 'Kush governed Egypt as the 25th Dynasty, held off Rome in a war, and negotiated a lasting peace.' },
  { t: 'Archery', d: 'Egyptians called Nubia Ta-Seti, the Land of the Bow, because of its famous archers.' },
  { t: 'Living cultures', d: 'Nubian peoples and languages continue today in southern Egypt and northern Sudan.' },
]

export const ERASURES = [
  { t: 'Egyptian style, assumed Egyptian', d: 'Kushite kings used Egyptian language and art. Later scholars sometimes assumed the monuments were made by Egyptians.' },
  {
    t: 'A wrong label',
    d: 'In the early 1900s, the archaeologist George Reisner called Nubian finds Ethiopian, and believed only Egyptians could have made them. A Boston museum curator names this as an idea that shaped how Nubia was seen.',
  },
  { t: 'Records by outsiders', d: 'Egyptian, Assyrian, Greek and Roman writers tell most of the written story. Meroitic is only partly understood.' },
  { t: 'Looting', d: 'Treasure hunters like Ferlini took royal gold from tombs, and many objects ended up far from Nubia with no record of where they were found.' },
  {
    t: 'A story that was too tidy',
    d: 'Meroë was called the Birmingham of Africa in 1911, and an older idea held that iron-working spread from Meroë to all of Africa. Researchers have questioned that idea, and African iron-working has several centers.',
  },
  { t: 'Flooding the homeland', d: 'In the 1960s, Lower Nubia went under Lake Nasser. Monuments were saved. Villages, homes and daily life were largely lost.' },
]

export const LESSONS = [
  'Ask who wrote the record, and who is missing from it.',
  'Looking Egyptian does not mean made by Egypt. Ask who made it and where it was found.',
  'When a story is missing, someone may have left it out on purpose.',
  'Kush learned from Egypt and still built its own kingdom, with its own writing, queens and pyramids.',
  'Saving old temples is not enough. The people who lived beside them matter too.',
  'Keep the record open, and keep it in the hands of the people it belongs to.',
]

/* The kandakes slide. DRAFT copy for Hero's approval. */
export const KANDAKES = {
  years: 'About 170 BCE to 320 CE',
  title: 'The kandakes',
  nodes: ['meroe'],
  place: 'Kandake (Candace in Greek and Latin) could mean queen mother, queen regent or royal woman. From about 170 BCE it was also used for a queen who reigned herself.',
  power: 'By one count at least ten queens ruled Kush in their own right between about 260 BCE and 320 CE. Meroitic art shows them as large, strong figures, often alone.',
  queens: [
    {
      k: 'The title',
      h: 'What kandake meant',
      t: 'The word was a title, not a name. Greek and Roman writers heard it as Candace and sometimes took it for one woman\u0027s name. Kush\u0027s own records show many women who held it, as queen mothers, regents and ruling queens.',
    },
    {
      k: 'Shanakdakhete',
      h: 'The first ruling queen we can name',
      t: 'Shanakdakhete reigned about 170 BCE. She is the first known queen to rule Kush in her own right, and her reign set a pattern that later queens followed.',
    },
    {
      k: 'Amanirenas',
      h: 'The queen who faced Rome',
      t: 'In 25 BCE Amanirenas led Kush against Roman Egypt. Her army took Syene (Aswan), Elephantine and Philae and carried off bronze statues of the emperor Augustus. The Roman governor Petronius struck back and sacked Napata, but the Kushites kept fighting. The Greek writer Strabo called her a masculine woman, blind in one eye. Envoys met Augustus on the island of Samos, and a peace followed about 21 to 20 BCE with no tribute imposed. Most historians read this as a Kushite success. A bronze head of Augustus was later found buried under a temple stairway at Meroë, and it is now in the British Museum.',
    },
    {
      k: 'Amanishakheto',
      h: 'The queen under the tallest pyramid',
      t: 'Amanishakheto reigned around the turn of the era and was buried in pyramid N6 at Meroë, the tallest in the northern cemetery. Her stele in the temple of Amun at Naga shows her beside two gods. Her pyramid held a royal treasure: gold armlets, rings with the ram head of Amun, and a gold collar. In 1834 Giuseppe Ferlini tore the pyramid down to reach it, and the jewelry was carried to Europe. It is now in Munich and Berlin, not in Sudan.',
    },
    {
      k: 'Amanitore',
      h: 'The queen who built',
      t: 'Amanitore reigned in the first century CE. She built at Naga and Musawwarat, and her pyramid at Meroë is N1.',
    },
  ],
  record:
    'Meroitic can be read aloud, but most of its meaning is lost. What we know of the kandakes comes from their monuments, their tombs, a few inscriptions and the words of Greek and Roman writers.',
}

export const VERIFY = [
  'Egyptian texts calling Kush "wretched" (common translation, one phrase needs a cited example).',
  'Piye became king about 744 BCE (sources give 752 to 744). His Egypt campaign is dated between about 739 and 728 BCE, and the 25th Dynasty length (75 to 100 years) also differs by source: say so on the slide.',
  'Kashta: his daughter Amenirdis as heir to the God\u0027s Wife of Amun (some sources call her Piye\u0027s sister, so Kashta\u0027s daughter either way): confirm with one more source.',
  'Kandakes: "at least ten ruling queens, 260 BCE to 320 CE" and Shanakdakhete about 170 BCE come from one source each: confirm. The Strabo wording and the 21 to 20 BCE Samos treaty date also need a second source. Amanitore\u0027s pyramid (N1) and her building at Naga and Musawwarat: confirm.',
  'Nubian resettlement: 50,000 near Kom Ombo and the 800 km move to Khashm el-Girba are from the UNESCO and WHC pages; the overall total varies by source.',
  'Reisner "Ethiopian" wording: confirm against the Saudi Aramco World article PDF Hero supplied.',
  'Ferlini 1834 and pyramid N6: now confirmed by Berlin State Museums, Munich museum and a Heidelberg paper. One source says the jewelry came from the chamber below the pyramid, not inside it as Ferlini claimed.',
  'The claim that iron-working did not spread from Meroë: confirm with a current source.',
  '"Many historians call it a Kushite success" (Roman war): sources say so, but it should be cited.',
  'Tens of thousands of Nubians displaced in the 1960s: get an exact, cited figure.',
  'Ta-Seti "Land of the Bow": now confirmed by the University of Chicago Institute for the Study of Ancient Cultures and two encyclopedias. Done.',
]

/* Objects and tomb art. Cut-outs live in public/media/kush/art/. `views` are real photo views of one object (the showroom turntable);
 * `era` is the chapter it belongs to. Every label says what it is, where it was found and why it matters to the story (exhibit rule 7).
 * All label copy is DRAFT for Hero's approval. */
const A = '/media/kush/art/'
export const ART = [
  {
    id: 'beaker',
    t: 'Classic Kerma beaker',
    kind: 'Pottery',
    era: 'kerma',
    views: [A + 'kerma-beaker.webp'],
    when: 'About 1802 to 1640 BCE',
    where: 'Found at Abydos, Egypt. The Metropolitan Museum of Art, New York.',
    what: 'A thin-walled drinking cup, black at the rim and red below. Kerma potters polished it by hand and controlled the kiln to get the two colors.',
    why: 'It shows how skilled Kerma\u0027s makers were. It was found in Egypt, so Kerma pottery reached Egypt, long before Egypt conquered Kerma.',
    license: 'Public domain, Met Open Access',
    url: 'https://www.metmuseum.org/art/collection/search/545772',
  },
  {
    id: 'bowl',
    t: 'Kerma ware bowl',
    kind: 'Pottery',
    era: 'empire',
    views: [A + 'kerma-bowl-1.webp', A + 'kerma-bowl-2.webp', A + 'kerma-bowl-3.webp'],
    when: 'About 1580 to 1458 BCE',
    where: 'The Metropolitan Museum of Art, New York.',
    what: 'A bowl in the same black-topped red style as the beaker. Turn it to see the red base and the black interior.',
    why: 'It dates to the years when Egypt was taking over Kerma\u0027s land. Kerma\u0027s pottery tradition did not stop when its kings fell.',
    license: 'Public domain, Met Open Access',
    url: 'https://www.metmuseum.org/art/collection/search/546967',
  },
  {
    id: 'necklace',
    t: 'Kerma necklace',
    kind: 'Jewelry',
    era: 'kerma',
    views: [A + 'kerma-necklace.webp'],
    when: 'About 1700 to 1550 BCE',
    where: 'Museum of Fine Arts, Boston. Photo: Jona Lendering, Livius.org.',
    what: 'A string of blue-green beads with a pendant, made in the Kerma kingdom.',
    why: 'The MFA in Boston holds the largest Nubian collection outside Sudan. Much of Kerma\u0027s story now sits in museums far from where it was found.',
    license: 'CC0, Livius.org',
    url: 'https://www.livius.org/pictures/sudan/dukki-gel-kerma-pnubs/kerma-museum-pieces/kerma-necklace/',
  },
  {
    id: 'cup',
    t: 'Meroitic cup with geometric decoration',
    kind: 'Pottery',
    era: 'meroe',
    views: [A + 'faras-cup-1.webp', A + 'faras-cup-2.webp', A + 'faras-cup-3.webp', A + 'faras-cup-4.webp'],
    when: '1st to 3rd century CE',
    where: 'From Faras, Lower Nubia. The Metropolitan Museum of Art, New York.',
    what: 'A hand-painted cup with a band of red ovals between dark lines.',
    why: 'After Meroë and Rome settled their border, Lower Nubia grew prosperous. Cemeteries of this time hold pottery, glass, jewelry and metalwork like this.',
    license: 'Public domain, Met Open Access',
    url: 'https://www.metmuseum.org/art/collection/search/552298',
  },
  {
    id: 'jar',
    t: 'Meroitic jar',
    kind: 'Pottery',
    era: 'meroe',
    views: [A + 'meroitic-jar.webp'],
    when: 'Meroitic period',
    where: 'Royal Museums of Art and History, Brussels. Photo: Jona Lendering, Livius.org.',
    what: 'A large round jar painted in red and brown with a winged sun disc.',
    why: 'Meroë borrowed images from Egypt and painted them on its own pottery. This is Kush as a culture of its own, not a copy.',
    license: 'CC0, Livius.org',
    url: 'https://www.livius.org/pictures/sudan/meroe/meroe-museum-pieces/meroitic-jar',
  },
  {
    id: 'relief',
    t: 'Tomb relief of King Amanitenmemide',
    kind: 'Tomb art',
    era: 'meroe',
    views: [A + 'amanitenmemide-relief.webp'],
    when: 'About 1 to 50 CE',
    where: 'From Naqa. Neues Museum, Berlin. Photo: Jona Lendering, Livius.org.',
    what: 'A carved wall from a king\u0027s tomb chapel. The king sits on a lion throne in royal dress, and the goddess Isis spreads her winged arms behind him.',
    why: 'Meroë\u0027s kings were buried under pyramids with a chapel on one side. Reliefs like this show the dead king receiving offerings in the afterlife.',
    license: 'CC0, Livius.org',
    url: 'https://www.livius.org/pictures/sudan/naqa/naqa-relief-of-king-amanitenmemide/',
  },
]

/* British Museum objects (Hero's own photos, cut out). Labels draft, facts checked against the British Museum, the Met, the ISAC (Chicago) and the Boston MFA. */
const BM = '/media/kush/bm/'
export const STATUES = [
  {
    id: 'senwosret',
    t: 'Head of Senwosret III',
    kind: 'Statue',
    era: 'kerma',
    views: [BM + 'senwosret-head.webp'],
    when: 'About 1874 to 1855 BCE, Egypt\u0027s 12th Dynasty',
    where: 'From Abydos, Egypt. Granite. The British Museum, London.',
    what: 'The head of a king in the tall crown of Upper Egypt. Senwosret III fought at least four campaigns in Nubia and built a chain of mud-brick forts along the river.',
    why: 'His forts and boundary stelae at Semna, near the Second Cataract, claim the river for Egypt. They also show how strong Nubia already was. Scholars link the forts to the rise of Kerma.',
    license: 'Photo by Hero, taken at the British Museum',
    url: 'https://www.metmuseum.org/art/collection/search/591230',
  },
  {
    id: 'thutmose',
    t: 'Statue of Thutmose III',
    kind: 'Statue',
    era: 'empire',
    views: [BM + 'thutmose-iii.webp'],
    when: 'About 1479 to 1425 BCE, Egypt\u0027s 18th Dynasty',
    where: 'From Karnak, Egypt. Granite. The British Museum, London.',
    what: 'A standing king in the white crown. Later kings put their own names on it.',
    why: 'In his reign Egypt held Nubia as far as the Fourth Cataract. His victory stela at Jebel Barkal marks his southern boundary. That sacred mountain later becomes the heart of Kush.',
    license: 'Photo by Hero, taken at the British Museum',
    url: 'https://www.britishmuseum.org/collection/object/Y_EA61',
  },
  {
    id: 'lion',
    t: 'Lion of Amenhotep III, moved to Jebel Barkal',
    kind: 'Statue',
    era: 'napata',
    views: [BM + 'amenhotep-lion.webp'],
    when: 'About 1390 to 1352 BCE, then moved in the 3rd century BCE',
    where: 'One of a pair, the Prudhoe lions. From Soleb, Nubia, to Jebel Barkal. Red granite. The British Museum, London.',
    what: 'Amenhotep III had this lion made for his temple at Soleb in Nubia. Tutankhamun renewed it. Much later the Kushite king Amanislo moved the pair upriver to Jebel Barkal and carved his own names on the left paw.',
    why: 'A Kushite king chose to collect and reuse Egypt\u0027s old monuments. Egypt once ruled Nubia. Then Kush carried Egypt\u0027s past home. Lord Prudhoe took the lions to London in the 1830s.',
    license: 'Photo by Hero, taken at the British Museum',
    url: 'https://www.britishmuseum.org/collection/object/Y_EA1',
  },
]

/* Short summaries for the route slide: what happens, and what leads to the next chapter. DRAFT copy. */
export const ROUTE = {
  kerma:
    'About 2450 BCE a kingdom grows at Kerma, near the Third Cataract, upriver from Egypt. It has kings, a walled capital and huge mud-brick buildings. Egypt becomes its rival and, by about 1500 BCE, its conqueror. That conquest opens the next chapter.',
  empire:
    'From about 1550 BCE Egypt rules Nubia, with forts, temples and gold mines run by a viceroy. Nubians serve in Egypt\u0027s armies and Nubian and Egyptian customs blend. When Egypt weakens around 1070 BCE, Nubia is free to build its own state again.',
  napata:
    'About 780 BCE the kings of Napata, beside the sacred mountain Jebel Barkal, turn the tables. They march north and rule Egypt as the 25th Dynasty. Assyria drives them out around 663 BCE, and the kings retreat south to rebuild.',
  meroe: 'From about 590 BCE the capital moves south to Meroë. Kings and queens build pyramids, work iron, write in Meroitic script and face Rome in a war. The kingdom fades by about 350 CE.',
  after:
    'After Kush, three Nubian kingdoms rise, turn Christian and write in Old Nubian. One of them, Makuria, keeps a treaty with Egypt\u0027s Muslim rulers for about six centuries, then fades by the 1500s.',
  modern:
    'In the 1800s outsiders dig up and carry off Nubia\u0027s past. In the 1960s a new dam floods Lower Nubia. Many temples are cut apart and rebuilt on higher ground, and four are given to other countries. The villages are drowned, and tens of thousands of Nubians are resettled away from the river.',
}
/* The link back to the chapter before. DRAFT copy. */
export const BECAUSE = {
  kerma: 'The story starts upriver from Egypt.',
  empire: 'Kerma fell to Egypt about 1500 BCE. Now Egypt rules all of Nubia.',
  napata: 'Egypt lost its hold on the south about 1070 BCE. Three centuries later, Nubia\u0027s kings rise.',
  meroe: 'Assyria pushed the Kushite kings out of Egypt. They kept ruling in the south and moved the capital to Meroë.',
  after: 'Kush ended about 350 CE. Three kingdoms took its place.',
  modern: 'The Nubian kingdoms faded by the 1500s. Centuries later, outsiders arrive to dig, and then to dam the river.',
}
export const INTRO =
  'Nubia is the stretch of the Nile valley south of Egypt, from Aswan to Khartoum. Kush is the name Egyptians gave the kingdoms that rose there. For almost 4,000 years, Nubians built cities, mined gold, ruled Egypt, raised pyramids and wrote in their own script. Outsiders told most of the story. This exhibit follows six chapters down the river, and each one explains how it grew out of the last.'
