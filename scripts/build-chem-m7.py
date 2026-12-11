"""Builds src/content/drafts/systems-of-change-m7.json (Chemistry Module 7,
Naming the Science). Base44 spec screens 1 to 10 are kept word for word; new
copy is marked for Hero's approval in the module's project doc."""
import json
import re

B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **particle physicist**: someone who studies how the tiniest pieces of matter collide, and names exactly what they see.", "minutes": "About 45 minutes. Explorer adds 10 minutes.", "realWorld": "Why does having the right word for something help you understand it?", "softSkills": ["Using precise science words", "Explaining with evidence", "Asking who gets access to big science"], "career": "Particle physicist"})
# ENGAGE: Screen 1
add({"type": "phase", "phase": "engage", "title": "Words matter", "minutes": "8 min"})
add({"type": "paragraph", "text": "You've seen reactions speed up.\nYou've changed conditions.\nNow it's time to name\nwhat you observed."})
add({"type": "rateparticles", "label": "The same particles moving slowly when cool and quickly when hot, with science words fading in.", "chambers": {"slow": "Cool and slow", "fast": "Hot and fast"}, "termsLabel": "Words you will learn", "terms": ["Reaction rate", "Collision theory", "Activation energy", "Catalyst"]})
add({"type": "image", "src": "/media/chemistry/m7/nikare-scribe.webp", "alt": "A pink granite statue of a man seated cross-legged, wearing a shoulder-length wig, with a papyrus scroll across his lap.", "caption": "Nikare, an official who kept records for a granary, shown as a scribe about 4,400 years ago. In Kemet, scribes recorded the world in exact words, and that knowledge carried power. Science needs exact words too.", "credit": {"text": "Nikare as a Scribe, about 2420 to 2389 BCE or later. The Metropolitan Museum of Art (48.67). Open Access.", "url": "https://www.metmuseum.org/art/collection/search/543900"}})
add({"type": "reflection", "promptId": "chem-m7-prediction", "prompt": "**Before you learn the words:** in your own words, why are some reactions fast and others slow?", "placeholder": "I think some reactions are fast because..."})
# EXPLORE: Screens 2 to 5
add({"type": "phase", "phase": "explore", "title": "Learn the language", "minutes": "15 min"})
add({"type": "paragraph", "text": "**Reaction Rate**\n= How fast a reaction happens."})
add({"type": "ratemeter", "title": "Reaction rate", "prompt": "Tap a reaction to see how fast it goes.", "labels": {"slow": "Slow", "fast": "Fast"}, "examples": [
    {"name": "Iron rusting", "value": 0.05, "time": "Months to years", "note": "Rust is iron reacting with oxygen and water. It happens, just very slowly."},
    {"name": "Bread dough rising", "value": 0.35, "time": "About one to two hours", "note": "Yeast slowly turns sugar into carbon dioxide gas, which puffs the dough up."},
    {"name": "A match burning", "value": 0.75, "time": "A few seconds", "note": "The match head and wood burn quickly once the reaction starts."},
    {"name": "Fireworks bursting", "value": 0.97, "time": "A split second", "note": "The chemicals in a firework react almost all at once, releasing light, heat and sound."}]})
add({"type": "paragraph", "text": "**Collision Theory**\n\nReactions happen when particles collide with **enough energy** and the **right orientation**."})
add({"type": "collisionlab", "title": "Collision theory", "options": [
    {"id": "right", "label": "Right angle, enough energy", "result": "**They react.** The particles hit hard enough, with the right ends touching, so bonds break and re-form into a new product."},
    {"id": "angle", "label": "Wrong angle", "result": "**They bounce.** There was enough energy, but the reactive ends missed each other. Orientation matters."},
    {"id": "energy", "label": "Too little energy", "result": "**They bounce.** The angle was right, but the collision was too gentle to break any bonds."}]})
