"""Builds the Roots and Resilience Module 3 draft, Plant Basics: Anatomy,
Growth and Energy, from Hero's outline. Writes
src/content/drafts/roots-and-resilience-m3.json. All copy is NEW and awaits
Hero's approval before it goes live."""
import json
import re

SLUG = "roots-and-resilience"
LAYERS = {"foundations": "Foundations", "explorer": "Deep Dive", "foundationsHint": "Clear language, lots of visuals", "explorerHint": "More detail, more chemistry"}


def write(order, title, cover, blocks, status):
    d = {"_status": status, "classSlug": SLUG, "moduleOrder": order, "title": title, "whiteboard": None, "coverArt": cover,
         "body": {"showLayerToggle": True, "layerLabels": LAYERS, "blocks": blocks}}
    s = json.dumps(d, ensure_ascii=False, indent=2)
    for bad in ["—", "–", "--"]:
        assert bad not in s, (order, bad)
    assert not re.search(r"\bstudent", s, re.I), "student"
    assert "food pyramid" not in s.lower() and "myplate" not in s.lower()
    open(f"src/content/drafts/{SLUG}-m{order}.json", "w").write(s)
    print(f"m{order}:", len(blocks), "blocks")




# ---------------------------------------------------------------- Module 3
B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **botanist**: someone who studies how plants are built, how they grow and how they make their own food.",
     "minutes": "About 55 minutes. Deep Dive adds 20 minutes. The Seed Sprouting lab runs 1 week in Kitchen and Garden mode.",
     "realWorld": "How does a seed the size of your fingernail turn sunlight and air into a whole plant?", "softSkills": ["Observation", "Cause and effect", "Systems thinking"], "career": "Plant breeder"})
