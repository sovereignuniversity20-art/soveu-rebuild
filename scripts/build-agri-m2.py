"""Builds the Roots and Resilience Module 2 draft, Life Beneath Our Feet
(Soil Organisms and Interdependence), from Hero's outline plus PHI Global
unit 1.2 (Soil Life). Writes src/content/drafts/roots-and-resilience-m2.json.
All copy is NEW and awaits Hero's approval before it goes live."""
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



# ---------------------------------------------------------------- Module 2
B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **soil ecologist**: someone who studies who lives in the soil and how they depend on each other.",
     "minutes": "About 50 minutes. Deep Dive adds 20 minutes. The Decomposition Bags lab runs 2 weeks in Kitchen and Garden mode.",
     "realWorld": "How can a handful of soil hold more living things than there are people on Earth?", "softSkills": ["Observation", "Systems thinking", "Cause and effect"], "career": "Soil microbiologist"})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **identify** the main organisms that live in soil, **explain** how decomposition works, **explain** how nutrients cycle from dead things back to living plants, and **track** how your system changes when one part changes."})
add({"type": "habitat", "title": "Life beneath our feet", "intro": "This is a slice of living soil. Tap each organism to meet it.",
     "organisms": [
         {"id": "bacteria", "name": "Bacteria", "role": "the cleaning crew", "text": "Bacteria are tiny living things made of a single cell. Soil bacteria break down dead plants and animals and release nutrients plants can use. Some live right on plant roots."},
         {"id": "fungi", "name": "Fungi", "role": "the chefs and the trade partners", "text": "Fungi grow as thin threads. Some break down tough plant material, like wood and stems. Others join with plant roots and carry water and minerals to them."},
         {"id": "worms", "name": "Earthworms", "role": "the tunnel builders", "text": "Earthworms eat dead leaves and soil and leave behind nutrient-rich droppings called castings. Their tunnels let air and water move down into the ground."},
         {"id": "insects", "name": "Insects and other tiny animals", "role": "the shredders", "text": "Beetles, ants, termites, mites and many more tiny animals chew dead plants into smaller pieces. Smaller pieces are easier for bacteria and fungi to finish breaking down."},
         {"id": "roots", "name": "Plant roots", "role": "the food providers", "text": "Roots do more than drink. They leak sugars into the soil, and that feeds the microbes around them. The microbes then cycle nutrients back to the plant."}],
     "message": "Soil is a living neighborhood."})
add({"type": "phase", "phase": "engage", "title": "Who lives here?", "minutes": "10 min"})
add({"type": "paragraph", "text": "Take one teaspoon of healthy soil. In it live **billions of bacteria**, millions of fungi, hundreds of thousands of tiny single-celled animals called protozoa, and thousands of other tiny creatures. That is more living things than there are people on the planet.\n\nA **habitat** is the place where an organism finds what it needs to live: food, water, shelter and a climate it can survive in. For a bacterium or a fungus, a pinch of soil is a whole habitat."})
add({"type": "image", "src": "/media/agriculture/m2/earthworm-types.webp",
     "alt": "A soil cross-section drawing on the left shows three kinds of earthworm burrows: shallow ones near the surface labeled epigeic, branching ones in the topsoil labeled endogeic, and one long straight tunnel labeled anecic. On the right are photos of three real worms, a reddish one, a pale one and a long dark-tailed one.",
     "caption": "Earthworms live at different depths. Epigeic worms live in leaf litter at the surface. Endogeic worms tunnel through the topsoil. Anecic worms dig deep, mostly vertical burrows and pull leaves down into them. The numbers on the left are depth in centimeters.",
     "credit": {"text": "Ecophysiological categories of earthworms. Alain Peeters, CC0 1.0 public domain dedication, via Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Ecophysiological_categories_of_earthworms.png", "sourceLabel": "Wikimedia Commons"}})
add({"type": "paragraph", "text": "Most soil life is too small to see. We call these tiny living things **microbes**, or **microorganisms**. You need a microscope to see one by itself. You can see what they do: dead leaves turn into dark, crumbly soil, and plants grow in it."})
add({"type": "phase", "phase": "explain", "title": "What soil organisms do", "minutes": "15 min"})
add({"type": "flipcards", "title": "Four jobs of soil life", "prompt": "Tap each card.", "cards": [
    {"front": "Decomposition", "back": "Breaking down dead plants and animals into smaller and smaller pieces. Bacteria usually work on the easy-to-break-down parts. Fungi tackle the tougher parts."},
    {"front": "Nutrient cycling", "back": "Nutrients locked inside dead things are released into the soil, taken up by plants, and eventually return to the soil again. Nothing is wasted."},
    {"front": "Soil structure", "back": "Fungus threads, root hairs and sticky substances from microbes glue tiny soil grains into crumbs. Crumbly soil holds air, water and roots."},
    {"front": "Water channels", "back": "Worm tunnels and root paths create channels. Rain soaks into the ground instead of running off, and the soil holds it for plants."}]})
