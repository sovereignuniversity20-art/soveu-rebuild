"""Builds the Roots and Resilience course intro (Module 0) and Module 1
(Soil Is Not Dirt) drafts from claude/soveu-agri-m1-draft.md, approved by
Hero 2026-12-12. Writes src/content/drafts/roots-and-resilience-m0.json and
-m1.json. Copy marked NEW in comments was written for the interactives and
still needs Hero's approval."""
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


# ---------------------------------------------------------------- Module 0
B = []
add = B.append
add({"type": "phase", "phase": "welcome", "title": "Roots and Resilience"})
add({"type": "paragraph", "text": "**Land. Food. Health. Power.**\n\nThis course explores how soil, plants, food, health, community and climate are connected. You will dig, grow, test, cook, read the sky and design a real change for your community."})
add({"type": "cycletap", "title": "Why this course exists", "prompt": "Tap any part of the loop.", "after": "Everything is connected. When one part changes, the whole system responds.", "nodes": [
    {"name": "Soil", "text": "The living ground that feeds plants. Healthy soil grows healthy food."},
    {"name": "Plants", "text": "Plants turn sunlight, water and air into food, using what they pull from the soil."},
    {"name": "Food", "text": "What we eat carries the soil and the plant inside it."},
    {"name": "Health", "text": "Our bodies are built from the food we eat."},
    {"name": "Community", "text": "Who has land, water and fresh food shapes how healthy a community can be."},
    {"name": "Climate", "text": "Weather and climate decide what can grow, and how we farm changes the climate back."}]})
add({"type": "phase", "phase": "safety", "title": "Safety and care first"})
add({"type": "checklist", "title": "Tick each one, then press I understand.", "button": "I understand", "done": "Thank you. Stay safe and have fun.", "items": [
    "Wash your hands before and after handling soil or food.",
    "Wear gloves when you garden, if you can.",
    "Avoid soil you don't know. Some city soil, especially near old buildings and busy roads, can contain lead.",
    "If you are under 18, ask an adult before any lab that uses soil, water or tools.",
    "Never eat a plant unless an adult who knows plants says it is safe."]})
add({"type": "phase", "phase": "path", "title": "Choose your path"})
add({"type": "courseprofile", "modeTitle": "How will you take part?", "modePrompt": "Choose the way that works for you. You can change it anytime.",
     "trackTitle": "How deep do you want to go?", "trackPrompt": "You can change your track anytime.",
     "tracks": [{"value": "foundations", "label": "Foundations", "line": "Clear language, lots of visuals, the core science."},
                {"value": "explorer", "label": "Deep Dive", "line": "More detail, more chemistry, more systems analysis."}],
     "summary": "Your journey is shaped around your choices. You can change either one from any module."})
add({"type": "phase", "phase": "warmup", "title": "Systems warm-up"})
add({"type": "orderreveal", "prompt": "Put these in the order you think they affect each other. Use the arrows to move them.", "items": ["Soil", "Water", "Plants", "People", "Climate", "Power"],
     "button": "Show me", "revealTitle": "There is no single right order. This is a system.",
     "reveal": "Each part affects the others, and the arrows go both ways. People change the soil, the soil changes the plants, the plants feed the people. All course long you will trace these connections."})
add({"type": "paragraph", "text": "**Where are you starting?** These questions are not graded. They show you how much you grow."})
add({"type": "quiz", "title": "Where are you starting?", "promptId": "agri-m0-start", "questions": [
    {"q": "What is soil made of?", "options": ["Rock pieces only", "Rock pieces, living and dead things, water and air", "Dirt and water"], "answer": 1, "explain": "You will meet all four parts of soil in Module 1."},
    {"q": "What do plants need to grow?", "options": ["Light, water, air and nutrients", "Only water", "Only soil"], "answer": 0, "explain": "Plants need all four, and soil supplies much of the water and nutrients."},
    {"q": "What is climate?", "options": ["Today's weather", "The usual weather of a place over many years", "How hot it is right now"], "answer": 1, "explain": "Weather is today. Climate is the pattern over many years."},
    {"q": "Why does food access matter?", "options": ["It doesn't", "It shapes a community's health", "Only farmers need food"], "answer": 1, "explain": "Who can reach fresh food shapes how healthy a community can be."}]})
