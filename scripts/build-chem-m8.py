"""Builds src/content/drafts/systems-of-change-m8.json (Chemistry Module 8,
Build the Meaning, badge: Collision Thinker). Base44 screens 1 to 10 kept;
the CERN block in Screen 9 is the one used once in Module 7 (standing
decision), so here it points back to Module 7 and keeps Screen 9's Kemistry
thread. Science fix: "catalyst present" is not automatically effective."""
import json
import re

PK = "chem-m8"  # progress key shared by the sort, the explanation and the badge
SAVE = {"save": "Save to my Portfolio", "saved": "Saved", "error": "That didn't save. Check your connection and try again."}
HILL = {"energy": "How much energy you give the particle", "push": "Push it", "reactants": "Reactants", "products": "Products", "ea": "Activation energy", "released": "Energy released"}

B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **research chemist**: someone who explains why reactions happen, and backs every explanation with evidence.", "minutes": "About 45 minutes. Explorer adds 10 minutes.", "realWorld": "What is the difference between seeing something happen and explaining why it happened?", "softSkills": ["Explaining with evidence", "Sorting what works from what doesn't", "Trusting evidence over authority"], "career": "Research chemist"})
# ENGAGE: Screen 1
add({"type": "phase", "phase": "engage", "title": "What does it mean to explain?", "minutes": "8 min"})
add({"type": "collisionlab", "autoplay": "right", "caption": "Observing change is one thing.\nExplaining why it happens\nis real science."})
add({"type": "image", "src": "/media/chemistry/m8/bubble-chamber.webp", "alt": "A black and white bubble chamber photo full of straight, curving and spiraling white particle tracks, beside a hand drawing that traces each track and labels it with its particle's symbol.", "caption": "A real collision, recorded in a liquid hydrogen bubble chamber. A fast particle called a pion came in from the bottom and collided with a proton in the hydrogen. New particles came out, and each charged one left a trail of tiny bubbles. The drawing on the right traces and names each track. Scientists explain events like this with the same ideas you will use today.", "credit": {"text": "Liquid hydrogen bubble chamber photograph. U.S. Department of Energy, public domain, via Wikimedia Commons.", "url": "https://commons.wikimedia.org/wiki/File:HD.6D.635_(12000265314).jpg"}})
add({"type": "reflection", "promptId": "chem-m8-prediction", "prompt": "**Before you start:** what is the difference between saying *what* happened and explaining *why* it happened?", "placeholder": "Saying what happened is... Explaining why is..."})
# EXPLORE: Screens 2 to 5
add({"type": "phase", "phase": "explore", "title": "Build the meaning", "minutes": "15 min"})
add({"type": "paragraph", "text": "When reactions happen faster or slower,\nscientists look for three main ideas:"})
add({"type": "ideatrio", "label": "Energy, collisions and barriers", "items": [
    {"icon": "idea_energy", "name": "Energy", "line": "Enough to get over the hill?"},
    {"icon": "idea_collision", "name": "Collisions", "line": "How often, and at what angle?"},
    {"icon": "idea_barrier", "name": "Barriers", "line": "How high is the hill?"}]})
add({"type": "collisionsort", "title": "Effective or ineffective?", "promptId": "chem-m8-sort", "progressKey": PK,
     "bins": {"effective": "Effective Collision", "ineffective": "Ineffective Collision"},
     "items": [
         {"id": "a", "text": "High energy + correct angle", "answer": "effective", "why": "Enough energy to get over the barrier, and the right parts touch. This collision reacts."},
         {"id": "b", "text": "Low energy + wrong angle", "answer": "ineffective", "why": "Two problems at once: not enough energy, and the wrong parts touch."},
         {"id": "c", "text": "Catalyst present + correct angle + enough energy for the lowered barrier", "answer": "effective", "why": "The catalyst lowered the barrier, and this collision had enough energy and the right angle to get over it."},
         {"id": "d", "text": "Catalyst present + wrong angle", "answer": "ineffective", "why": "**Science check:** a catalyst lowers the barrier, but it can't fix a bad angle. A catalyst being there does not make every collision work."},
         {"id": "e", "text": "No catalyst + high barrier + low energy", "answer": "ineffective", "why": "The barrier is high and this collision is too weak to get over it."},
         {"id": "f", "text": "No catalyst + high barrier + very high energy + correct angle", "answer": "effective", "why": "Catalysts help, but they aren't required. With enough energy and the right angle, particles can get over even a high barrier."}],
     "labels": {"hint": "Drag each card into a box, or tap a card and then tap a box.", "check": "Check my sort", "tryAgain": "{n} of {total} are right. Move the red ones and check again.", "feedback": "Only some collisions lead to reactions.", **SAVE}})