add({"type": "paragraph", "text": "**Activation Energy**\nis the minimum energy\nneeded to start a reaction.\n\nIn Module 6 you called this the **barrier**. Now you know its proper name."})
add({"type": "callout", "variant": "remember", "title": "Clarification", "text": "This is not the same as the energy released. Activation energy is the push a reaction needs to **start**. Energy released is what comes out as the reaction **finishes**."})
HILL = {"energy": "How much energy you give the particle", "push": "Push it", "reactants": "Reactants", "products": "Products", "ea": "Activation energy", "released": "Energy released"}
add({"type": "energyhill", "mode": "activation", "title": "Climb the energy hill", "labels": {**HILL, "made": "It made it over the hill. The reaction happens, and energy is released as it rolls down to the products.", "back": "Not enough energy. It climbs partway and rolls back. No reaction."}})
add({"type": "paragraph", "text": "**Catalysts** make reactions easier\nby lowering the energy barrier.\n\nThey are not used up\nand do not add energy."})
add({"type": "energyhill", "mode": "catalyst", "title": "Add a catalyst", "labels": {**HILL, "made": "It made it over the hill.", "back": "Not enough energy. It rolls back. Now add a catalyst and push again with the same energy.", "catalystOn": "Add a catalyst", "catalystOff": "Remove the catalyst", "lowered": "Same push, and now it makes it over. The catalyst lowered the hill. It did not add any energy."}})
# EXPLAIN: Screens 6 and 7
SAVE = {"save": "Save to my Portfolio", "saved": "Saved", "error": "That didn't save. Check your connection and try again."}
add({"type": "phase", "phase": "explain", "title": "Name the parts", "minutes": "10 min"})
add({"type": "termmatch", "title": "Match the term", "promptId": "chem-m7-match", "pairs": [
    {"term": "Reaction Rate", "meaning": "How fast a reaction happens"},
    {"term": "Collision Theory", "meaning": "Reactions happen when particles collide with enough energy and the right orientation"},
    {"term": "Activation Energy", "meaning": "The minimum energy needed to start a reaction"},
    {"term": "Catalyst", "meaning": "Lowers the energy barrier without being used up or adding energy"}],
    "labels": {"hint": "Tap a term, then tap its meaning.", "feedback": "Strong science language builds\nstrong understanding.", "wrong": "Not that one. Try another meaning.", **SAVE}})
add({"type": "scenariopick", "title": "Apply the words", "promptId": "chem-m7-scenario", "scenario": "A reaction became faster\nwhen the temperature increased\nand a catalyst was added.", "prompt": "Which ideas explain this?", "options": [
    {"label": "Energy", "correct": True, "why": "Higher temperature gives particles more energy, so more of them can get over the activation energy."},
    {"label": "Collisions", "correct": True, "why": "Hotter particles move faster, so they collide more often and harder. That is collision theory."},
    {"label": "Barrier", "correct": True, "why": "The barrier is the activation energy. The catalyst lowered it, so more collisions succeed."},
    {"label": "Catalyst", "correct": True, "why": "The catalyst opened an easier path. It was not used up and added no energy."}],
    "labels": {"check": "Check", "allRight": "All four. Each idea explains part of what happened.", "missed": "Look again. Every one of these ideas explains part of it.", **SAVE}})
add({"type": "vocab", "terms": [
    {"term": "Reaction rate", "meaning": "How fast a reaction happens."},
    {"term": "Collision theory", "meaning": "Reactions happen when particles collide with enough energy and the right orientation."},
    {"term": "Orientation", "meaning": "Which way the particles are facing when they hit."},
    {"term": "Activation energy", "meaning": "The minimum energy needed to start a reaction. The barrier from Module 6."},
    {"term": "Catalyst", "meaning": "Lowers the activation energy without being used up and without adding energy."},
    {"term": "Energy released", "meaning": "Energy that comes out as a reaction finishes. Not the same as activation energy."}]})