add({"type": "reflection", "promptId": "agri-m0-system", "prompt": "What does \"system\" mean to you?", "placeholder": "A system is..."})
add({"type": "phase", "phase": "profile", "title": "Your plot"})
add({"type": "callout", "variant": "ritual", "title": "Your plot", "text": "This is your plot of land. Right now it is bare. Every module you will update your **Systems Ledger**, and your plot will change with your answers: the soil, the life in it, the plants, the water and the sky. By the end of the course it becomes the starting point for your own design."})
add({"type": "plotpreview"})
add({"type": "paragraph", "text": "**Your work and your privacy.** When you are signed in on a path with a Portfolio, your answers and progress save to your Portfolio. We never ask for your real name in a lesson, and we never sell your data."})
add({"type": "nextmodule", "text": "Your plot is waiting.", "button": "Enter Module 1"})  # NEW: "Your plot is waiting."
write(0, "Welcome to Roots and Resilience", "/media/agriculture/m1/soil-profile.webp", B, "LIVE 2026-12-12 (Hero: push the roots module)")

# ---------------------------------------------------------------- Module 1
B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **soil scientist**: someone who studies the living ground beneath our feet.", "minutes": "About 50 minutes. Deep Dive adds 20 minutes. Labs run over 1 to 2 weeks in Kitchen and Garden mode.",
     "realWorld": "Why did an entire civilization name itself after the color of its soil?", "softSkills": ["Observation", "Prediction", "Systems thinking"], "career": "Soil scientist"})
add({"type": "image", "src": "/media/agriculture/m1/soil-profile.webp", "alt": "A wall of soil cut straight down, showing layers: dark topsoil at the top, lighter brown subsoil below, and pale broken rock at the bottom.",
     "caption": "A soil profile: soil scientists dig straight down to see a soil's layers, from dark topsoil to the rock it formed from.",
     "credit": {"text": "Soil profile. U.S. Department of Agriculture, public domain, via Wikimedia Commons.", "url": "https://commons.wikimedia.org/wiki/File:Soil_profile.png"}})
# NEW copy: the descent layer lines
add({"type": "soildescent", "title": "Dig down", "intro": "Scroll down to dig into the ground beneath your feet.", "layers": [
    {"name": "Leaf litter", "depth": "O horizon", "kind": "litter", "color": "#4a3320", "text": "Fallen leaves, twigs and dead plants. Worms, fungi and microbes are already breaking them down into food for the soil."},
    {"name": "Topsoil", "depth": "A horizon", "kind": "topsoil", "color": "#2e2015", "text": "Dark and crumbly, full of organic matter, roots and life. This is the layer most plants feed from."},
    {"name": "Subsoil", "depth": "B horizon", "kind": "subsoil", "color": "#7a4f2e", "text": "Lighter and often full of clay. Water and minerals washed down from the topsoil collect here. Deep roots reach it."},
    {"name": "Parent material", "depth": "C horizon", "kind": "parent", "color": "#8f826f", "text": "Broken pieces of rock that are slowly weathering. Over thousands of years, this becomes new soil."},
    {"name": "Bedrock", "depth": "R layer", "kind": "rock", "color": "#56504a", "text": "Solid rock. Everything above it started here, or was carried in by water, wind or ice."}]})
add({"type": "phase", "phase": "engage", "title": "A land named for its soil", "minutes": "10 min"})
add({"type": "paragraph", "text": "Thousands of years ago, the people of **Ancient Kemet (modern-day Egypt)** gave their land a name. They did not name it after a king, a river or a god. They named it **Kemet**, which means **\"Black Land.\"**\n\nBlack for the dark, rich soil the Nile left behind every year when its floodwaters went down. That soil fed one of the greatest civilizations in history. The desert beyond it, where nothing grew, they called the \"Red Land.\""})
add({"type": "image", "src": "/media/agriculture/m1/nile-landsat.webp", "alt": "A satellite view of the Nile River curving through pink and purple desert, with a narrow band of green farmland on both banks.",
     "caption": "The Nile from space today. This is a false color image, so the desert looks pink and purple. The green band of life along the river grows on the soil the floods left behind. Everything beyond it is the Red Land.",
     "credit": {"text": "Life along the Nile, Landsat 8. U.S. Geological Survey, public domain.", "url": "https://www.usgs.gov/media/images/life-along-nile"}})