add({"type": "vocab", "terms": [
    {"term": "Decomposer", "meaning": "An organism, like a bacterium, fungus or earthworm, that breaks down dead plants and animals."},
    {"term": "Nutrient", "meaning": "A substance an organism needs to grow. Plants take nutrients such as nitrogen and phosphorus from the soil."},
    {"term": "Nutrient cycling", "meaning": "The movement of nutrients from living things, to dead matter, to soil, and back into living things."},
    {"term": "Castings", "meaning": "Earthworm droppings. They are full of nutrients plants can use."},
    {"term": "Food web", "meaning": "All the feeding relationships in a place, who eats or feeds whom, drawn as a web instead of a single line."},
    {"term": "Symbiosis", "meaning": "Two different kinds of living things living closely together."},
    {"term": "Mutualism", "meaning": "A kind of symbiosis where both partners benefit."},
    {"term": "Mycorrhiza", "meaning": "A partnership between a fungus and a plant root. The name means \"fungus root.\""},
    {"term": "Nitrogen-fixing bacteria", "meaning": "Bacteria that turn nitrogen gas from the air into a form plants can use."},
    {"term": "Interdependence", "meaning": "Depending on each other. Each part of a system needs other parts."}]})
add({"type": "image", "src": "/media/agriculture/m2/soil-food-web.webp",
     "alt": "A colorful diagram called The Soil Food Web. Arrows run from plants and organic matter to bacteria, fungi, protozoa and nematodes, then on to insect-like arthropods, birds and small mammals, with five labeled feeding levels along the bottom.",
     "caption": "The soil food web. Energy and nutrients start with plants and dead organic matter, move through bacteria, fungi, protozoa, nematodes and arthropods, and reach birds and mammals.",
     "credit": {"text": "Soil food web. U.S. Department of Agriculture, Natural Resources Conservation Service. Public domain, via Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Soil_food_webUSDA.jpg", "sourceLabel": "Wikimedia Commons"}})
add({"type": "deepdive", "title": "Deep Dive: who eats the microbes?", "text": "Bacteria and fungi are food for other soil animals. **Protozoa** are single-celled animals that graze on bacteria. **Nematodes** are tiny roundworms, not baby earthworms, and many of them eat bacteria or fungi. When these grazers eat microbes, they release extra nutrients in a form plants can take up, and they help keep microbe numbers in balance.\n\nThis is why soil scientists draw a food **web** and not a food chain. Almost everything is eaten by something, and almost everything leaves something behind for something else."})
add({"type": "phase", "phase": "explain", "title": "Partners underground", "minutes": "10 min"})
add({"type": "paragraph", "text": "Some soil organisms do not just eat dead things. They partner with living plants.\n\nA plant makes sugar from sunlight. A fungus is good at reaching water and minerals through the soil. So they trade. Fungi called **mycorrhizae** wrap around or grow into plant roots. The plant gives sugars, and the fungus gives back water and minerals, especially **phosphorus**. About two thirds of land plant species have this kind of partnership.\n\nPlants in the pea and bean family have another partner. **Rhizobia** are bacteria that live in little bumps on their roots, called **nodules**. The plant gives them shelter and food, and they turn nitrogen gas from the air into a form the plant can use."})
add({"type": "image", "src": "/media/agriculture/m2/mycorrhiza-root-tips.webp",
     "alt": "A close-up photo of short, thick, pinkish-orange root tips branching from a darker root, covered in a fine white fuzz of fungus threads.",
     "caption": "Tree root tips wrapped in a fungus partner. The fuzzy white coat is made of fungus threads, which reach out into the soil for water and minerals.",
     "credit": {"text": "Mycorrhizal root tips (Amanita type). Nilsson et al. 2005, BMC Bioinformatics 6:178. CC BY 2.5, via Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Mycorrhizal_root_tips_(amanita).jpg", "sourceLabel": "Wikimedia Commons"}})
