"""Builds src/content/drafts/systems-of-change-m11.json (Chemistry Module 11,
Systems of Change: Capstone Challenge, badge Systems Translator). Module 11
exists only as a base44 spec; every spec screen 1 to 12 is kept, spec text
word for word except em dashes, which are reworded. Performance-based, not a
quiz (per the spec). Saves go to the Portfolio, never to the Make webhook;
no audio until parental consent is approved."""
import json
import re

PK = "chem-m11"
B = []
add = B.append

add({"type": "meta", "identity": "In this module you think like a **systems translator**: someone who reads a real system, finds the chemistry inside it, and designs a change that helps people.", "minutes": "About 60 minutes. You can work across more than one sitting.", "realWorld": "How would you use chemistry to change one real system for the better?", "softSkills": ["Mapping a system", "Designing a solution", "Explaining your thinking", "Judging your own work"], "career": "Climate scientist"})
# ENGAGE
add({"type": "phase", "phase": "engage", "title": "Your final challenge", "minutes": "5 min"})
add({"type": "image", "src": "/media/chemistry/m11/nilometer.webp", "alt": "Looking down into a deep stone well with stairs winding down its walls, arched niches, and a tall marked stone column standing in the middle.", "caption": "The nilometer on Roda Island in Cairo. The marked column in the middle measured how high the Nile's yearly flood rose. This one was built in 861 CE, long after Kemet, but nilometers go back to the time of the pharaohs. The flood height was used to plan farming and set taxes on crops: one careful measurement that steered a whole system. In this capstone you'll do the same kind of thinking: read a system, then design a change.", "credit": {"text": "Nilometer on Roda Island, Cairo. Photo by Baldiri, CC BY-SA 3.0, via Wikimedia Commons. Cropped for this page; this version shares the same license.", "url": "https://en.wikipedia.org/wiki/Nilometer"}})
# EXPLORE: Screens 1 to 7
add({"type": "phase", "phase": "explore", "title": "Build your project", "minutes": "35 min"})
add({"type": "capstonestudio", "title": "Capstone Challenge", "progressKey": PK, "promptId": "chem-m11-project",
     "intro": "You've explored how matter changes.\n\nYou've learned how reactions work.\n\nYou've seen how chemistry shapes systems.\n\nNow it's time to **apply** what you know.",
     "systems": [
         {"id": "food", "name": "Food", "icon": "food", "map": {
             "energy": "Heat from an oven or stove speeds up the reactions that cook food.",
             "concentration": "Lots of salt or sugar pulls water out of germs, so salted fish and jam last longer.",
             "catalysts": "Enzymes in yeast speed up the reactions that make bread rise.",
             "barriers": "Cold food spoils more slowly, because fewer particles have enough energy to get over the activation barrier."}},
         {"id": "water", "name": "Water", "icon": "water", "map": {
             "energy": "Boiling water gives germs more heat than they can survive.",
             "concentration": "Treatment plants measure exactly how much chlorine to add: enough to kill germs, little enough to be safe to drink.",
             "catalysts": "In slow sand filters, tiny living things in the sand use enzymes, nature's catalysts, to break down waste.",
             "barriers": "Cold water slows the germ-killing reactions, so disinfecting takes longer in winter."}},
         {"id": "energy", "name": "Energy", "icon": "battery", "map": {
             "energy": "Burning fuel releases the chemical energy stored inside it as heat.",
             "concentration": "A battery packs reacting chemicals tightly together; packing in more lets it store more energy.",
             "catalysts": "A car's catalytic converter uses metals like platinum to turn harmful exhaust gases into less harmful ones.",
             "barriers": "Fuel doesn't burn until a spark gives it enough energy to get over the activation barrier."}},
         {"id": "medicine", "name": "Medicine", "icon": "medicine", "map": {
             "energy": "Many medicines are kept cool, because heat speeds up the reactions that break them down.",
             "concentration": "A dose is about concentration: how much medicine is in your blood decides whether it helps or harms.",
             "catalysts": "Your body's enzymes are catalysts, and many medicines work by slowing or blocking one enzyme.",
             "barriers": "Sealed packages keep out air, light and moisture, so the reactions that break medicines down stay slow."}},
         {"id": "technology", "name": "Technology", "icon": "chip", "map": {
             "energy": "Turning quartz into silicon for chips takes a furnace at extremely high temperature.",
             "concentration": "Chips work because tiny, exact amounts of other elements are added to the silicon.",
             "catalysts": "Catalysts are used to make many of the plastics in phones and computers.",
             "barriers": "Coatings and sealed cases keep air and water from reacting with the parts inside a device."}}],
     "barriers": ["Cost", "Location", "Policy", "Education", "Infrastructure"],
     "predict": [{"id": "speed", "label": "Speed"}, {"id": "access", "label": "Access"}, {"id": "safety", "label": "Safety"}, {"id": "results", "label": "Results"}],
     "labels": {
         "progress": "Your capstone", "begin": "Begin Capstone", "choose": "Choose a real-world system to explore.", "continue": "Continue", "back": "Back a step",
         "mapPrompt": "Every system has moving parts.\nMap the chemistry inside your system.",
         "mapHint": "Drag each idea onto the part of the diagram where it is happening, or tap an idea and then tap the part. Barriers here means anything that slows or blocks a reaction, like the energy hill from Module 8.",
         "conceptsLabel": "Chemistry ideas", "concepts": {"energy": "Energy", "concentration": "Concentration", "catalysts": "Catalysts", "barriers": "Barriers"},
         "slot": "Which idea is this?", "notThere": "Not quite. Read that part again and try another idea.", "mapped": "Your system is mapped.",
         "toBarriers": "Identify Barriers", "barrierPrompt": "What limits access or effectiveness in this system?", "toDesign": "Design a Change",
         "designPrompt": "What change would you make\nto improve this system?",
         "change": "The change", "changePh": "I would...", "whyHelps": "Why it helps", "whyPh": "This helps because... (use your chemistry ideas)", "whoHelps": "Who it helps", "whoPh": "It helps... because...",
         "toPredict": "Predict the Impact",
         "predictPrompt": "How will your change affect:", "problem": "Problem", "improved": "Improved",
         "levels": {"better": "Better", "same": "About the same", "worse": "Worse"},
         "predictWhy": "Short explanation", "predictPh": "My change will make... better because... It might also...",
         "toArtifact": "Create Your Artifact",
         "artifactPrompt": "Show what you've learned.", "mapTitle": "My system map",
         "barriersLabel": "Barriers", "extraLabel": "Text explanation", "extraHint": "Your system map above is your visual. Add anything else you want your reader to know.",
         "extraPh": "In my project I...",
         "submit": "Submit Project", "submitted": "Submitted", "savedNote": "Your capstone is in your Portfolio.", "error": "That didn't save. Check your connection and try again."}})