add({"type": "paragraph", "text": "Every reaction needs a\nminimum amount of energy\nto begin.\n\nThis is called the\n**activation energy**."})
add({"type": "energyhill", "mode": "activation", "title": "Energy and the activation barrier", "labels": {**HILL, "made": "It made it over the hill. The reaction happens, and energy is released as it rolls down to the products.", "back": "Not enough energy. It climbs partway and rolls back. No reaction."}})
add({"type": "callout", "variant": "remember", "title": "Key clarification", "text": "Activation energy is not the same\nas the energy released."})
add({"type": "paragraph", "text": "**Catalysts** make reactions easier\nby lowering the energy barrier.\n\nThey are not used up\nand do not add energy."})
add({"type": "energyhill", "mode": "catalyst", "title": "Catalysts explained", "labels": {**HILL, "made": "It made it over the hill.", "back": "Not enough energy. It rolls back. Now add a catalyst and push again with the same energy.", "catalystOn": "Add a catalyst", "catalystOff": "Remove the catalyst", "lowered": "Same push, and now it makes it over. The catalyst lowered the hill. It did not add any energy."}})
# EXPLAIN: Screens 6 to 8
add({"type": "phase", "phase": "explain", "title": "Build an explanation", "minutes": "10 min"})
add({"type": "explainbuilder", "title": "Construct your explanation", "promptId": "chem-m8-explanation", "progressKey": PK,
     "prompt": "A reaction became faster.\nExplain why using at least\ntwo of these ideas:",
     "ideas": [
         {"name": "Energy", "words": ["energy", "heat", "hot", "warm", "temperature"]},
         {"name": "Collisions", "words": ["collid", "collision", "hit", "bump", "crash"]},
         {"name": "Barriers", "words": ["barrier", "activation", "hill"]},
         {"name": "Catalyst", "words": ["catalyst", "enzyme"]}],
     "hint": "Example: “The reaction was faster because the temperature increased, giving particles more energy to overcome the barrier.”",
     "labels": {"showHint": "Show an example", "placeholder": "The reaction was faster because...", "submit": "Submit Explanation", "found": "Ideas you used", "strong": "Strong explanation!\nYou used scientific reasoning.", "retry": "Try again using\nenergy, collisions, or barriers.", "tooShort": "You named the ideas. Now connect them in a full sentence that explains why.", **SAVE}})
add({"type": "badgeunlock", "badge": "Collision Thinker", "progressKey": PK, "promptId": "chem-m8-badge",
     "requires": [{"flag": "sorted", "label": "Sort every collision correctly"}, {"flag": "explained", "label": "Write a strong explanation that uses two ideas"}],
     "labels": {"lockedTitle": "Collision Thinker", "lockedIntro": "Finish both steps to unlock this badge:", "unlocked": "Collision Thinker Unlocked", "message": "You explained change\nusing real science.", "pinned": "Pinned to your Portfolio.", "error": "Your badge didn't save. Check your connection and reload this page."}})
add({"type": "vocab", "terms": [
    {"term": "Effective collision", "meaning": "A collision with enough energy and the right angle to cause a reaction."},
    {"term": "Ineffective collision", "meaning": "A collision that bounces apart without reacting."},
    {"term": "Activation energy", "meaning": "The minimum energy needed to start a reaction."},
    {"term": "Catalyst", "meaning": "Lowers the activation energy without being used up and without adding energy."},
    {"term": "Explanation", "meaning": "Telling why something happened, using science ideas."},
    {"term": "Evidence", "meaning": "What you observe or measure that supports an explanation."}]})