add({"type": "image", "src": "/media/agriculture/m2/root-nodules.webp",
     "alt": "A close-up photo of a thin pale root with two plump, oval, pinkish nodules growing from it, on a white background.",
     "caption": "Root nodules on a legume. Each nodule is only about 2 millimeters long and is packed with nitrogen-fixing bacteria. The pink color comes from a substance in the nodule that is similar to the hemoglobin in animal blood.",
     "credit": {"text": "Root nodules (image D152-1). Markus Dubach, U.S. Department of Agriculture, Agricultural Research Service.", "sourceUrl": "https://www.ars.usda.gov/oc/images/photos/aug05/d152-1/", "sourceLabel": "USDA ARS"}})
add({"type": "symbiosis", "title": "The underground trade", "intro": "Watch what moves between a plant and its fungus.", "give": "Sugars from the plant", "get": "Phosphorus and water from the fungus",
     "trade": "Each partner gets something it cannot easily get alone. How much sugar a plant gives varies. Scientists estimate roughly 4 to 20 percent of what a plant makes, and plants may give more to fungi that give more back.",
     "aloneNote": "Alone, the plant has to reach water and phosphorus with its own roots. In poor or dry soil, that is much harder."})
add({"type": "choicepoll", "title": "Poll", "prompt": "Why do plants and microbes help each other?", "promptId": "agri-m2-partners", "options": ["Survival", "Convenience", "Competition", "Not sure"], "responses": {
    "Survival": "Scientists would agree. Both partners get something they need to live and grow, and each gets it more easily together.",
    "Convenience": "There is something to that. It is easier for both. But for many partners it goes deeper than easy: without the trade, both do worse.",
    "Competition": "Competition happens in soil too. In mutualism, though, both partners gain, so scientists call it cooperation, not competition.",
    "Not sure": "That is a fair place to start. Watch the trade again. Ask what each partner would lose if the other disappeared."},
    "writePrompt": "Why did you choose that answer?", "placeholder": "I chose... because..."})
add({"type": "phase", "phase": "lens", "title": "Nothing grows alone", "minutes": "5 min"})
add({"type": "paragraph", "text": "African farming traditions have long been built on knowing that **nothing grows alone**: the plant, the soil life, the water and the people all depend on each other.\n\nIn the Sahel, in West Africa, farmers in Burkina Faso and Niger revived an old practice called **zaï**. Before the rains they dig pits about 20 to 30 centimeters wide and 10 to 20 centimeters deep, fill the bottom with compost or manure, and plant millet or sorghum in them. The organic matter attracts **termites**. Their tunnels open up the hard, dry ground so water soaks in and nutrients are released. Research in Burkina Faso found that termite holes made water soak in two to four times faster. Farmers in West Africa have also long looked for land with termite mounds because of the fertility they bring.\n\nSame lesson: look after the small life in the soil, and the soil looks after the plants."})
add({"type": "image", "src": "/media/agriculture/m2/zai-pits.webp",
     "alt": "Five photos in a collage. The top row shows a pit dug into pale dry soil, the pit filled with dry plant material, and a pit being watered beside a young plant. The bottom row shows rows of young corn growing from the pits, and taller corn plants with ears.",
     "caption": "Making a zaï pit: dig, fill with organic matter, plant, and water. The crops grow right out of the pits.",
     "credit": {"text": "Zaï farming technique. KAIRSESV, CC BY-SA 4.0, via Wikimedia Commons. Cropped version.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Za%C3%AF_farming_technique_(cropped).png", "sourceLabel": "Wikimedia Commons"}})