# EXPLAIN: Screens 8 and 9
add({"type": "phase", "phase": "explain", "title": "Inspiration and rubric", "minutes": "8 min"})
add({"type": "callout", "variant": "remember", "title": "Example 1: Water system", "text": "Maps the chemicals used to clean water and checks each one. **Alum** makes tiny particles clump into bigger clumps called floc, so they can settle out and be filtered. Because alum gets used up, this scholar correctly says it is **not a catalyst**. Names **cost** as a barrier."})
add({"type": "callout", "variant": "remember", "title": "Example 2: Food system", "text": "Connects **preservatives** to shelf life and supply chain access: preservatives slow the reactions that spoil food, so food can travel farther and reach more people."})
add({"type": "paragraph", "text": "Your project doesn't have to be perfect.\nIt just needs to show your thinking."})
add({"type": "rubriccheck", "title": "Rubric", "progressKey": PK, "promptId": "chem-m11-rubric",
     "levels": ["Advanced", "Proficient", "Developing"],
     "rows": [
         {"skill": "Chemistry", "means": "You used science ideas correctly", "levels": ["Accurate and integrated", "Mostly accurate", "Misapplied"]},
         {"skill": "Systems", "means": "You showed how parts connect", "levels": ["Clear cause and effect", "Partial links", "Surface level"]},
         {"skill": "Design", "means": "Your solution makes sense", "levels": ["Feasible and justified", "Basic solution", "Vague"]},
         {"skill": "Communication", "means": "Your ideas are clear", "levels": ["Clear and organized", "Understandable", "Unclear"]}],
     "labels": {"skill": "Skill", "means": "What It Means", "selfCheck": "Check your own project. Be honest: this is how you grow.", "complete": "Complete Capstone", "completed": "Capstone complete", "error": "That didn't save. Check your connection and try again."}})