add({"type": "reflection", "promptId": "agri-m1-kemet", "prompt": "Why would people name their whole land after the color of its soil? What do you think made that black soil so valuable?", "placeholder": "I think..."})
add({"type": "phase", "phase": "explore", "title": "What is soil?", "minutes": "15 min"})
add({"type": "paragraph", "text": "Pick up a handful of healthy soil. It looks simple, but it is made of four things."})
add({"type": "soilparts", "prompt": "Tap each part of the soil.", "note": "These numbers are for a typical healthy soil. Every soil mixes them differently.", "parts": [
    {"name": "Minerals", "pct": 45, "color": "#b08a5a", "text": "**Minerals (about 45%):** Tiny pieces of broken-down rock: sand, silt and clay."},
    {"name": "Organic matter", "pct": 5, "color": "#6b4426", "text": "**Organic matter (about 5%):** Living and once-living things: roots, leaves, worms, fungi and the tiny life that breaks them down."},
    {"name": "Water", "pct": 25, "color": "#5f9fc4", "text": "**Water (about 25%):** Held in the spaces between the pieces. It carries nutrients to roots."},
    {"name": "Air", "pct": 25, "color": "#cfd8dc", "text": "**Air (about 25%):** Also in those spaces. Roots and soil life need it to breathe."}]})
add({"type": "flipcards", "title": "Soil or dirt?", "prompt": "Tap each card.", "cards": [
    {"front": "Dirt", "back": "What gets on your shoes. Moved, ignored, swept away. Nothing grows in it the same way."},
    {"front": "Soil", "back": "Alive and structured. It holds water and air, feeds plants, and is home to billions of living things."}]})
add({"type": "callout", "variant": "mystery", "text": "A single teaspoon of healthy soil holds more microbes than there are people on Earth."})
add({"type": "choicepoll", "title": "Poll", "prompt": "Why does language matter when we talk about land?", "promptId": "agri-m1-language", "options": ["It shapes how we treat it", "It doesn't matter", "Not sure"], "responses": {
    "It shapes how we treat it": "Many people agree. Something we call \"dirt\" gets swept away. Something we call \"soil\" gets cared for.",
    "It doesn't matter": "Keep that thought and test it. By the end of this module, see if you still feel the same.",
    "Not sure": "That's a fair place to start. Watch how the words people use about land change what they do with it."},
    "writePrompt": "Why did you choose that answer?", "placeholder": "I chose... because..."})  # NEW: poll responses
add({"type": "phase", "phase": "explain", "title": "How soil forms, and why it matters", "minutes": "15 min"})
add({"type": "tapline", "title": "How soil forms", "prompt": "Soil scientists name five factors that build every soil. Tap each one.", "points": [
    {"name": "Parent material", "text": "the rock or sediment the soil starts from. As rock breaks apart from heat, cold, water and wind, it becomes the mineral part of soil."},
    {"name": "Climate", "text": "rain and temperature control how fast rock breaks down and how fast living things grow and decay."},
    {"name": "Organisms", "text": "plants, animals, fungi and microbes add organic matter and mix the soil."},
    {"name": "Relief", "text": "the shape of the land. Soil on a steep hill washes away; soil in a valley collects and deepens."},
    {"name": "Time", "text": "all of this happens very slowly."}],
     "after": "How slowly? The UN's Food and Agriculture Organization says it takes about 1,000 years to form about 1 centimeter of topsoil. (FAO statements differ a little, from 1 centimeter to a few centimeters per 1,000 years.) Either way, the soil we have in our lifetime is all there is."})