add({"type": "reflection", "promptId": "agri-m2-interdependence", "variant": "optional", "prompt": "What does interdependence mean in your community?", "placeholder": "In my community, people depend on each other by..."})
add({"type": "phase", "phase": "explore", "title": "Lab: the soil food web", "minutes": "15 min"})
add({"type": "foodweb", "title": "Build the soil food web", "promptId": "agri-m2-foodweb",
     "intro": "A food web shows where nutrients and energy go. Connect the five parts. There are nine real flows to find.",
     "flows": [
         {"from": "plants", "to": "leaves", "why": "Leaves and roots die and fall to the ground."},
         {"from": "leaves", "to": "bacteria", "why": "Bacteria feed on the easy-to-break-down parts."},
         {"from": "leaves", "to": "fungi", "why": "Fungi break down the tougher parts, like stems and wood."},
         {"from": "leaves", "to": "worms", "why": "Earthworms eat dead leaves and plant bits."},
         {"from": "bacteria", "to": "plants", "why": "Bacteria release nutrients that plants take up."},
         {"from": "fungi", "to": "plants", "why": "Fungi release nutrients, and partner fungi carry water and phosphorus to roots."},
         {"from": "worms", "to": "plants", "why": "Worm castings are nutrient-rich food for plants."},
         {"from": "plants", "to": "fungi", "why": "Plants send sugars to partner fungi."},
         {"from": "plants", "to": "bacteria", "why": "Roots leak sugars that feed the bacteria around them."}],
     "hints": {"plants>leaves": "What happens to leaves in the fall?", "leaves>bacteria": "Who feeds on dead leaves? Think of the tiniest ones.", "leaves>fungi": "Who else feeds on dead leaves, and works on the tough parts?",
               "leaves>worms": "Which soil animal eats leaf litter and leaves castings?", "bacteria>plants": "Where do the nutrients end up?", "fungi>plants": "Where do the nutrients end up?", "worms>plants": "What do castings do for plants?",
               "plants>fungi": "Remember the underground trade. What does the plant give?", "plants>bacteria": "Roots leak sugars into the soil. Who feeds on them?"},
     "complete": "You found the whole loop. Dead things feed the decomposers, the decomposers feed the plants, and the plants make more dead things. That loop is nutrient cycling."})
add({"type": "nutrientsim", "title": "What speeds up nutrient cycling?", "promptId": "agri-m2-nutrients",
     "intro": "Change the soil and watch how fast nutrients move from dead leaves to a plant root.",
     "effects": {"compost": "Compost is food for decomposers, so more of them can live and work.", "worms": "Without worms, leaves stay in whole pieces longer, and fewer tunnels open for air and water.", "water": "Moist soil lets microbes move and feed. Soil that is too dry slows them down."},
     "note": "This is a simple model. Real soil also depends on temperature, air, and what the organic matter is made of."})
add({"type": "decompbags", "title": "Decomposition Observation Bags", "promptId": "agri-m2-bags", "days": [3, 7, 14],
     "intro": "See decomposition happen. You will seal soil and plant waste in a bag and watch what changes over two weeks.",
     "safety": "Keep the bag **sealed** the whole time. Do not open it, sniff it or squeeze it, especially if mold grows. Use only leaves and fruit or vegetable peels. **No meat, fish, dairy or cooked food.** Wash your hands after you handle the soil. When the lab is over, put the sealed bag in the trash or compost without opening it.",
     "kitchen": ["Put a handful of soil in a clear zip bag. Use potting soil or soil from a clean plant pot.", "Add a few pieces of leaf and a piece of fruit or vegetable peel, like apple or banana.", "Add a spoonful of water so the soil is damp, not soaked. Squeeze out the air and seal the bag.", "Tape the bag to a sunny window or set it on a shelf. Do not open it."],
     "garden": ["Dig a small scoop of soil outdoors, from the top few centimeters, and put it in a clear zip bag.", "Add a few dead leaves and a piece of fruit or vegetable peel.", "Add a spoonful of water so the soil is damp, not soaked. Squeeze out the air and seal the bag.", "Tape the bag to a window or set it in a shaded spot. Do not open it."],
     "guessPrompt": "Predict: what will the leaf and the peel look like after 14 days?"})