add({"type": "callout", "variant": "deeper", "layer": "explorer", "title": "Go deeper: why heat speeds up almost every reaction", "text": "In any group of particles, some move fast and some move slowly. Heating them doesn't change the activation energy, but it raises the share of particles fast enough to get over it. A catalyst works from the other side: it lowers the hill so more of the particles you already have can make it. Use both, like the scenario above, and a reaction can speed up a lot."})
# EXPRESS: Screen 8
add({"type": "phase", "phase": "express", "title": "Kemistry thread", "minutes": "5 min"})
add({"type": "toolmorph", "title": "Kemistry thread", "text": "Ancient chemists in **Kemet**\nused heat, materials, and tools\nto control reactions long before\nmodern laboratories existed.", "labels": {"then": "Kemet", "now": "Today", "pairs": "Choose a tool"}, "pairs": [
    {"then": {"icon": "blowpipe", "name": "Blowpipe and fire"}, "now": {"icon": "bunsen", "name": "Bunsen burner"}, "caption": "Metalworkers in Kemet blew air into the fire through long blowpipes, and later pumped foot bellows, to make it hot enough to melt metal. More air, more heat: they were controlling **energy**. A Bunsen burner mixes gas and air for the same reason."},
    {"then": {"icon": "crucible", "name": "Crucible"}, "now": {"icon": "furnace", "name": "Lab furnace"}, "caption": "In the tomb painting of Rekhmire you saw in Module 2, workers carry a crucible of molten metal from the fire. Labs still heat samples in crucibles, now inside electric furnaces."},
    {"then": {"icon": "balance", "name": "Balance scale"}, "now": {"icon": "digital_scale", "name": "Digital balance"}, "caption": "Kemet's balance scales weighed gold and other precious materials against stone weights. Measuring exact amounts is how chemists control **concentration** today, on digital balances."},
    {"then": {"icon": "mortar", "name": "Mortar and pestle"}, "now": {"icon": "mortar", "name": "Lab mortar and pestle"}, "caption": "Grinding minerals into fine powder for paint and eye makeup gave them more **surface area**, so they mixed and reacted faster (you tested surface area in Module 5). Some tools never needed to change: labs still use the mortar and pestle."}]})
# EMPOWER: Screen 9 (the CERN screen, used once: here, not again in Module 8)
add({"type": "phase", "phase": "empower", "title": "Power, Access & Big Science", "minutes": "10 min"})
add({"type": "image", "src": "/media/chemistry/m7/atlas-detector.webp", "alt": "The huge underground hall of the ATLAS experiment at CERN, lined with blue steel walkways and stairs, with the detector being assembled and a small group of visitors on a platform.", "caption": "The ATLAS hall at CERN in 2004, while the detector was being built. Particles smashed together in the Large Hadron Collider fly out into detectors like this one.", "credit": {"text": "ATLAS cavern, CERN, 2004. Photo by Nikolai Schwerg, CC BY-SA 3.0, via Wikimedia Commons.", "url": "https://commons.wikimedia.org/wiki/File:CERN_Atlas_Caverne.jpg"}})
add({"type": "paragraph", "text": "Some scientific tools are so large and expensive that only a few places in the world can build them.\n\nOne example is **CERN**, home of the **Large Hadron Collider (LHC)**, the world's biggest particle accelerator.\n\nScientists at CERN use powerful machines to smash tiny particles together at very high speeds to learn what matter is made of and how the universe works. It is collision theory at the biggest scale: particles must collide with enough energy, and the LHC gives them so much that their collisions can create new particles.\n\nBuilding and running these machines requires massive funding, advanced technology, and international cooperation."})
add({"type": "heading", "text": "Quick facts"})
add({"type": "list", "items": ["**Location:** Switzerland / France, near Geneva", "**Founded:** 1954", "**Countries involved:** 25 Member States, plus many other countries that take part", "**Cost:** Billions", "**Purpose:** Study particles & energy"]})
add({"type": "choicepoll", "title": "Who decides?", "prompt": "When science requires huge resources, who should help decide how it's used?", "promptId": "chem-m7-who-decides", "options": ["Governments", "Scientists", "Communities", "Everyone"], "responses": {
    "Governments": "Governments pay for most big science, so they often decide. At CERN, each Member State has one vote on the plans and the budget.",
    "Scientists": "Scientists know what the machines can and can't do, so their voice matters. They don't always decide who benefits.",
    "Communities": "Communities live with the results of science, good and bad. When they help decide, science is more likely to serve them.",
    "Everyone": "Big science is paid for by the public, so many people argue everyone should have a say. The challenge is how to include everyone fairly."},
    "writePrompt": "Why did you choose that answer?", "placeholder": "I chose... because..."})