add({"type": "flipcards", "title": "Why soil matters", "prompt": "Tap each card.", "cards": [
    {"front": "Plant growth", "back": "About 95% of our food is produced in soil."},
    {"front": "Water storage", "back": "Healthy soil soaks up rain like a sponge, then slowly gives it to plants."},
    {"front": "Carbon storage", "back": "The top meter of the world's soils holds more carbon than the air and all land plants combined. Healthy soil helps keep that carbon out of the atmosphere."},
    {"front": "Habitat for life", "back": "Soil is home to more kinds of life than almost anywhere else on Earth."}]})
add({"type": "vocab", "terms": [
    {"term": "Soil", "meaning": "A living mix of minerals, organic matter, water and air that supports life."},
    {"term": "Organic matter", "meaning": "Material from living or once-living things."},
    {"term": "Sand, silt and clay", "meaning": "The three sizes of mineral pieces in soil, from largest to smallest."},
    {"term": "Soil texture", "meaning": "How much sand, silt and clay a soil has."},
    {"term": "Topsoil", "meaning": "The dark upper layer of soil, richest in organic matter and life."},
    {"term": "Erosion", "meaning": "When wind or water carries soil away."}]})
add({"type": "deepdive", "title": "Deep Dive: the soil-forming equation", "text": "The five factors you just tapped (parent material, climate, organisms, relief and time) are the five things that decide what kind of soil forms in any place. In 1941 a soil scientist named Hans Jenny wrote them as an equation, the way a scientist writes a recipe in math: **S = f(cl, o, r, p, t)**.\n\nHere is how to read it. **S** is the soil. **f** means \"depends on,\" so the equation says soil depends on everything inside the parentheses. Then come the five factors: **cl** is climate, **o** is organisms, **r** is relief, **p** is parent material and **t** is time. Change one factor and you get a different soil. The same rock in a wet climate and in a dry climate becomes two different soils.\n\nJenny also left three dots at the end of his equation, because there might be other factors. One we know today is people: farming, building and mining change soil too. Scientists still use his equation to explain and map soils."})
add({"type": "deepdive", "title": "Deep Dive: why texture matters", "text": "Sand grains are large, so water drains through them fast and few nutrients stay. Clay particles are tiny and pack tightly, so they hold water and nutrients but can drown roots. Silt is in between. A **loam**, a soil with a balance of all three plus organic matter, is what most crops love."})
add({"type": "phase", "phase": "lens", "title": "Soil as a living relative"})
add({"type": "paragraph", "text": "Many African and Indigenous traditions treat soil as a living relative, worthy of respect, reciprocity and care.\n\nAmong the Akan peoples of Ghana, the Earth is **Asase Yaa**, Mother Earth. Most Akan believe the Creator made the Earth on a Thursday, so traditionally Thursday is her day of rest: no tilling the land and no burying the dead. Farmers give the Earth a day to rest, the way people rest.\n\nThe Akan symbol for this belief is **Asase Ye Duru**, \"the earth has weight\": the Earth is powerful and divine, and people must respect and nurture it. It is the symbol on this classroom's door."})
add({"type": "paragraph", "text": "Akan people carry symbols like Asase Ye Duru on **adinkra cloth**, a cotton cloth stamped by hand with symbols called **adinkra**. Each symbol holds an idea or a proverb, and the cloth is worn to carry that message. The oldest adinkra cloth that survives was made in 1817 and has 15 stamped symbols. Below, the black and white plate shows that cloth, and the two colored photos show a stamped adinkra cloth from 1968."})
add({"type": "gallery", "items": [
    {"src": "/media/agriculture/m1/adinkra-cloth-1817.webp", "alt": "A black and white plate showing a cloth covered in a grid of stamped symbols, with a woven border.",
     "caption": "The oldest known adinkra cloth, collected in Kumasi in 1817.",
     "credit": {"text": "Adinkra cloth collected by Thomas Edward Bowdich, 1817. Public domain, via Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Adinkra_cloth.JPG", "sourceLabel": "Wikimedia Commons"}},
    {"src": "/media/agriculture/m1/adinkra-cloth-detail.webp", "alt": "A close view of cloth stamped with rows of black adinkra symbols.",
     "caption": "Close up: each stamped symbol carries its own meaning.",
     "credit": {"text": "Adinkra cloth (detail), 1968, Asante people, stamped and embroidered cotton. © The Trustees of the British Museum, London. Image via Smarthistory.", "sourceUrl": "https://smarthistory.org/adinkra-cloth/", "sourceLabel": "Smarthistory"}},
    {"src": "/media/agriculture/m1/adinkra-cloth-full.webp", "alt": "A full length of cloth stamped with a grid of black adinkra symbols.",
     "caption": "A full adinkra cloth, with symbols stamped in a grid.",
     "credit": {"text": "Adinkra cloth, 1968, Asante people, stamped and embroidered cotton. © The Trustees of the British Museum, London. Image via Smarthistory.", "sourceUrl": "https://smarthistory.org/adinkra-cloth/", "sourceLabel": "Smarthistory"}}]})
