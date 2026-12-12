"""Builds src/content/drafts/systems-of-change-m9.json (Chemistry Module 9,
Design the Reaction: Engineering Change with Chemistry, badge: Rate
Architect). Module 9 exists only as a base44 spec (no finished base44
module); every spec screen 1 to 10 is kept. Spec em dashes are reworded."""
import json
import re

PK = "chem-m9"
SAVE = {"save": "Save to my Portfolio", "saved": "Saved", "error": "That didn't save. Check your connection and try again."}
B = []
add = B.append

add({"type": "meta", "identity": "In this module you think like a **chemical engineer**: someone who designs reactions that are fast, safe and worth what they cost.", "minutes": "About 45 minutes. Explorer adds 10 minutes.", "realWorld": "If you could control a reaction, what would you change first, and what would it cost you?", "softSkills": ["Making trade-offs", "Testing and adjusting", "Explaining design choices"], "career": "Chemical engineer"})
# ENGAGE
add({"type": "phase", "phase": "engage", "title": "You're the engineer", "minutes": "5 min"})
add({"type": "image", "src": "/media/chemistry/m9/william-hippo.webp", "alt": "A small bright blue hippopotamus figure standing on four legs, its body painted with dark lotus flowers and leaves.", "caption": "This blue hippo was made almost 4,000 years ago in Ancient Kemet (modern-day Egypt), in the Middle Kingdom. It is faience, made from ground quartz. Its makers got that glowing blue by designing a reaction in a hot kiln, and by the end of this module you will see how. Today, people call it “William.”", "credit": {"text": "Hippopotamus (“William”), about 1961 to 1878 BCE, from the tomb of the steward Senbi at Meir. The Metropolitan Museum of Art (17.9.1). Open Access.", "url": "https://www.metmuseum.org/art/collection/search/544227"}})
add({"type": "reflection", "promptId": "chem-m9-prediction", "prompt": "**Before you start:** if you had to make a reaction faster, what would you change first? Why?", "placeholder": "I would change... because..."})
# EXPLORE: Screens 1 to 5
add({"type": "phase", "phase": "explore", "title": "Design the reaction", "minutes": "15 min"})
for _b in [{"type": "paragraph", "text": "**How to design your reaction**"}, {"type": "list", "ordered": True, "items": ["Tap **Start Designing**.", "Set the four controls: **temperature**, **concentration**, **surface area** (lumps or powder) and **catalyst** (off or on).", "Watch your **design budget**. Each step up in temperature or concentration costs 1. Powder or a catalyst costs 2. You can't go over the budget, so choose what matters most.", "Check the **safety meter**. High heat plus high concentration turns it red.", "Tap **Run Reaction** and watch the timer. Remember your time.", "Tap **What Slowed It Down?** and choose the biggest limit on your design.", "Tap **Adjust Design**. Change one control at a time, then run again."]}, {"type": "paragraph", "text": "**Your goal:** beat your first time with a reaction that stays on budget and out of the red."}]:
    add(_b)