add({"type": "choicepoll", "title": "Reflect", "prompt": "If powerful science tools were more accessible, what problems should they help solve first?", "promptId": "chem-m7-solve-first", "options": ["Health", "Environment", "Energy", "Education", "Technology"], "responses": {
    "Health": "Accelerators already help here: hospitals use smaller particle accelerators to treat cancer with radiation.",
    "Environment": "The same sensors, computers and materials built for big science can help track and protect air, water and land.",
    "Energy": "Big science pushes better magnets, batteries and new ways to make clean energy.",
    "Education": "When more people can learn this science, more communities can use it. The scientist below helped start a school to do exactly that.",
    "Technology": "The World Wide Web was invented at CERN in 1989 so scientists around the world could share information."},
    "writePrompt": "Why should that come first?", "placeholder": "It should come first because..."})
add({"type": "career", "role": "Particle physicist", "text": "A **particle physicist** studies the smallest pieces of matter and the forces between them, often by smashing particles together and studying what flies out. **Kétévi Assamagan** grew up in Togo, in West Africa, studied physics and chemistry at the University of Lomé, and earned a PhD in nuclear physics at the University of Virginia. He has worked on the ATLAS experiment at CERN since 1998 and is a physicist at Brookhaven National Laboratory. He was part of the ATLAS team that discovered the Higgs boson. Because so few African scientists were taking part in big experiments, he helped found the **African School of Fundamental Physics and Applications** in 2010, which trains young scientists from across Africa. Most particle physicists earn a PhD in physics."})
# CHECK: Screen 10
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Quick check", "promptId": "chem-m7-quick-check", "questions": [
    {"q": "What is activation energy?", "options": ["The energy released when a reaction ends", "The minimum energy needed to start a reaction", "The speed of a reaction", "A kind of catalyst"], "answer": 1, "explain": "Activation energy is the push a reaction needs to get started. Energy released is something different."},
    {"q": "According to collision theory, what do particles need to react?", "options": ["Only to be close together", "Enough energy and the right orientation", "A catalyst every time", "To be the same size"], "answer": 1, "explain": "They must collide hard enough, with the right parts touching."},
    {"q": "How does a catalyst speed up a reaction?", "options": ["It adds energy", "It gets used up", "It lowers the activation energy", "It makes particles bigger"], "answer": 2, "explain": "A catalyst opens an easier path with a lower hill. It adds no energy and isn't used up."},
    {"q": "Fireworks react in a split second and iron rusts over months. Which word describes that difference?", "options": ["Reaction rate", "Orientation", "Catalyst", "Products"], "answer": 0, "explain": "Reaction rate is how fast a reaction happens."}]})
add({"type": "reflection", "promptId": "chem-m7-final", "prompt": "How does having the right scientific language change the way you understand the world?", "placeholder": "Having the right words helps me..."})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Reaction rate is how fast. Collision theory says particles need enough energy and the right orientation. Activation energy is the hill they must climb. A catalyst lowers the hill without adding energy or getting used up."})
add({"type": "sources", "items": [
    {"label": "OpenStax, Chemistry 2e, 12.5 Collision Theory", "url": "https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory"},
    {"label": "OpenStax, Chemistry 2e, 12.7 Catalysis", "url": "https://openstax.org/books/chemistry-2e/pages/12-7-catalysis"},
    {"label": "CERN, Our Member States", "url": "https://home.cern/about/who-we-are/our-governance/member-states"},
    {"label": "Brookhaven National Laboratory, Kétévi Assamagan Pays it Forward", "url": "https://www.bnl.gov/newsroom/news.php?a=221121"},
    {"label": "American Physical Society, Kétévi A. Assamagan", "url": "https://aps.org/people/ketevi-assamagan"},
    {"label": "The Metropolitan Museum of Art, Nikare as a Scribe (48.67)", "url": "https://www.metmuseum.org/art/collection/search/543900"}]})
add({"type": "nextmodule", "text": "You have the words.\nNext, use them to build\nreal explanations.", "button": "Next Module"})

d = {"_status": "DRAFT 2026-12-11 (preview only; new copy awaiting Hero's approval)", "classSlug": "systems-of-change", "moduleOrder": 7, "title": "Naming the Science: Giving Language to What You've Seen", "whiteboard": None, "coverArt": "/media/chemistry/m7/atlas-detector.webp", "body": {"blocks": B}}
s = json.dumps(d, ensure_ascii=False, indent=2)
for bad in ["—", "–", "--"]:
    assert bad not in s, bad
assert not re.search(r"\bstudent", s, re.I), "student"
open("src/content/drafts/systems-of-change-m7.json", "w").write(s)
print(len(B), "blocks")