add({"type": "callout", "variant": "deeper", "layer": "explorer", "title": "Go deeper: claim, evidence, reasoning", "text": "Scientists often build an explanation in three parts. **Claim:** what happened (the reaction got faster). **Evidence:** what you observed or measured (it finished in half the time when heated). **Reasoning:** the science that connects them (heat gave more particles enough energy to get over the activation energy, so more collisions were effective). Try writing your explanation again in those three parts."})
# EXPRESS: Screen 9 (Elaborate)
add({"type": "phase", "phase": "express", "title": "Apply your thinking", "minutes": "7 min"})
add({"type": "paragraph", "text": "In Module 7 you explored **Power, Access & Big Science** at CERN, where scientists explain collisions between particles far smaller than atoms, using the same ideas you used today: energy, collisions and barriers. The questions you answered there about who decides and what to solve first still matter here."})
add({"type": "paragraph", "text": "**Kemistry thread**\n\nAncient chemists in **Kemet** also used advanced tools for their time, to preserve life, build materials, and shape society.\n\nDifferent era.\nSame curiosity."})
add({"type": "callout", "variant": "remember", "title": "Explain it: preserving with natron", "text": "Embalmers in Kemet dried the body using **natron**, a natural salt found near salt lakes that they called *netjry*, divine salt. Removing all the moisture left a dried form that would not easily decay. Decay is a set of chemical reactions, and many of them are carried out by living things that need water. Take the water away and those reactions slow almost to a stop."})
add({"type": "reflection", "promptId": "chem-m8-natron", "prompt": "**Explain like a scientist.** Why did drying with natron slow down decay? Use at least two ideas from today.", "placeholder": "Natron slowed decay because..."})
# EMPOWER: Screen 10
add({"type": "phase", "phase": "empower", "title": "Explanations and decisions", "minutes": "5 min"})
add({"type": "career", "role": "Research chemist", "text": "A **research chemist** asks why reactions happen, tests explanations with evidence, and uses what they learn to make useful things like medicines. **Percy Julian** was born in 1899 in Montgomery, Alabama, the grandson of people who had been enslaved. In 1935 he and Josef Pikl made physostigmine, a medicine first found in the Calabar bean of West Africa that is still used to treat glaucoma. A famous chemist had published a different result. Julian trusted his evidence, published his own, and was proven right. Even so, DePauw University would not give him a permanent teaching job. He went on to make medicines like cortisone from soybeans affordable for millions of people, and he held more than 130 patents. Most research chemists start with a college degree in chemistry, and many go on to a PhD."})
add({"type": "reflection", "promptId": "chem-m8-final", "prompt": "How can scientific explanations\nhelp people make better decisions?", "placeholder": "Scientific explanations help people decide... because..."})
# CHECK
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Quick check", "promptId": "chem-m8-quick-check", "questions": [
    {"q": "Which collision is most likely to be effective?", "options": ["Low energy, right angle", "High energy, wrong angle", "Enough energy and the right angle", "Any collision, as long as a catalyst is there"], "answer": 2, "explain": "A reaction needs both: enough energy to get over the barrier and the right parts touching."},
    {"q": "A catalyst is present, but the particles hit at the wrong angle. What happens?", "options": ["They react anyway", "The collision is ineffective", "The catalyst adds energy", "The catalyst is used up"], "answer": 1, "explain": "A catalyst lowers the barrier, but it can't fix a bad angle."},
    {"q": "What makes an explanation scientific?", "options": ["It sounds confident", "A famous scientist said it", "It uses evidence and science ideas to show why something happened", "It is very long"], "answer": 2, "explain": "Percy Julian's explanation beat a famous chemist's because his evidence was stronger."},
    {"q": "Why did drying with natron slow decay?", "options": ["It added energy", "It removed the water that the reactions of decay need", "It was a catalyst", "It made particles collide more"], "answer": 1, "explain": "Without water, the reactions of decay slow almost to a stop."}]})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Only some collisions lead to reactions: they need enough energy and the right angle. A catalyst lowers the barrier but can't fix a bad angle. A strong explanation uses science ideas and evidence to show **why**."})
add({"type": "sources", "items": [
    {"label": "OpenStax, Chemistry 2e, 12.5 Collision Theory", "url": "https://openstax.org/books/chemistry-2e/pages/12-5-collision-theory"},
    {"label": "OpenStax, Chemistry 2e, 12.7 Catalysis", "url": "https://openstax.org/books/chemistry-2e/pages/12-7-catalysis"},
    {"label": "American Chemical Society, Percy L. Julian and the Synthesis of Physostigmine", "url": "https://acs.org/education/whatischemistry/landmarks/julian.html"},
    {"label": "PBS NOVA, Who Was Percy Julian?", "url": "https://www.pbs.org/wgbh/nova/julian/lrk-whowasjulian.html"},
    {"label": "USPTO, Surmounting the Insurmountable (Percy Julian)", "url": "https://www.uspto.gov/learning-and-resources/journeys-innovation/historical-stories/surmounting-insurmountable"},
    {"label": "Smithsonian, Egyptian Mummies", "url": "https://www.si.edu/spotlight/ancient-egypt/mummies"},
    {"label": "National Geographic, How to Make a Mummy in 70 Days or Less", "url": "https://www.nationalgeographic.com/history/history-magazine/article/egyptian-mummification-technique-process-purpose"}]})
add({"type": "nextmodule", "text": "You can explain change.\nNext, design it.", "button": "Next Module"})

d = {"_status": "LIVE 2026-12-11 (copy approved by Hero)", "classSlug": "systems-of-change", "moduleOrder": 8, "title": "Build the Meaning: From Observation to Explanation", "whiteboard": None, "coverArt": "/media/chemistry/m8/bubble-chamber-cover.webp", "body": {"blocks": B}}
s = json.dumps(d, ensure_ascii=False, indent=2)
for bad in ["—", "–", "--"]:
    assert bad not in s, bad
assert not re.search(r"\bstudent", s, re.I), "student"
open("src/content/drafts/systems-of-change-m8.json", "w").write(s)
print(len(B), "blocks")
