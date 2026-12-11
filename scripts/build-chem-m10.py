"""Builds src/content/drafts/systems-of-change-m10.json (Chemistry Module 10,
Chemistry as Power: Who Controls Change?). Module 10 exists only as a base44
spec; every spec screen 1 to 10 is kept, its spec text kept word for word
except em dashes, which are reworded. No badge in this module (none in the
spec). Saves go to the Portfolio, never to the spec's Make webhook."""
import json
import re

SAVE = {"save": "Save to my Portfolio", "saved": "Saved", "error": "That didn't save. Check your connection and try again."}
B = []
add = B.append

add({"type": "meta", "identity": "In this module you think like a **systems thinker**: someone who asks not just how chemistry works, but who it reaches and who decides.", "minutes": "About 40 minutes. Explorer adds 10 minutes.", "realWorld": "Who gets the benefits of chemistry, and who decides?", "softSkills": ["Seeing the whole system", "Weighing more than one answer", "Speaking up for your community"], "career": "Medicinal chemist"})
# ENGAGE
add({"type": "phase", "phase": "engage", "title": "Science shapes systems", "minutes": "5 min"})
add({"type": "image", "src": "/media/chemistry/m10/earth-at-night-africa.webp", "alt": "A globe seen from space at night, showing Africa, Europe and the Middle East. City lights glow along coasts and rivers, and a bright thread of light runs north through the dark desert along the Nile.", "caption": "Africa, Europe and the Middle East at night, made from satellite data in 2012. The lights show where electricity is used after dark. Find the bright thread running north through the desert: that is the **Nile**, glowing with the towns along its banks, the same river that fed Kemet. Dark areas can be oceans, deserts and forests, or places power lines haven't reached yet. Making, storing and moving that energy all depend on chemistry.", "credit": {"text": "Black Marble: Africa, Europe, and the Middle East, 2012. NASA Earth Observatory image by Robert Simmon, using Suomi NPP VIIRS data courtesy of Chris Elvidge (NOAA National Geophysical Data Center). Public domain.", "url": "https://science.nasa.gov/earth/earth-observatory/city-lights-of-africa-europe-and-the-middle-east-79793"}})
add({"type": "reflection", "promptId": "chem-m10-prediction", "prompt": "**Before you start:** name one thing you used today that chemistry made possible. Who made sure you could get it?", "placeholder": "I used... and it reached me because..."})
# EXPLORE: Screens 1 to 5
add({"type": "phase", "phase": "explore", "title": "Who controls change?", "minutes": "15 min"})
add({"type": "powerexplorer", "title": "Chemistry as power", "promptId": "chem-m10-access",
     "intro": "Chemistry doesn't just change substances.\nIt changes **systems**.\n\nIt shapes how we get:\nFood\nWater\nEnergy\nMedicine\nTechnology",
     "systems": [
         {"id": "food", "name": "Food", "icon": "food", "controls": "Chemistry controls preservatives, fertilizers, and nutrition.", "parts": ["Preservatives", "Fertilizers", "Nutrition"],
          "example": "**Real example:** most farm fertilizer today is made with one reaction, the **Haber-Bosch process**, which turns nitrogen from the air into ammonia. About half of the world's people eat food grown with it."},
         {"id": "water", "name": "Water", "icon": "water", "controls": "Chemistry controls filtration, safety, and contamination testing.", "parts": ["Filtration", "Safety", "Contamination testing"],
          "example": "**Real example:** in 1908, Jersey City, New Jersey, became the first US city to routinely disinfect its drinking water. The CDC calls water chlorination and treatment one of the ten greatest public health achievements of the 1900s."},
         {"id": "energy", "name": "Energy", "icon": "battery", "controls": "Chemistry controls batteries, fuel, and storage.", "parts": ["Batteries", "Fuel", "Storage"],
          "example": "**Real example:** a battery stores energy as chemicals and releases it as electricity through a reaction. In Module 6 you met **Lonnie Johnson**, who works on new ways to store and convert energy."},
         {"id": "medicine", "name": "Medicine", "icon": "medicine", "controls": "Chemistry controls drug creation, dosage, and safety.", "parts": ["Drug creation", "Dosage", "Safety"],
          "example": "**Real example:** the right amount of a medicine helps, and too much can harm. Chemists measure every dose. Later in this module you'll meet a chemist who made a medicine work and was almost erased from history."},
         {"id": "technology", "name": "Technology", "icon": "chip", "controls": "Chemistry controls materials, semiconductors, and manufacturing.", "parts": ["Materials", "Semiconductors", "Manufacturing"],
          "example": "**Real example:** computer chips are made of **silicon**, and silicon is made from quartz, the same mineral faience makers in Kemet ground into powder in Module 9."}],
     "controllers": ["Governments", "Corporations", "Scientists", "Communities", "Wealth"],
     "barriers": ["Cost", "Location", "Policy", "Education", "Infrastructure"],
     "labels": {"systemsLabel": "Food, water, energy, medicine and technology", "explore": "Explore the Power", "choose": "Choose a system to explore.", "continue": "Continue", "chemistry": "Chemistry", "access": "Who Has Access?", "another": "Choose another system",
                "whoControls": "Who usually controls access to {system}?", "multiHint": "Choose all that fit.", "whatBarriers": "What barriers can limit access?", "think": "Think Deeper",
                "summary": "You said {who} usually control access to {system}, and that {barriers} can limit it.",
                "noSingle": "There is no single right answer. Most systems are shaped by several of these at once, and people who understand the chemistry can help change who gets access.", **SAVE}})