add({"type": "image", "src": "/media/agriculture/m3/honey-bee-sunflower.webp", "alt": "A honey bee on the center of a large yellow sunflower.", "caption": "Plants and pollinators grow up together. A honey bee visits a sunflower, an annual you will meet again in this module.", "credit": {"text": "Photo by Annie Scott, public domain", "sourceUrl": "https://www.usgs.gov/media/images/honey-bee-sunflower", "sourceLabel": "USGS"}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **identify** the parts of a plant, **explain** photosynthesis, **explain** transpiration, **describe** germination, and **understand** plant life cycles."})
add({"type": "plantparts", "title": "Meet the plant", "intro": "Every plant you eat, grow or walk past is built from the same few parts. Tap each one.",
     "parts": [
         {"id": "roots", "name": "Roots", "job": "anchor and drink", "text": "Roots hold the plant in the ground, take in water and nutrients from the soil, and often partner with fungi, just like you saw in Module 2."},
         {"id": "stem", "name": "Stem", "job": "the highway", "text": "The stem holds the leaves up toward the light and carries water and nutrients from the roots to the rest of the plant. It also carries sugar from the leaves to where the plant needs it."},
         {"id": "leaves", "name": "Leaves", "job": "the food factory", "text": "Leaves catch sunlight and take in carbon dioxide from the air. They use both, plus water, to make the plant's food."},
         {"id": "flower", "name": "Flower", "job": "the seed maker", "text": "Flowers are the tools plants use to make seeds. Each flower has parts that make pollen and parts that can grow seeds, once pollen reaches them."},
         {"id": "fruit", "name": "Fruit", "job": "the seed keeper", "text": "A fruit grows from a flower after it is pollinated. It holds and protects the seeds. Tomatoes, peppers, beans in their pods and mangoes are all fruits."},
         {"id": "seed", "name": "Seed", "job": "a plant waiting to begin", "text": "A seed holds a tiny baby plant and a store of food, wrapped in a tough coat. It can wait, sometimes for a long time, until conditions are right to sprout."}]})
add({"type": "phase", "phase": "engage", "title": "Roots: the underground system", "minutes": "10 min"})
add({"type": "paragraph", "text": "Roots do four jobs. They **anchor** the plant so wind and rain do not pull it out. They **absorb water**. They **take up nutrients**, the minerals dissolved in soil water. And many plants **partner with fungi**: the plant feeds the fungus sugar, and the fungus helps it reach water and minerals.\n\nRoots are alive, and living things need to breathe. Roots take in oxygen from the tiny air spaces in the soil. That is why healthy soil, with its crumbly structure from Module 1, matters so much."})
add({"type": "waterroots", "title": "How much water do roots need?", "intro": "Water the plant. Drag the drop onto the soil, or tap the button, and watch what happens.",
     "stages": {"dry": "No water yet. The plant is wilting.",
                "growing": "The roots are drinking. The plant is starting to grow.",
                "healthy": "Strong, green and healthy. The roots have water and air.",
                "browning": "Too much water. The leaves are yellowing and browning, and the plant is struggling.",
                "dead": "The roots have drowned and the plant has died."},
     "why": "It seems strange, but you can water a plant to death. Soil that is soaked has no air spaces left, so the roots cannot get the oxygen they need. Roots that cannot breathe die and rot, and then they cannot take up water at all. Plants in waterlogged soil can even wilt, just like plants that are too dry. The fix is good soil structure that drains, and watering only as much as the plant needs."})
add({"type": "phase", "phase": "explain", "title": "Photosynthesis: the energy engine", "minutes": "10 min"})
add({"type": "paragraph", "text": "Animals have to find food. Plants make their own. The process is called **photosynthesis**, which means \"putting together with light.\"\n\nInside leaf cells are tiny parts called **chloroplasts**, full of a green pigment called **chlorophyll** that absorbs sunlight. The leaf takes in **carbon dioxide** from the air through tiny pores called **stomata**. The roots send up **water**. Using the energy of the light, the plant combines the water and carbon dioxide into **sugar**, which is its food, and releases **oxygen** into the air.\n\nThat oxygen is the same oxygen you breathe."})
add({"type": "image", "src": "/media/agriculture/m3/photosynthesis-diagram.svg", "alt": "A plant in soil. Sunlight and carbon dioxide arrows point at the leaf, water travels up from the roots, and oxygen and sugar come out.", "caption": "Photosynthesis in one picture: light, water and carbon dioxide go in. Sugar and oxygen come out.", "credit": {"text": "Original illustration made for SoveU"}})
add({"type": "photosynthesis", "title": "Make food from light", "intro": "Switch each ingredient on and off. What does the leaf need?", "equation": "Sunlight + Water + Carbon dioxide → Sugar + Oxygen",
     "missing": {"light": "No light, no food. Without sunlight, the leaf has no energy to power photosynthesis.", "water": "No water, no food. The leaf needs water from the roots as one of its ingredients.", "co2": "No carbon dioxide, no food. The leaf needs carbon dioxide from the air as an ingredient."},
     "done": "All three ingredients are in. The leaf makes sugar for the plant and gives off oxygen."})
add({"type": "quiz", "title": "Quick check", "promptId": "agri-m3-photo-check", "questions": [
    {"q": "Which part of a plant captures sunlight?", "options": ["Roots", "Leaves", "Stem"], "answer": 1, "explain": "Leaves are built to catch sunlight and take in carbon dioxide."}]})
add({"type": "deepdive", "title": "Deep Dive: the equation", "text": "Scientists write photosynthesis as a chemical equation: **6 CO₂ + 6 H₂O + light energy → C₆H₁₂O₆ + 6 O₂**. In words: six molecules of carbon dioxide and six of water, plus light, make one molecule of the sugar glucose and six molecules of oxygen.\n\nPlants also **respire**, just like you. They use oxygen to release energy from sugar so they can grow. Respiration goes on day and night. Photosynthesis only happens in light, and in the light a healthy plant makes more oxygen than it uses."})
add({"type": "phase", "phase": "explain", "title": "Transpiration: water on the move", "minutes": "5 min"})
add({"type": "paragraph", "text": "**Transpiration** is the release of water vapor from plant leaves. It has three steps: roots take up water from the soil, the water moves up through the plant, and the leaves release water vapor into the air through their stomata.\n\nThe amount of water is huge. Plants are responsible for about 10 percent of the water vapor in the air."})
add({"type": "image", "src": "/media/agriculture/m3/stomata-diagram.webp", "alt": "A diagram of a stoma: carbon dioxide arrows going in and water vapor arrow going out through the pore between two guard cells.", "caption": "A stoma is a tiny pore in a leaf. Two guard cells open and close it. Carbon dioxide goes in and water vapor goes out.", "credit": {"text": "Diagram by the U.S. Geological Survey, public domain", "sourceUrl": "https://www.usgs.gov/media/116643", "sourceLabel": "USGS"}})
add({"type": "transpiration", "title": "Turn up the heat", "intro": "Move the slider and watch how much water leaves the plant.",
     "notes": ["In cool air, water leaves the leaves slowly. The roots easily keep up.",
               "In warm air, water leaves faster. The plant keeps drinking to replace it.",
               "In hot weather, water leaves much faster. If the roots cannot keep up, the plant wilts."],
     "extra": "Heat is not the only thing. Bright sun, wind and dry air also speed it up. On a hot, dry day a plant may close its stomata to save water, but that also lets in less carbon dioxide, so photosynthesis slows down."})
add({"type": "phase", "phase": "explain", "title": "Germination: life begins", "minutes": "10 min"})
add({"type": "paragraph", "text": "A seed has three parts: the **seed coat**, which protects it, a **food store**, and the tiny **embryo**, the baby plant. **Germination** is when the seed wakes up and begins to grow.\n\nAll seeds need three things to germinate: **water**, **oxygen** and the **right temperature**. Water softens the seed coat and makes the seed swell. Oxygen lets the embryo release energy from its food store. Temperature has to be in the range that seed can handle. Some seeds also need light, or darkness.\n\nThe first part to come out is the **root**, then the shoot with the leaves."})
add({"type": "germination", "title": "Wake up a seed", "intro": "Change the conditions and see when the seed sprouts.",
     "needs": {"water": "A dry seed stays asleep. It needs water to swell and wake up.", "air": "A seed sealed off from air cannot get oxygen. A seed buried in soaked soil can run out of oxygen too.", "warmth": "Every seed has a temperature range it can sprout in. Too cold, and its chemistry runs too slowly to start."},
     "sprouted": "The seed has water, air and the right temperature. The root comes out first, then the shoot.", "notYet": "Not yet."})
add({"type": "handslab", "title": "Seed Sprouting Lab", "promptId": "agri-m3-seeds", "days": [2, 4, 7],
     "intro": "Watch germination happen. You will sprout a few beans and see the root come out first.",
     "safety": "Wash your hands after you handle seeds and soil. **Do not eat** the sprouted seeds from this lab. Warm, damp bags can grow mold and bacteria. If you see fuzzy mold, do not open the bag. Seal it and put it in the trash.",
     "kitchen": ["Fold a paper towel and dampen it so it is wet but not dripping.", "Place 3 to 5 dried beans from your kitchen on the towel. Not every dried bean will sprout, so use a few.", "Slide the towel and beans into a clear zip bag and seal it most of the way, leaving a small gap for air.", "Tape the bag to a window or set it somewhere warm, out of direct hot sun. Look at it each day without opening it."],
     "garden": ["Fill a small pot or cup with soil and a drainage hole in the bottom. Dampen the soil.", "Plant 3 to 5 bean seeds about 2 centimeters deep.", "Keep the soil damp, not soaked. Set the pot somewhere warm.", "Look each day. Gently check the soil surface for the first shoot."],
     "guessPrompt": "Predict: which part of the bean will come out of the seed first, and how long will it take?"})
add({"type": "phase", "phase": "explain", "title": "Life cycles", "minutes": "5 min"})
add({"type": "paragraph", "text": "A plant's **life cycle** is how long it takes to grow, flower and set seed. Plants fall into three groups.\n\nAn **annual** completes its whole life in one growing season, then dies. A **biennial** takes two growing seasons: it grows leaves and roots the first year, rests, then flowers and sets seed in the second. A **perennial** lives for more than two years and keeps coming back."})
add({"type": "lifecycles", "title": "Match the plant to its life cycle", "intro": "Pick a plant, then pick its life cycle.",
     "buckets": [{"id": "annual", "name": "Annual", "text": "One growing season"}, {"id": "biennial", "name": "Biennial", "text": "Two growing seasons"}, {"id": "perennial", "name": "Perennial", "text": "Lives for years"}],
     "plants": [
         {"id": "maize", "name": "Maize (corn)", "bucket": "annual", "note": "grows, flowers, makes grain and dies in a single season."},
         {"id": "cowpea", "name": "Cowpea (black-eyed pea)", "bucket": "annual", "note": "completes its cycle in one season."},
         {"id": "sunflower", "name": "Sunflower", "bucket": "annual", "note": "sprouts, flowers and sets seed in one season."},
         {"id": "carrot", "name": "Carrot", "bucket": "biennial", "note": "stores energy in its root the first year and flowers the second."},
         {"id": "beet", "name": "Beet", "bucket": "biennial", "note": "stores energy in its root the first year and flowers the second."},
         {"id": "parsley", "name": "Parsley", "bucket": "biennial", "note": "makes leaves the first year and flowers the second."},
         {"id": "mango", "name": "Mango tree", "bucket": "perennial", "note": "a tree that lives and fruits for many years."},
         {"id": "banana", "name": "Banana plant", "bucket": "perennial", "note": "keeps regrowing from the same underground base."},
         {"id": "mint", "name": "Mint", "bucket": "perennial", "note": "comes back year after year."}],
     "done": "All sorted. One catch: the label can depend on where a plant grows. A carrot is a biennial, but we harvest it after the first year, so farmers treat it like an annual. A plant that cannot survive a cold winter may be grown as an annual even if it could live for years in a warmer place."})
add({"type": "phase", "phase": "explain", "title": "Pollination", "minutes": "5 min"})
add({"type": "paragraph", "text": "Flowers make seeds, but not on their own. **Pollination** is the transfer of **pollen** from the male part of a flower to the female part. Bees, butterflies, birds, bats and other animals do this as they visit flowers. Wind and water carry pollen for some plants.\n\nWhen pollination works, the flower can make seeds, and the fruit around the seeds can grow."})
add({"type": "image", "src": "/media/agriculture/m3/bumble-bee-pollen.webp", "alt": "A bumble bee covered in yellow pollen in the center of a sunflower.", "caption": "This bumble bee is dusted with pollen. Some of it will rub off on the next flower it visits.", "credit": {"text": "Photo by Courtney Celley, U.S. Fish and Wildlife Service, public domain", "sourceUrl": "https://www.usgs.gov/media/images/bumblebee-a-sunflower", "sourceLabel": "USGS"}})
add({"type": "pollination", "title": "Follow the bee", "intro": "Send the bee from one flower to the next.",
     "steps": ["Two flowers, one with pollen on it. A bee is on its way.", "The bee lands on the first flower to drink nectar. Pollen sticks to its body.", "The bee flies to the second flower. Pollen rubs off on the female part of the new flower.", "The flower has been pollinated. It can now make seeds and grow a fruit."],
     "wind": "Not every plant uses animals. Maize is pollinated by wind. Its flowers are small and make a lot of light, dusty pollen."})
add({"type": "choicepoll", "title": "Poll", "prompt": "Why is pollination important?", "promptId": "agri-m3-pollination", "options": ["It lets flowers make seeds and fruit", "It makes flowers prettier", "It helps roots grow", "Not sure"], "responses": {
    "It lets flowers make seeds and fruit": "Right. Nearly all seed plants need pollination, and almost 80 percent of the world's crop plants depend on animals to carry their pollen.",
    "It makes flowers prettier": "Flower color and scent do help attract pollinators, but pollination itself is about making seeds and fruit.",
    "It helps roots grow": "Roots grow from the seed. Pollination is what helps the flower make the seed in the first place.",
    "Not sure": "That is a fair place to start. Think about where seeds come from, and what had to happen to the flower first."},
    "writePrompt": "Why did you choose that answer?", "placeholder": "I chose... because..."})
add({"type": "phase", "phase": "lens", "title": "Knowledge that grows with the seed", "minutes": "5 min"})
add({"type": "paragraph", "text": "Long before scientists named photosynthesis or germination, farming communities knew how plants live, grow and reproduce. They saved the best seeds, planted by the seasons, and passed what they learned from one generation to the next.\n\nThat knowledge is still doing the work today. In a study of six countries and 40 crops, farmers got about 90 percent of their seed from informal systems: seed saved from their own harvests, shared with neighbors, or bought at local markets. Some groups prefer the name **farmer-managed seed systems**, because there is nothing informal about the knowledge involved.\n\nIn North America, Native peoples including the Haudenosaunee grew corn, beans and squash together, known as the **Three Sisters**. The corn gives the beans a stalk to climb, the beans, with their root-nodule bacteria from Module 2, add nitrogen to the soil, and the squash leaves cover the ground."})
add({"type": "reflection", "promptId": "agri-m3-knowledge", "variant": "optional", "prompt": "What knowledge do communities pass down about plants?", "placeholder": "In my community, people pass down knowledge about plants like..."})
add({"type": "phase", "phase": "explore", "title": "Lab: grow a plant", "minutes": "10 min"})
add({"type": "growthsim", "title": "Plant growth simulator", "promptId": "agri-m3-growth", "intro": "Adjust the light, water and temperature. Find the settings that make your plant healthy, then find what stresses it.",
     "verdicts": ["Your plant is growing slowly and looks pale or small.", "Your plant has what it needs and is growing well.", "Your plant is under stress. The leaves droop and turn yellow or brown."],
     "reasons": {"water": "Too little water: the roots cannot take in enough.", "wet": "Too much water: the soil has no air for the roots.", "heatdry": "Hot and dry: the leaves lose water faster than the roots can replace it.", "hot": "Hot weather makes leaves lose water quickly.", "cool": "Cool weather slows growth.", "dim": "Low light: less photosynthesis, so less food to grow with.", "sundry": "Strong light with little water: the plant loses water fast and cannot keep up."}})
add({"type": "phase", "phase": "ledger", "title": "Systems Ledger: Module 3"})
add({"type": "systemsledger", "promptId": "agri-m3-ledger", "moduleOrder": 3, "title": "Your Systems Ledger",
     "intro": "Update your system. Your plot now shows how your plants are doing.",
     "plotNote": "Your plot updates as you choose.",
     "levels": [{"key": "water", "label": "Water movement", "options": ["slow", "medium", "fast"]},
                {"key": "growth", "label": "Plant growth", "options": ["weak", "healthy", "stressed"]},
                {"key": "energy", "label": "Energy capture", "options": ["low", "medium", "high"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because plants receive ____, it affects ____, which leads to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "____ → ____ → ____ → ____. Think about how leaves, sunlight and growth feed each other."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best place to support plant growth is ____ because ____."}]})
add({"type": "phase", "phase": "empower", "title": "Careers and community"})
add({"type": "career", "role": "Plant breeder", "text": "**Dorcas Olubunmi Ibitoye** is a plant breeder in Nigeria. When she was profiled as an African Women in Agricultural Research and Development (AWARD) Fellow, she was a principal research officer at the National Horticultural Research Institute and was studying cowpea, a key and affordable source of protein across sub-Saharan Africa. Cowpea needs water while it flowers and fills its pods, so drought is a serious risk. She works on finding drought-tolerant cowpea and crossing those traits into traditional varieties, keeping qualities farmers care about, like easy peeling and short cooking time. She believes breeding should be farmer-driven, so she talks with women and men who grow cowpea about what they need. Plant breeders choose and cross plants to pass useful traits to the next generation. Most start with a college degree in plant science, botany or agriculture."})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Knowledge check", "promptId": "agri-m3-quick-check", "questions": [
    {"q": "Which part of the plant makes food?", "options": ["Roots", "Leaves", "Seeds"], "answer": 1, "explain": "Leaves make food by photosynthesis, using sunlight, water and carbon dioxide."},
    {"q": "What does transpiration do?", "options": ["It moves water up through the plant and out of the leaves as vapor", "It makes sugar", "It plants the seed"], "answer": 0, "explain": "Roots take up water, it moves through the plant, and leaves release water vapor into the air."},
    {"q": "What does a seed need to sprout?", "options": ["Water, oxygen and the right temperature", "Only sunlight", "Only fertilizer"], "answer": 0, "explain": "All seeds need water, oxygen and the right temperature to germinate."},
    {"q": "A carrot grows leaves and a root in the first year and flowers in the second. What kind of plant is it?", "options": ["Annual", "Biennial", "Perennial"], "answer": 1, "explain": "Biennials take two growing seasons to finish their life cycle."}]})
add({"type": "reflection", "variant": "exit_ticket", "promptId": "agri-m3-exit", "prompt": "How do plants turn sunlight into life?", "placeholder": "Plants turn sunlight into life by..."})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Plants make their own food from sunlight, water and air. Roots drink, stems carry, leaves feed, flowers make seeds, and every part depends on the others."})
add({"type": "sources", "items": [
    {"label": "National Geographic Education, Photosynthesis", "url": "https://education.nationalgeographic.org/resource/photosynthesis/"},
    {"label": "University of Minnesota, Photosynthesis", "url": "https://open.lib.umn.edu/classroompartners/chapter/photosynthesis/"},
    {"label": "USGS Water Science School, Evapotranspiration and the water cycle", "url": "https://www.usgs.gov/water-science-school/science/evapotranspiration-and-water-cycle"},
    {"label": "University of Missouri Extension, Too much moisture can hinder root development", "url": "https://extension.missouri.edu/news/too-much-moisture-can-hinder-root-development"},
    {"label": "Royal Horticultural Society, Waterlogging and flooding", "url": "https://www.rhs.org.uk/advice/profile?PID=235"},
    {"label": "University of Missouri Extension, Germination 101", "url": "https://extension.missouri.edu/news/germination-101"},
    {"label": "University of Illinois Extension, The Great Plant Escape: Germination", "url": "https://web.extension.illinois.edu/gpe/case3/c3facts3.html"},
    {"label": "Australian Academy of Science, Seed germination", "url": "https://www.science.org.au/curious/node/406"},
    {"label": "Oregon State University Extension, Plant life cycles", "url": "https://extension.oregonstate.edu/gardening/techniques/plant-life-cycles"},
    {"label": "University of Agder Natural History Museum, Carrot: annual or biennial?", "url": "https://www.uia.no/naturmuseum/english/exhibitions/Beredskapshage/Carrot.html"},
    {"label": "USDA Forest Service, What is pollination?", "url": "https://www.fs.usda.gov/wildflowers/pollinators/What_is_Pollination/"},
    {"label": "USDA Forest Service, Wind and water pollination", "url": "https://fs.usda.gov/wildflowers/pollinators/wind.shtml"},
    {"label": "USDA Forest Service, Plant strategies and pollinators", "url": "https://www.fs.usda.gov/wildflowers/pollinators/Plant_Strategies/index.shtml"},
    {"label": "FAO, Seed systems smallholder farmers use (2016)", "url": "https://glis.fao.org/glis/csures/1379?page=330"},
    {"label": "GRAIN, Farmer-managed seed systems", "url": "https://grain.org/e/6035"},
    {"label": "USDA National Agricultural Library, Three Sisters", "url": "https://www.nal.usda.gov/main/three-sisters"},
    {"label": "National Park Service, The Three Sisters", "url": "https://www.nps.gov/tont/learn/nature/the-three-sisters.htm"},
    {"label": "AWARD Fellowships, Dorcas Olubunmi Ibitoye profile", "url": "https://awardfellowships.org/wp-content/uploads/2020/06/Ibitoye-Dorcas-Olubunmi-AWARD-Profile.pdf"}]})
add({"type": "nextmodule", "text": "Now that we know how plants grow, we can explore what nutrients they need from the soil.", "button": "Enter Module 4"})
write(3, "Plant Basics: Anatomy, Growth and Energy", "/media/agriculture/m1/soil-profile.webp", B, "DRAFT 2026-12-12 (awaiting Hero approval)")