add({"type": "reactiondesigner", "title": "Design panel", "progressKey": PK,
     "intro": ["You've learned how reactions work.\nNow it's time to design one.", "Engineers don't guess.\nThey test, adjust, and explain."],
     "labels": {
         "start": "Start Designing", "temperature": "Temperature", "concentration": "Concentration", "surface": "Surface area", "catalyst": "Catalyst",
         "low": "Low", "high": "High", "lumps": "Lumps", "powder": "Powder", "off": "Off", "on": "On",
         "budget": "Design budget", "budgetUsed": "{n} of {max} used",
         "rule": "You cannot max all controls at once.\nReal design requires trade-offs. Each step of temperature or concentration costs 1. Powder or a catalyst costs 2.",
         "overBudget": "Over budget. Turn something down before you run.",
         "safety": "Safety", "safeCalm": "Controlled", "safeWatch": "Watch it", "safeRisky": "Too risky",
         "safetyNote": "High heat plus high concentration is hard to control.",
         "run": "Run Reaction", "meter": "Reaction speed meter", "timer": "Timer", "seconds": "seconds",
         "completed": "Your reaction completed in {time} seconds.",
         "riskyRun": "Your safety meter was in the red for this run. Keep that in mind when you adjust.",
         "whatSlowed": "What Slowed It Down?",
         "limitPrompt": "What was slowing your reaction the most?",
         "adjust": "Adjust Design",
         "better": "You changed the system,\nand the outcome changed too.",
         "fastButRisky": "Faster, but too risky.\nFind a design that is fast and safe.",
         "notFaster": "Not faster yet.\nLook at what was limiting you and try again.",
         "compare": "First design: {a} seconds. New design: {b} seconds."},
     "limits": [
         {"id": "energy", "label": "Not enough energy", "icon": "battery", "yes": "**Yes.** Your particles were moving slowly, so few collisions had enough energy to get over the barrier. More heat gives more of them enough energy.", "no": "Energy matters, but it isn't the biggest limit in this design. Look at your panel again."},
         {"id": "collisions", "label": "Not enough collisions", "icon": "particles", "yes": "**Yes.** Particles weren't meeting often enough. Higher concentration, or powder instead of lumps, means more collisions every second.", "no": "Collisions matter, but they aren't the biggest limit in this design. Look at your panel again."},
         {"id": "orientation", "label": "Wrong orientation", "icon": "arrows", "yes": "", "no": "Wrong orientation is real: some collisions always hit at the wrong angle. But nothing on your panel can aim particles. Look for the limit your design can change."},
         {"id": "catalyst", "label": "No catalyst", "icon": "molecule", "yes": "**Yes.** Without a catalyst the barrier stays high. A catalyst lowers it, so more collisions have enough energy to react.", "no": "A catalyst can help, but it isn't the biggest limit in this design. Look at your panel again."}]})
add({"type": "callout", "variant": "deeper", "layer": "explorer", "title": "Go deeper: limiting factor or rate-limiting step?", "text": "On your panel you looked for the **limiting factor**: the condition holding your design back the most. Chemists also use the phrase **rate-limiting step** for something more exact. Many reactions happen in several small steps, and the slowest step sets the speed of the whole reaction, the way the slowest person in a line sets how fast the line moves. Engineers test **one change at a time** so they know which change made the difference. Try it: change only one control, run, and compare."})
# EXPLAIN: Screens 6 to 9
add({"type": "phase", "phase": "explain", "title": "Justify your design", "minutes": "10 min"})
add({"type": "explainbuilder", "title": "Justify your choices", "promptId": "chem-m9-justify", "progressKey": PK,
     "prompt": "Explain how you made\nyour reaction faster.\nUse at least two of these ideas:",
     "ideas": [
         {"name": "Energy", "words": ["energy", "heat", "hot", "warm", "temperature"]},
         {"name": "Collisions", "words": ["collid", "collision", "hit", "bump", "concentration", "surface", "powder", "crowd"]},
         {"name": "Barrier", "words": ["barrier", "activation", "hill"]},
         {"name": "Catalyst", "words": ["catalyst", "enzyme"]}],
     "hint": "Example: “I increased the temperature so particles had more energy to overcome the barrier, and I added a catalyst to lower the barrier.”",
     "labels": {"showHint": "Show an example", "placeholder": "I made my reaction faster by... because...", "submit": "Submit Design", "found": "Ideas you used", "strong": "Strong design!\nYou used scientific reasoning.", "retry": "Try again using\nenergy, collisions, or barriers.", "tooShort": "You named the ideas. Now connect them in a full sentence that explains your design.", **SAVE}})