add({"type": "waterscenario", "title": "Real-world scenario", "promptId": "chem-m10-scenario",
     "text": "A community's water supply becomes unsafe.\n\nChemistry can help clean it,\nbut only if the right tools and knowledge are available.",
     "prompt": "What matters most in solving this?",
     "options": [
         {"label": "Resources", "why": "**Resources** pay for test kits, filters and the chemicals that make water safe. Without them, even the best plan can't start."},
         {"label": "Knowledge", "why": "**Knowledge** tells you what is wrong. Chemists test the water first, because you can't remove a contaminant until you know what it is."},
         {"label": "Speed", "why": "**Speed** matters because people need safe water every day. Fast testing and clear warnings protect people while the long fix is built."},
         {"label": "Trust", "why": "**Trust** matters because people need to believe the water is safe again. Sharing test results openly helps a community trust the fix."},
         {"label": "Leadership", "why": "**Leadership** brings the pieces together: deciding who does what, finding resources and keeping people informed."}],
     "labels": {"unsafe": "Unsafe", "clean": "Clean", "steps": ["Test", "Filter", "Disinfect"], "after": "Real solutions usually need all five working together. Each one connects back to who has access to chemistry.", **SAVE}})
# EXPLAIN: Screen 6
add({"type": "phase", "phase": "explain", "title": "Your role in the system", "minutes": "8 min"})
add({"type": "leaderchoice", "title": "Your role in the system", "promptId": "chem-m10-in-charge",
     "prompt": "If you were in charge,\nwhat would you change first?",
     "options": ["Make safe water easier to get", "Make medicine cost less", "Teach more young people chemistry", "Build cleaner ways to make energy", "Test food and water more often"],
     "labels": {"how": "How do you want to answer?", "write": "Write my own", "pick": "Pick an idea", "placeholder": "If I were in charge, I would change... first, because...", **SAVE}})
add({"type": "callout", "variant": "deeper", "layer": "explorer", "title": "Go deeper: the reaction that feeds billions", "text": "Plants need nitrogen, and the air is mostly nitrogen, but most plants can't use it straight from the air. In the early 1900s, chemists Fritz Haber and Carl Bosch found a way to join nitrogen from the air with hydrogen to make **ammonia** for fertilizer. Factories run it with an **iron catalyst** at about 400 to 500 °C and very high pressure. That temperature is a trade-off like the ones you made in Module 9: hotter makes the reaction faster, but less ammonia forms, so engineers settle in the middle and let the catalyst help. Today about half of the world's people depend on food grown with this fertilizer. During World War I, the same ammonia was also used to make explosives. Same chemistry, different choices. That is why who controls it matters."})
add({"type": "vocab", "terms": [
    {"term": "System", "meaning": "A set of parts that work together, like everything that gets clean water to your tap."},
    {"term": "Access", "meaning": "Being able to get and use something you need."},
    {"term": "Barrier", "meaning": "Something that blocks or limits access, like cost or distance."},
    {"term": "Infrastructure", "meaning": "The pipes, power lines, roads and buildings a system needs to work."},
    {"term": "Disinfection", "meaning": "Killing germs, for example by adding chlorine to drinking water."},
    {"term": "Fertilizer", "meaning": "Nutrients added to soil, like nitrogen, to help plants grow."},
    {"term": "Dose", "meaning": "How much of a medicine to take. The right dose helps; too much can harm."}]})