add({"type": "reflection", "promptId": "agri-m1-relative", "prompt": "*Optional:* What would it mean to treat land as if it were alive?", "placeholder": "If we treated land as alive..."})
add({"type": "phase", "phase": "lab", "title": "What grows faster?"})
add({"type": "growlab", "promptId": "agri-m1-growlab", "title": "Lab: What grows faster?",
     "safety": "Wash your hands after handling soil. Wear gloves if you can. Avoid soil you don't know. Do not eat what you grow unless an adult says it is safe.",
     "kitchen": ["Fill three or four cups with different soils (potting soil, sand, and soil mixed with compost all work).", "Plant two bean seeds in each cup, about as deep as your knuckle.", "Give each cup the same amount of water and light.", "Check every day for 1 to 2 weeks."],
     "garden": ["Choose two spots: one with dark, crumbly soil and one with hard or sandy soil (or mix compost into one bed).", "Plant the same seeds in each.", "Water them the same.", "Check every day for 1 to 2 weeks."],
     "note": "The simulation is a model. Real plants vary with light, water and temperature."})  # NEW: note and sim result lines
add({"type": "jartest", "title": "Extension: The jar test", "prompt": "My soil is mostly:", "steps": [
    "Fill a clear jar one quarter to one third full of soil.",
    "Add water until it is three quarters full. Add a pinch of salt or dish soap to help the layers separate.",
    "Put the lid on tight and shake for 2 minutes.",
    "Let it sit. Sand settles in about a minute, silt in a few hours, and clay can take a day or more.",
    "Mark the layers. Which is thickest?"]})
add({"type": "phase", "phase": "ledger", "title": "Systems Ledger: Module 1"})
add({"type": "systemsledger", "promptId": "agri-m1-ledger", "moduleOrder": 1, "title": "Your Systems Ledger",
     "intro": "Each module you update your system. This is how you track cause and effect over time, and how your plot changes.",
     "plotNote": "Your plot updates as you choose.",
     "levels": [{"key": "organic", "label": "Soil organic matter", "options": ["low", "medium", "high"]},
                {"key": "life", "label": "Soil life", "options": ["low", "medium", "high"]},
                {"key": "water", "label": "Water movement", "options": ["slow", "medium", "fast"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because the soil has ____, it affects ____, which leads to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "____ → ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best place to make a change is ____ because ____."}]})
add({"type": "phase", "phase": "empower", "title": "Careers and community"})
add({"type": "career", "role": "Soil scientist", "text": "**Dr. Asmeret Asefaw Berhe** grew up in Eritrea and became one of the world's leading soil scientists. She studies how soil stores carbon and how fire, erosion and climate change affect it. She discovered that erosion can actually help soil store more carbon. From 2022 to 2024 she directed the U.S. Department of Energy's Office of Science, which manages billions of dollars in science research each year. Soil scientists study the ground in labs and in the field, and most start with a college degree in soil science, biology, chemistry or environmental science.",
     "image": {"src": "/media/agriculture/m1/soil-scientist-pit.webp",
               "alt": "A dug soil pit in dry grass. The soil is piled on a blue tarp beside it, with a brass sieve, a folding ruler standing in the pit and a red marker flag.",
               "credit": {"text": "Pit for sampling soil carbon. Forest and Rangeland Ecosystem Science Center, U.S. Geological Survey, 2024. Public domain.", "sourceUrl": "https://www.usgs.gov/media/images/pit-sampling-soil-carbon", "sourceLabel": "USGS"}}})
add({"type": "reflection", "promptId": "agri-m1-alive", "prompt": "How does treating soil as alive change how we care for land and people?", "placeholder": "Treating soil as alive..."})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Quick check", "promptId": "agri-m1-quick-check", "questions": [  # NEW: distractors
    {"q": "What are the four parts of soil?", "options": ["Sand, rocks, leaves and worms", "Minerals, organic matter, water and air", "Dirt, water, seeds and sun"], "answer": 1, "explain": "Minerals, organic matter, water and air."},
    {"q": "What makes soil different from dirt?", "options": ["Soil is darker", "Soil is alive and structured; it holds water and air and supports life", "There is no difference"], "answer": 1, "explain": "Soil is alive and structured; it holds water and air and supports life."},
    {"q": "Which of these is one of the five soil-forming factors?", "options": ["Time", "Fertilizer", "Sunlight hours"], "answer": 0, "explain": "The five factors are parent material, climate, organisms, relief and time."},
    {"q": "Why is topsoil so precious?", "options": ["It is expensive to buy", "It forms very slowly, about 1,000 years for about 1 centimeter", "It is the only layer with minerals"], "answer": 1, "explain": "It forms very slowly, about 1,000 years for about 1 centimeter."}]})