add({"type": "safetyshield", "label": "Safety and balance", "text": "Good design is not just fast.\nIt's also safe, controlled, and balanced.\n\nEngineers think about risk,\nnot just speed."})
add({"type": "callout", "variant": "remember", "title": "Speed without the danger", "text": "Look back at your safety meter. Turning up heat and concentration together makes a reaction fast, but hard to control. A catalyst or a powder can speed things up without pushing the heat higher. That is the kind of trade-off engineers make every day."})
add({"type": "badgeunlock", "badge": "Rate Architect", "progressKey": PK, "promptId": "chem-m9-badge",
     "requires": [{"flag": "limiting", "label": "Find what was limiting your first design"}, {"flag": "optimized", "label": "Build a faster design that stays in budget and safe"}, {"flag": "explained", "label": "Explain your design using at least two ideas"}],
     "labels": {"lockedTitle": "Rate Architect", "lockedIntro": "Finish these steps to unlock this badge:", "unlocked": "Rate Architect Unlocked", "message": "You engineered a reaction using\nscience, not luck.", "pinned": "Pinned to your Portfolio.", "error": "Your badge didn't save. Check your connection and reload this page."}})
add({"type": "vocab", "terms": [
    {"term": "Limiting factor", "meaning": "The condition holding a reaction's speed back the most."},
    {"term": "Rate-limiting step", "meaning": "The slowest step inside a reaction that happens in several steps. It sets the speed of the whole reaction."},
    {"term": "Trade-off", "meaning": "Giving up some of one thing to get more of another."},
    {"term": "Optimize", "meaning": "Adjust a design until it works as well as it can within its limits."},
    {"term": "Concentration", "meaning": "How many particles are packed into a space."},
    {"term": "Surface area", "meaning": "How much of a solid is exposed for particles to hit. Powder has much more than one lump."},
    {"term": "Flux", "meaning": "A substance added to help other materials melt and react at a lower temperature. It becomes part of the product."}]})
# EXPRESS: Kemistry thread
add({"type": "phase", "phase": "express", "title": "Kemistry thread: designing blue", "minutes": "8 min"})
add({"type": "paragraph", "text": "Faience makers in **Kemet** were designing a reaction. They ground quartz into a fine powder and mixed in an alkaline salt, either **natron** or plant ash, with a little lime and copper for the blue. In the heat of the kiln, the alkali worked as a **flux** and the lime as a stabilizer. Together they reacted with the quartz to form a shining glaze on the surface."})
add({"type": "callout", "variant": "remember", "title": "Science check: is the flux a catalyst?", "text": "No. A catalyst comes out of a reaction unchanged. The flux reacts and becomes part of the glaze itself, so it is an ingredient in the recipe, not a catalyst. Grinding the quartz to powder is a control you know, though: more surface area means more places for the reaction to happen."})
add({"type": "reflection", "promptId": "chem-m9-faience", "prompt": "Which controls from your design panel did faience makers use? Explain one of them like an engineer.", "placeholder": "Faience makers controlled... This made the reaction... because..."})
# EMPOWER: Screen 10
add({"type": "phase", "phase": "empower", "title": "Engineers of change", "minutes": "5 min"})
add({"type": "career", "role": "Chemical engineer", "text": "A **chemical engineer** designs the processes that turn raw materials into useful products, safely and without harming people or the environment. **Lilia Abron** was born in Memphis, Tennessee, in 1945, and earned a master's degree at Washington University in St. Louis. In 1972 she earned a PhD in chemical engineering at the University of Iowa, studying how thin nylon fiber filters can pull the pesticides DDT and aldrin out of water. She is widely recognized as the first African American woman to earn a PhD in chemical engineering. Sources differ here: Jennie Patrick, who earned her doctorate at MIT in 1979, is also often called the first. In 1978 Abron founded PEER Consultants, an environmental engineering firm that works on clean water and wastewater, and later PEER Africa, which helps build sustainable homes and communities in South Africa. Most chemical engineers start with a college degree in chemical engineering."})
add({"type": "reflection", "promptId": "chem-m9-final", "prompt": "How did designing your own reaction\nchange the way you think about chemistry?", "placeholder": "Designing my own reaction showed me..."})
# CHECK
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Quick check", "promptId": "chem-m9-quick-check", "questions": [
    {"q": "Why couldn't you max every control at once?", "options": ["The panel was broken", "Real designs have limits, so engineers make trade-offs", "Maxing everything makes reactions slower", "Catalysts aren't allowed"], "answer": 1, "explain": "Every choice costs something: energy, money, materials or safety. Good design balances them."},
    {"q": "Why does a powder react faster than one big lump of the same solid?", "options": ["Powder is hotter", "Powder has more surface area, so more collisions", "Powder is a catalyst", "Powder adds energy"], "answer": 1, "explain": "More exposed surface means particles hit it more often."},
    {"q": "Your design is fast, but the safety meter is in the red. What would an engineer do?", "options": ["Ship it anyway", "Turn everything up even more", "Redesign it, for example with a catalyst instead of extra heat", "Stop testing"], "answer": 2, "explain": "Fast and safe beats fast and dangerous. A catalyst can add speed without more heat."},
    {"q": "Was the flux in Kemet's faience a catalyst?", "options": ["Yes, because it helped the reaction", "No, because it became part of the glaze", "Yes, because it was natron", "No, because it slowed the reaction"], "answer": 1, "explain": "A catalyst comes out unchanged. The flux reacted and became part of the glaze."}]})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Engineers design reactions by testing, adjusting and explaining. Find the **limiting factor** first, change one thing at a time, and balance speed with safety and cost."})