# EXPRESS: Screens 7 and 8
add({"type": "phase", "phase": "express", "title": "Culture & continuity", "minutes": "7 min"})
add({"type": "toolmorph", "title": "Kemistry thread",
     "text": "Ancient chemists in **Kemet**\nused scientific knowledge to:\nPreserve life\nCreate medicine\nBuild materials\nShape society\n\nKnowledge has always been power.",
     "labels": {"then": "Kemet", "now": "Today", "pairs": "Choose a tool"},
     "pairs": [
         {"then": {"icon": "natron", "name": "Natron salt"}, "now": {"icon": "fridge", "name": "Refrigerator"}, "caption": "**Preserve life.** In Module 8 you saw embalmers in Kemet dry the body with **natron** to slow decay. Drying, salting and cooling all slow the reactions that spoil things. A refrigerator slows them with cold."},
         {"then": {"icon": "mortar", "name": "Mortar and pestle"}, "now": {"icon": "medicine", "name": "Measured medicine"}, "caption": "**Create medicine.** The **Ebers Papyrus**, written in Kemet about 3,500 years ago, is a handbook of medicine. It lists about 80 conditions and the remedies used to treat them, mixed from minerals, plants and animal products. Today chemists test every ingredient and measure every dose."},
         {"then": {"icon": "furnace", "name": "Kiln"}, "now": {"icon": "chip", "name": "Computer chip"}, "caption": "**Build materials.** Faience makers ground **quartz** and fired it into glowing blue (Module 9). Today quartz is turned into silicon for the chips in phones and computers."},
         {"then": {"icon": "balance", "name": "Balance"}, "now": {"icon": "digital_scale", "name": "Digital scale"}, "caption": "**Shape society.** A fair **balance** let people in Kemet weigh grain and metal and trade with trust. Careful measuring still shapes trust today, in pharmacies, labs and markets."}]})
add({"type": "callout", "variant": "remember", "title": "Knowledge can be lost", "text": "Scientists today can't identify about 70 to 80 percent of the ingredients in the Ebers Papyrus, so many of its remedies can't be remade. Knowledge that isn't recorded clearly, shared and passed on can disappear. Who keeps knowledge, and who can reach it, is part of who controls change."})
add({"type": "futurecity", "title": "Future science", "promptId": "chem-m10-future",
     "prompt": "Where should scientific power\nbe used first?",
     "options": [
         {"id": "health", "label": "Health", "line": "**Health:** chemistry designs medicines and tests that find disease early, and makes them safe to use."},
         {"id": "environment", "label": "Environment", "line": "**Environment:** chemistry cleans water and air, and helps store energy from the sun and wind."},
         {"id": "education", "label": "Education", "line": "**Education:** the more people understand chemistry, the more people can help decide how it is used."},
         {"id": "technology", "label": "Technology", "line": "**Technology:** chemistry builds the materials inside chips, batteries and screens."}],
     "labels": {"city": "A city of the future with a clinic, green energy, a school and a tech tower.", **SAVE}})