add({"type": "phase", "phase": "ledger", "title": "Systems Ledger: Module 2"})
add({"type": "systemsledger", "promptId": "agri-m2-ledger", "moduleOrder": 2, "title": "Your Systems Ledger",
     "intro": "Update your system. Your plot now shows plants, and how many grow depends on your nutrients.",
     "plotNote": "Your plot updates as you choose.",
     "levels": [{"key": "organic", "label": "Soil organic matter", "options": ["low", "medium", "high"]},
                {"key": "life", "label": "Soil organisms", "options": ["low", "medium", "high"]},
                {"key": "nutrients", "label": "Nutrient availability", "options": ["low", "medium", "high"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because soil organisms ____, it affects ____, which leads to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "____ → ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best place to make a change is ____ because ____."}]})
add({"type": "phase", "phase": "empower", "title": "Careers and community"})
add({"type": "career", "role": "Soil microbiologist", "text": "**Professor Oluyemisi Bolajoko Fawole** is a professor of soil microbiology at the University of Ilorin in Nigeria, where she also serves as Dean of the Faculty of Agriculture. Her research focuses on using microbes to help farmers: biofertilizers and biopesticides made from fungi that live in soil, and fungal products made from microbes native to local soils that improve soil nutrients and help turn farm waste into compost. Her 2023 inaugural lecture was called \"Intimate Strangers in Soil and Agricultural Sustainability,\" a nod to the unseen microbes that so much of farming depends on. Soil microbiologists work in labs, greenhouses and fields, and most start with a college degree in microbiology, biology or agriculture."})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Quick check", "promptId": "agri-m2-quick-check", "questions": [
    {"q": "What breaks down dead plants?", "options": ["Sunlight", "Bacteria and fungi", "Rocks"], "answer": 1, "explain": "Bacteria and fungi, along with earthworms and other tiny animals, break down dead plants and release nutrients."},
    {"q": "Why are earthworms helpful?", "options": ["They make soil dry", "Their tunnels let air and water in, and their castings feed plants", "They eat plant roots"], "answer": 1, "explain": "Tunnels let air and water move down, and castings are nutrient-rich food for plants."},
    {"q": "What is nutrient cycling?", "options": ["Nutrients moving from dead things to soil to plants and back again", "Plants making sugar", "Soil getting washed away"], "answer": 0, "explain": "Nutrients move from dead things, to soil, to living plants, and eventually back again."},
    {"q": "In the plant and fungus partnership, what does the plant give?", "options": ["Water and phosphorus", "Sugars", "Nothing"], "answer": 1, "explain": "The plant gives sugars. The fungus gives back water and minerals such as phosphorus."}]})
add({"type": "reflection", "variant": "exit_ticket", "promptId": "agri-m2-exit", "prompt": "What happens when one part of a system disappears?", "placeholder": "When one part disappears..."})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Soil is a living neighborhood. Decomposers turn dead things into nutrients, partners trade with plant roots, and nothing in the web works alone."})
add({"type": "sources", "items": [
    {"label": "Natural History Museum, Life in soil", "url": "https://nhm.ac.uk/discover/life-in-soil.html"},
    {"label": "UC Davis, Uncovering the hidden life of soil", "url": "https://www.ucdavis.edu/news/uncovering-hidden-life-soil"},
    {"label": "USDA NRCS, Earthworms (Soil Biology Primer)", "url": "https://www.nrcs.usda.gov/sites/default/files/2022-10/Earthworms.pdf"},
    {"label": "Penn State Extension, Earthworms", "url": "https://extension.psu.edu/earthworms"},
    {"label": "USDA ARS, Soils and organisms", "url": "https://www.ars.usda.gov/plains-area/sidney-mt/northern-plains-agricultural-research-laboratory/nparl-docs/just-for-kids/soils-organisms/"},
    {"label": "Science News, Plants and fungi recognize generous trading partners", "url": "https://www.sciencenews.org/article/plants-and-fungi-recognize-generous-trading-partners"},
    {"label": "PubMed Central, Carbon and phosphorus transfer between plants and arbuscular mycorrhizal fungi", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC10830030"},
    {"label": "USDA ARS, Root nodules (image D152-1)", "url": "https://www.ars.usda.gov/oc/images/photos/aug05/d152-1/"},
    {"label": "Convention on Biological Diversity, Zai: traditional land rehabilitation technique", "url": "https://dev-chm.cbd.int/doc/case-studies/tttc/tttc-00163-en.pdf"},
    {"label": "Kaiser et al. 2017, Ecosystem services of termites in the Zai system (Agriculture, Ecosystems and Environment 236)", "url": "https://www.documentation.ird.fr/hor/fdi:010068943"},
    {"label": "University of Ilorin, Prof. Oluyemisi Bolajoko Fawole", "url": "https://agriculture.unilorin.edu.ng/?p=561"},
    {"label": "AWARD Fellowships, Oluyemisi Fawole profile", "url": "https://awardfellowships.org/wp-content/uploads/2020/06/Fawole_Oluyemisi_profile.pdf"},
    {"label": "University of Ilorin, 242nd Inaugural Lecture (2023)", "url": "https://www.unilorin.edu.ng/wp-content/uploads/2025/01/242.pdf"}]})
add({"type": "nextmodule", "text": "Soil organisms control how nutrients reach plants.\nNext, we study how plants grow, breathe and make energy.", "button": "Enter Module 3"})
write(2, "Life Beneath Our Feet", "/media/agriculture/m1/soil-profile.webp", B, "LIVE 2026-12-12 (Hero: push the Module 2 draft)")