add({"type": "sources", "items": [
    {"label": "OpenStax, Chemistry 2e, 12.2 Factors Affecting Reaction Rates", "url": "https://openstax.org/books/chemistry-2e/pages/12-2-factors-affecting-reaction-rates"},
    {"label": "OpenStax, Chemistry 2e, 12.6 Reaction Mechanisms", "url": "https://openstax.org/books/chemistry-2e/pages/12-6-reaction-mechanisms"},
    {"label": "OpenStax, Chemistry 2e, 12.7 Catalysis", "url": "https://openstax.org/books/chemistry-2e/pages/12-7-catalysis"},
    {"label": "The Metropolitan Museum of Art, Egyptian Faience: Technology and Production", "url": "https://www.metmuseum.org/essays/egyptian-faience-technology-and-production"},
    {"label": "The Metropolitan Museum of Art, Hippopotamus (“William”)", "url": "https://www.metmuseum.org/art/collection/search/544227"},
    {"label": "University of Iowa College of Engineering, Lilia A. Abron", "url": "https://engineering.uiowa.edu/alumni-and-friends/alumni-awards/distinguished-engineering-alumni-academy-members/lilia-abron"},
    {"label": "Washington University in St. Louis, Engineering Better Lives for Others", "url": "https://source.washu.edu/2011/10/engineering-better-lives-for-others/"},
    {"label": "MIT Black History, Oral history of Jennie R. Patrick", "url": "https://www.blackhistory.mit.edu/index.php/publications/oral-history-jennie-r-patrick-2006"}]})
add({"type": "nextmodule", "text": "You can design change.\nNext, ask who controls it.", "button": "Next Module"})

d = {"_status": "DRAFT 2026-12-11 (preview only; copy approved by Hero 2026-12-11)", "classSlug": "systems-of-change", "moduleOrder": 9, "title": "Design the Reaction: Engineering Change with Chemistry", "whiteboard": None, "coverArt": "/media/chemistry/m9/william-hippo-cover.webp", "body": {"blocks": B}}
s = json.dumps(d, ensure_ascii=False, indent=2)
for bad in ["—", "–", "--"]:
    assert bad not in s, bad
assert not re.search(r"\bstudent", s, re.I), "student"
open("src/content/drafts/systems-of-change-m9.json", "w").write(s)
print(len(B), "blocks")