# EMPOWER: Screens 9 and 10
add({"type": "phase", "phase": "empower", "title": "Chemistry for people", "minutes": "5 min"})
add({"type": "career", "role": "Medicinal chemist", "text": "A **medicinal chemist** designs and improves medicines so they work in the body and are safe to use. **Alice Augusta Ball** was born in Seattle in 1892 and studied chemistry and pharmacy at the University of Washington. At the College of Hawaii she became the first woman and the first African American to earn a master's degree in chemistry there. In 1915, at just 23, she found a way to make the active parts of **chaulmoogra oil**, the main treatment for Hansen's disease (leprosy), dissolve in water so it could be injected. At the time, people in Hawaii with the disease were sent to live apart on the island of Molokai, and her method helped people leave that isolation. She died in 1916 before she could publish. The college president, Arthur Dean, then published the work without her name. In 1922 the physician Harry Hollmann gave her credit and named it the **Ball Method**, which stayed the most reliable treatment until new drugs arrived in the 1940s. Today the disease is completely curable. Hawaii named February 29 Alice Ball Day in 2000. Most medicinal chemists start with a college degree in chemistry."})
add({"type": "communityweb", "label": "A row of community silhouettes joined by glowing lines."})
add({"type": "reflection", "promptId": "chem-m10-final", "prompt": "How can chemistry be used\nto improve people's lives?", "placeholder": "Chemistry can improve people's lives by... For example..."})
# CHECK
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Quick check", "promptId": "chem-m10-quick-check", "questions": [
    {"q": "Which of these is a barrier to access?", "options": ["A chemistry discovery", "The cost of a medicine", "A healthy community", "Clean water"], "answer": 1, "explain": "Cost can keep people from getting something even when it exists."},
    {"q": "A community's water is unsafe. What do chemists do first?", "options": ["Add as much chlorine as possible", "Test the water to find out what is wrong", "Wait and see", "Boil the whole river"], "answer": 1, "explain": "You can't remove a contaminant until you know what it is."},
    {"q": "Why do so many people depend on the Haber-Bosch process?", "options": ["It makes ammonia for fertilizer that grows food", "It cleans drinking water", "It powers phones", "It makes medicine"], "answer": 0, "explain": "About half of the world's people eat food grown with fertilizer made this way."},
    {"q": "What does Alice Ball's story show about knowledge and power?", "options": ["Credit always goes to the right person", "Who records and shares knowledge can decide who gets credit", "Chemistry has nothing to do with people", "Medicine never changes"], "answer": 1, "explain": "Her work was published without her name until Harry Hollmann credited the Ball Method."}]})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Chemistry shapes the systems that bring us food, water, energy, medicine and technology. **Access** depends on cost, location, policy, education and infrastructure. Knowing the chemistry gives you a voice in who gets its benefits."})
add({"type": "sources", "items": [
    {"label": "NASA Earth Observatory, City Lights of Africa, Europe, and the Middle East (2012)", "url": "https://science.nasa.gov/earth/earth-observatory/city-lights-of-africa-europe-and-the-middle-east-79793"},
    {"label": "CDC, A Century of U.S. Water Chlorination and Treatment", "url": "https://archive.cdc.gov/www_cdc_gov/healthywater/drinking/history.html"},
    {"label": "EBSCO Research Starters, Haber-Bosch Process", "url": "https://www.ebsco.com/research-starters/earth-and-atmospheric-sciences/haber-bosch-process"},
    {"label": "Leipzig University Library, The Ebers Papyrus", "url": "https://www.ub.uni-leipzig.de/en/about-us/exhibitions/permanent-exhibition/ebers-papyrus"},
    {"label": "American Chemical Society, Alice Augusta Ball (National Historic Chemical Landmark)", "url": "https://www.acs.org/education/whatischemistry/landmarks/alice-ball.html"},
    {"label": "National Geographic, How the Woman Who Found a Leprosy Treatment Was Almost Lost to History", "url": "https://www.nationalgeographic.com/science/article/alice-ball-leprosy-hansens-disease-hawaii-womens-history-science"},
    {"label": "University of Nebraska Medical Center, Overlooked No More: Alice Ball", "url": "https://www.unmc.edu/healthsecurity/transmission/2023/04/11/overlooked-no-more-alice-ball-chemist-who-created-a-treatment-for-leprosy/"}]})
add({"type": "nextmodule", "text": "You've explored how chemistry shapes systems,\naccess, and outcomes.\n\nNow it's time to show\nwhat you've learned.", "button": "Capstone Challenge"})

d = {"_status": "DRAFT 2026-12-11 (preview only; copy approved by Hero 2026-12-11)", "classSlug": "systems-of-change", "moduleOrder": 10, "title": "Chemistry as Power: Who Controls Change?", "whiteboard": None, "coverArt": "/media/chemistry/m10/earth-at-night-africa-cover.webp", "body": {"blocks": B}}
s = json.dumps(d, ensure_ascii=False, indent=2)
for bad in ["—", "–", "--"]:
    assert bad not in s, bad
assert not re.search(r"\bstudent", s, re.I), "student"
open("src/content/drafts/systems-of-change-m10.json", "w").write(s)
print(len(B), "blocks")