add({"type": "reflection", "variant": "exit_ticket", "promptId": "agri-m1-exit", "prompt": "A friend says, \"It's just dirt.\" Using what you learned, explain why they are wrong in two or three sentences.", "placeholder": "It's not just dirt, because..."})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Soil is alive. It is made of minerals, organic matter, water and air, it forms over thousands of years, and it feeds nearly everything we eat."})
add({"type": "sources", "items": [
    {"label": "University of Illinois Extension, Soil Basics", "url": "https://extension.illinois.edu/soil/soil-basics"},
    {"label": "Cornell, Soil Science 101", "url": "https://blogs.cornell.edu/soilnow/the-science-of-soil"},
    {"label": "USDA NRCS, Soil Health ABCs", "url": "https://www.nrcs.usda.gov/resources/education-and-teaching-materials/soil-health-abcs"},
    {"label": "Natural History Museum, Life in soil", "url": "https://nhm.ac.uk/discover/life-in-soil.html"},
    {"label": "Manaaki Whenua Landcare Research, Factors affecting soil formation", "url": "https://soils.landcareresearch.co.nz/topics/understanding-soils/how-do-soils-form/factors-affecting-soil-formation"},
    {"label": "FAO, 6 reasons to appreciate soil (2017)", "url": "https://www.fao.org/fao-stories/article/en/c/1069275/"},
    {"label": "FAO, Polluting our soils is polluting our future", "url": "https://www.fao.org/newsroom/story/Polluting-our-soils-is-polluting-our-future/en"},
    {"label": "FAO Global Soil Partnership, Global Soil Organic Carbon Map", "url": "https://www.fao.org/global-soil-partnership/resources/highlights/detail/en/c/853590/"},
    {"label": "SAGE Encyclopedia of African Religion, Asase Yaa", "url": "https://sk.sagepub.com/ency/edvol/embed/africanreligion/chpt/asase-yaa"},
    {"label": "National Park Service, African Burial Ground: Asase Ye Duru", "url": "https://www.nps.gov/afbg/learn/historyculture/asase-ye-duru.htm"},
    {"label": "Union of Concerned Scientists, Asmeret Asefaw Berhe", "url": "https://www.ucs.org/about/people/asmeret-asefaw-berhe"},
    {"label": "Physics Today, Q&A: Asmeret Asefaw Berhe (May 2024)", "url": "https://physicstoday.aip.org/news/q-a-asmeret-asefaw-berhe-reflects-on-her-tenure-as-doe-office-of-science-director"},
    {"label": "U.S. EPA, Lead", "url": "https://www.epa.gov/lead"}]})
add({"type": "nextmodule", "text": "Soil works because of the life inside it.\nNext, meet the organisms that make soil work.", "button": "Next Module"})
write(1, "Soil Is Not Dirt", "/media/agriculture/m1/soil-profile.webp", B, "LIVE 2026-12-12 (Hero: push the roots module)")