# EMPOWER: Screens 10 to 12
add({"type": "phase", "phase": "empower", "title": "Systems Translator", "minutes": "10 min"})
add({"type": "badgeunlock", "badge": "Systems Translator", "progressKey": PK, "promptId": "chem-m11-badge",
     "requires": [
         {"flag": "mapped", "label": "Map the chemistry in your system"},
         {"flag": "barriers", "label": "Identify the barriers"},
         {"flag": "designed", "label": "Design a change: what, why and who"},
         {"flag": "predicted", "label": "Predict the impact"},
         {"flag": "submitted", "label": "Submit your project"},
         {"flag": "reviewed", "label": "Check your work with the rubric"}],
     "labels": {"lockedTitle": "Systems Translator", "lockedIntro": "Finish your capstone to unlock this badge:", "unlocked": "Systems Translator Unlocked", "message": "You connected chemistry to real life\nand designed a meaningful solution.", "pinned": "Pinned to your Portfolio.", "error": "Your badge didn't save. Check your connection and reload this page."}})
add({"type": "career", "role": "Climate scientist", "text": "A **climate scientist** studies how the air, oceans, land and ice work together as one system, including the chemistry of gases like carbon dioxide that trap heat. **Warren M. Washington** was born in Portland, Oregon, in 1936. He earned degrees in physics and meteorology at Oregon State University and a PhD in meteorology at Penn State. At the National Center for Atmospheric Research, he and Akira Kasahara built one of the first computer models of Earth's atmosphere, and in the 1970s he helped model how rising greenhouse gases would change the climate. He advised five US presidents, chaired the National Science Board, and in 2010 received the National Medal of Science, honored for his models and for mentoring young scientists from many backgrounds. He died in 2024. He spent his life translating a whole planet's system into something people could understand and act on. Most climate scientists start with a college degree in physics, chemistry, math or atmospheric science."})
add({"type": "reflection", "promptId": "chem-m11-final", "prompt": "How has learning about systems and chemistry\nchanged how you see the world?", "placeholder": "Before this course I saw... Now I see..."})
add({"type": "coursecomplete", "label": "Course complete", "logo": "/media/campus/buildings/soveu-logo.webp",
     "text": "You explored science.\n\nYou built understanding.\n\nYou designed change.",
     "closing": "Keep learning.\nKeep questioning.\nKeep building."})
add({"type": "sources", "items": [
    {"label": "Wikipedia, Nilometer (Roda Island)", "url": "https://en.wikipedia.org/wiki/Nilometer"},
    {"label": "Britannica, Water supply system: coagulation and flocculation", "url": "https://www.britannica.com/technology/water-supply-system/Coagulation-and-flocculation"},
    {"label": "OpenStax, Chemistry 2e, 12.2 Factors Affecting Reaction Rates", "url": "https://openstax.org/books/chemistry-2e/pages/12-2-factors-affecting-reaction-rates"},
    {"label": "OpenStax, Chemistry 2e, 12.7 Catalysis", "url": "https://openstax.org/books/chemistry-2e/pages/12-7-catalysis"},
    {"label": "NCAR/UCAR Archives, A Short Biography of Warren M. Washington", "url": "https://www.archives.ucar.edu/exhibits/washington/bio"},
    {"label": "Oregon Encyclopedia, Warren Morton Washington (1936 to 2024)", "url": "https://oregonencyclopedia.org/articles/washington-warren"},
    {"label": "Physics Today, Warren Washington", "url": "https://physicstoday.aip.org/news/warren-washington"}]})

d = {"_status": "DRAFT 2026-12-11 (preview only; copy approved by Hero 2026-12-11)", "classSlug": "systems-of-change", "moduleOrder": 11, "title": "Systems of Change: Capstone Challenge", "whiteboard": None, "coverArt": "/media/chemistry/m11/nilometer-cover.webp", "body": {"blocks": B}}
s = json.dumps(d, ensure_ascii=False, indent=2)
for bad in ["—", "–", "--"]:
    assert bad not in s, bad
assert not re.search(r"\bstudent", s, re.I), "student"
open("src/content/drafts/systems-of-change-m11.json", "w").write(s)
print(len(B), "blocks")
