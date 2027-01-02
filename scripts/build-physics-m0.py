"""Builds the Physics and Engineering class, Module 0 draft (What Is Science, and Who Gets to Define It?)
from the approved draft in claude/soveu-physics-module-0-draft.md (Hero approved the copy 2026-12-30).
Writes src/content/drafts/physics-and-engineering-m0.json.
Held out on purpose: the "He Built a Time Machine" case file (waiting on the creator's reply)."""
import json
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from mag import magazine
import re

SLUG = "physics-and-engineering"
LAYERS = {"foundations": "Core", "explorer": "Explore Further", "foundationsHint": "The main ideas, with lots of visuals", "explorerHint": "More detail and harder questions"}
PROSE = {"paragraph", "deepdive", "callout", "career", "meta", "vocab", "quiz", "sources", "reflection"}


def plain(x):
    if isinstance(x, str):
        return x.replace("**", "")
    if isinstance(x, list):
        return [plain(i) for i in x]
    if isinstance(x, dict):
        return {k: plain(v) for k, v in x.items()}
    return x


def write(order, title, cover, blocks, status):
    blocks = magazine(blocks, 'Issue 00 · Physics and Engineering', 'What is science?')
    blocks = [b if b["type"] in PROSE else plain(b) for b in blocks]
    d = {"_status": status, "classSlug": SLUG, "moduleOrder": order, "title": title, "whiteboard": None, "coverArt": cover,
         "body": {"showLayerToggle": True, "layerLabels": LAYERS, "blocks": blocks}}
    s = json.dumps(d, ensure_ascii=False, indent=2)
    for bad in ["—", "–", "--"]:
        assert bad not in s, (order, bad)
    assert not re.search(r"\bstudent", s, re.I), "student"
    assert "food pyramid" not in s.lower() and "myplate" not in s.lower() and "dairy" not in s.lower()
    assert "pk.eyJ" not in s and "hook.us2.make.com" not in s
    assert "vault" not in s.lower(), "say Portfolio"
    open(f"src/content/drafts/{SLUG}-m{order}.json", "w").write(s)
    print(f"m{order}:", len(blocks), "blocks")


B = []
add = B.append

add({"type": "parallaxcover", "src": "/media/physics/covers/physics-00-full.webp", "alt": "A young scholar holds up a glass prism. A thin beam of light splits into a spectrum across her coat, inside a glowing ring against a field of stars.",
     "caption": "AI-assisted art by SoveU, made with Midjourney. An imagined scholar testing light with a prism. Art, not a record.",
     "hotspots": [
         {"x": 0.25, "y": 0.27, "label": "Prism", "title": "A prism bends light", "text": "White light is a mix of colors. A prism bends each color by a different amount, so the light spreads into a spectrum. People learned this by testing it, again and again, and writing down what happened."},
         {"x": 0.66, "y": 0.70, "label": "Star\ncoat", "title": "Who draws the sky?", "text": "Constellations are patterns that people chose to see in the stars. Peoples around the world drew different ones, and tracked the sky to plan farming, sailing and calendars. Whose sky maps get taught is part of this module."}]})
add({"type": "meta", "identity": "Today you think like a **systems explorer**: someone who asks how things work, checks the evidence, and sees how the parts connect.",
     "minutes": "About 50 minutes. Explore Further adds 15 minutes.",
     "realWorld": "How do we know something is true, and who gets to say?",
     "softSkills": ["Critical thinking", "Curiosity", "Fair testing"],
     "career": "Physicist or engineer, featuring Katherine Johnson"})
add({"type": "callout", "variant": "ritual", "title": "Learn your way",
     "text": "Use your device's read aloud, make the text bigger, or turn on reduced motion in your settings. You can switch between Core and Explore Further at the top any time."})

# ------------------------------------------------------------ engage
add({"type": "phase", "phase": "engage", "minutes": "6 min", "title": "How do we know?"})
add({"type": "editorial", "layout": "wrap", "src": "/media/physics/m0/sirius-hubble.webp",
     "alt": "A Hubble Space Telescope photo of Sirius, a blinding blue-white star with four long spikes of light crossing it. A tiny faint dot sits below and to the left of it.",
     "kicker": "Step 1 \u00b7 Engage", "headline": "How do we know?",
     "deck": "Some things are too faint, too far or too small to see. Scientists found them anyway.",
     "paragraphs": [
       "In 1844 the astronomer Friedrich Bessel watched Sirius, the brightest star in our night sky, and saw it wobble. He reasoned that something unseen was pulling on it. Nearly twenty years later, a telescope finally showed the hidden companion.",
       "Physics is how we figure out how the universe moves, changes and connects. From planets to atoms, it asks one big question: **how do we know?**",
       "Here is a claim a friend might make: *plants grow faster when you play music for them.* Is it true?"],
     "pull": "Seeing is not the only way to know.",
     "note": {"x": 0.276, "y": 0.762, "text": "Sirius B, the companion star. Next to Sirius's glare it is far too faint for your eyes. It was first seen in 1862, and the Hubble Space Telescope can separate the two."},
     "credit": {"text": "Photo: NASA, ESA, H. Bond (STScI) and M. Barstow (University of Leicester). Hubble Space Telescope."}, "accent": "#8fb4ff"})
add({"type": "choicepoll", "title": "Gut check", "promptId": "phys-m0-poll", "prompt": "Plants grow faster with music. What do you think?",
     "options": ["I think it is true", "I think it is not true", "I would need to test it"],
     "responses": {"I think it is true": "That is a fine starting idea. A good scientist asks next: how would we check?",
                   "I think it is not true": "That is a fine starting idea too. A good scientist asks next: how would we check?",
                   "I would need to test it": "That is exactly the scientist's move. You will design the test later in this module."}})
add({"type": "reflection", "promptId": "phys-m0-hypothesis", "prompt": "What would you need to see to believe the claim, or to stop believing it?", "hint": "A careful guess you can test is called a **hypothesis**.", "placeholder": "I would need to see..."})

# ------------------------------------------------------------ explore
add({"type": "phase", "phase": "explore", "minutes": "15 min", "title": "Explore like a scientist"})
add({"type": "parallaxcover", "src": "/media/physics/m0/five-moves.webp", "alt": "An imagined scholar sits at a dark workbench under a night sky. In front of her are a magnifying lens, a balance scale, a seedling in a jar, a lamp and an open notebook, with thin lines of light joining them.", "caption": "An imagined scholar at her workbench, with tools for looking closely, measuring, testing and recording.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.2, "y": 0.74, "label": "Look\nclosely", "title": "Observe", "text": "Science starts with noticing. A lens helps you see details you would miss, and a good question often starts with something you noticed."}, {"x": 0.67, "y": 0.73, "label": "Measure", "title": "Measure", "text": "Measuring turns \"it seems heavier\" into something anyone can check. A balance compares weights fairly."}, {"x": 0.89, "y": 0.66, "label": "Test", "title": "Test one thing at a time", "text": "To find out if music helps a plant grow, keep the light, water and soil the same, and change only the music."}, {"x": 0.5, "y": 0.9, "label": "Record", "title": "Write it down", "text": "Write down what happened, even when it is not what you hoped. Records let other people check your work."}]})
add({"type": "paragraph", "text": "Science starts with a question: Why does sound travel? Why does fire rise? Why do the stars move across the sky? People have asked questions like these for thousands of years and answered them by watching closely, testing, and passing knowledge on."})
add({"type": "flipcards", "title": "Five moves of a scientist", "prompt": "Tap each card.", "cards": [
    {"front": "1. Ask a question", "back": "What do I want to understand?"},
    {"front": "2. Change one thing", "back": "Change only one variable at a time, so you know what caused the difference."},
    {"front": "3. Look closely", "back": "What changed? What stayed the same?"},
    {"front": "4. Write it down", "back": "Words, numbers or a drawing. A record lets someone else check your work."},
    {"front": "5. Make a claim", "back": "What does the evidence show? Say how sure you are."}]})
add({"type": "paragraph", "text": "**Science is not guessing. It is noticing patterns, then checking them.**"})
add({"type": "vocab", "terms": [
    {"term": "Variable", "meaning": "Something that can change, like speed, temperature, distance or time."},
    {"term": "Independent variable", "meaning": "The one thing you change on purpose."},
    {"term": "Dependent variable", "meaning": "The thing you measure to see what happened."},
    {"term": "Controlled variables", "meaning": "Everything you keep the same so the test is fair."},
    {"term": "Evidence", "meaning": "What you can observe, measure or record, and what someone else could check."}]})
add({"type": "scenariopick", "title": "Evidence or opinion?", "promptId": "phys-m0-evidence",
     "scenario": "Pick every statement that is evidence, not just opinion.", "prompt": "Which of these are evidence?",
     "options": [
         {"label": "The ball rolled 80 centimeters.", "correct": True, "why": "You can measure it, and someone else can repeat the measurement."},
         {"label": "Rolling is more fun than sliding.", "correct": False, "why": "That is an opinion. It matters, but it is not something we can measure."},
         {"label": "A logbook written by pyramid builders was found at Wadi al-Jarf.", "correct": True, "why": "It is a record that other researchers can examine and study."},
         {"label": "My cousin said it works.", "correct": False, "why": "It is a story until it can be checked. Ask: how did they test it?"}]})
add({"type": "callout", "variant": "remember", "title": "Remember",
     "text": "Oral records, long observation and pattern tracking count as science when they can be checked and shared. Evidence is not only numbers from a lab."})

# ------------------------------------------------------------ explain
add({"type": "phase", "phase": "explain", "minutes": "12 min", "title": "Many people, many sciences"})
add({"type": "parallaxcover", "src": "/media/physics/m0/many-sciences.webp", "popup": "below", "alt": "Three imagined scholars stand side by side against a dark night sky. One stands beside a large star chart and a brass lens, one holds a carved staff with shells and a woven net, and one stands beside a loom with glowing gold thread patterns.", "caption": "Three imagined scholars with tools that different peoples have used to know the world: a star chart, a staff and net, and a loom.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.1, "y": 0.85, "label": "Star\nchart", "title": "Keeping track of the sky", "text": "Many peoples around the world have kept careful records of the sky, to mark seasons, plan planting and find their way."}, {"x": 0.575, "y": 0.58, "label": "Carved\nstaff", "title": "Reading wind and water", "text": "Navigators in many places have learned to read stars, winds and ocean swells to travel far across open water."}, {"x": 0.86, "y": 0.72, "label": "Loom", "title": "Patterns and math", "text": "Weaving is full of science and math: counting threads, repeating shapes and planning a design before the first thread goes in."}], "wide": True})
add({"type": "paragraph", "text": "Science grows in labs, but also in fields, workshops, kitchens, ships and homes. Tap each card and ask: **What did they test? How did they know it worked?**"})
add({"type": "flipcards", "title": "People who tested the world", "prompt": "Tap each card.", "cards": [
    {"front": "Lalibela, Ethiopia", "back": "Eleven churches carved down into solid rock from the top, with drainage channels that carry water away. The Met Museum notes it was built over several phases between the 7th and 13th centuries, and tradition credits King Lalibela."},
    {"front": "Horace King", "back": "Born enslaved in 1807, he became a master bridge builder who used the Town lattice truss, a strong wooden design. He was freed in 1846 and later served in the Alabama legislature. His story is complicated, and we tell it honestly."},
    {"front": "Benjamin Banneker", "back": "A free Black farmer in Maryland who built a wooden clock and published almanacs from his own sky observations in the 1790s. Some popular stories about him have no documents behind them, so we teach what can be checked."},
    {"front": "Katherine Johnson", "back": "A NASA mathematician who calculated the path for Freedom 7 and checked orbit equations by hand for the Friendship 7 flight."}]})
add({"type": "paragraph", "text": "Different cultures also have different **ways of seeing the world**. These are worth knowing and respecting. In this class we use them to ask good questions. We do not use them as proof of a physics claim. Proof comes from evidence anyone can check."})

# ------------------------------------------------------------ elaborate (extraordinary claims)
add({"type": "phase", "phase": "lab", "minutes": "12 min", "title": "Far fetched is okay. Unchecked is not."})
add({"type": "paragraph", "text": "Scientists love wild ideas. Germs, other planets and the atom all sounded far fetched once. What matters is the next step: **how would we check?** A bigger claim needs stronger evidence."})
add({"type": "orderreveal", "prompt": "Put these claims in order from easiest to check to hardest to check. Use the arrows to move them.",
     "items": ["Plants grow faster with music", "Cold drinks cool the air around them", "A person built a machine that travels in time"],
     "button": "Show me", "revealTitle": "The bigger the claim, the stronger the evidence we need.",
     "reveal": "You can test the plant claim this week with a fair test. The time travel claim is huge, so it needs very strong, repeatable evidence before anyone should believe it. Being curious about it is fine. Saying \"we have not checked this yet\" is how scientists stay honest."})
add({"type": "heading", "text": "The claim checklist"})
add({"type": "list", "items": [
    "Who is making the claim, and how do they know?",
    "Is there a record we can look at, like a document, data or a measurement?",
    "Can someone else repeat it?",
    "What would prove it wrong?",
    "What do we know for sure, what do we guess, and what do we not know yet?"]})
add({"type": "reflection", "promptId": "phys-m0-fair-test", "prompt": "Design a fair test for the music and plants claim. What will you change, what will you measure, and what will you keep the same?", "hint": "Use the words independent variable, dependent variable and controlled variables.", "placeholder": "I will change... I will measure... I will keep the same..."})
add({"type": "heading", "text": "Time really does bend, in measured ways"})
add({"type": "parallaxcover", "src": "/media/physics/m0/gps-clocks.webp", "alt": "An imagined scholar stands in a dark field at night holding two pocket clocks in open hands. A satellite high above sends a thin line of light down toward him, inside a ring of light.", "caption": "An imagined scholar comparing two clocks, with a GPS satellite overhead.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.5, "y": 0.07, "label": "GPS\nsatellite", "panel": {"side": "left", "top": 0.1}, "title": "Clocks in orbit", "text": "GPS satellites carry atomic clocks. Because of their speed and the weaker gravity far above Earth, those clocks need a correction of about 38 millionths of a second per day, or map apps would slowly drift."}, {"x": 0.36, "y": 0.71, "label": "Pocket\nclock", "panel": {"side": "right", "top": 0.16}, "title": "Two clocks, two rates", "text": "Two clocks that start together can end up slightly apart if one moves faster or sits where gravity is weaker. The difference is tiny, but GPS is sensitive enough to need the fix."}]})
add({"type": "paragraph", "text": "Is time flexible? In measured, tested ways, yes. Einstein's theory says clocks tick at slightly different rates depending on speed and gravity. GPS satellites carry atomic clocks that need a correction of about **38 millionths of a second per day**, or your phone map would slowly drift off. This is the standard any big claim has to meet: measured, tested and repeatable."})
add({"type": "deepdive", "layer": "explorer", "title": "Explore Further: why GPS clocks need a fix",
     "text": "Two effects work against each other. A satellite moves fast, which slows its clock by about 7 millionths of a second per day. It also sits high above Earth where gravity is weaker, which speeds its clock up by about 45 millionths of a second per day. The net result is about 38 millionths of a second faster per day. Light travels about 30 centimeters in one billionth of a second, so even tiny timing errors would add up to big position errors. Engineers set the clocks to correct for this before launch.\n\nNotice what this is not: it is not a proof that time travel to the past is possible. It shows that the way time passes can differ depending on where and how fast you are, and that we can measure it."})

# ------------------------------------------------------------ systems
add({"type": "phase", "phase": "ledger", "minutes": "8 min", "title": "Science is a system"})
add({"type": "paragraph", "text": "A **system** is a group of parts that work together. Your body is a system. A neighborhood is a system. Earth is a system. Science is a system too:\n\n**Knowledge** leads to **technology**, which shapes **power**, which shapes **society**, which shapes the **environment**, which brings us back to **knowledge**.\n\nWhen one part changes, everything is affected."})
add({"type": "callout", "variant": "think", "title": "Whose science gets told?",
     "text": "Access to science has not been equal. Some communities were left out of education, funding and research. Great Zimbabwe is one example: colonial writers once credited its stone walls to outsiders, and evidence later corrected that. Who studies and tells the story shapes what we learn. Ask: whose work is told most often, and how do we find out about the rest?"})

# ------------------------------------------------------------ express
add({"type": "phase", "phase": "express", "minutes": "10 min", "title": "Systems snapshot"})
add({"type": "reflection", "promptId": "phys-m0-chain", "prompt": "Finish the sentence: Because certain knowledge is valued, it affects ____, which leads to ____.", "placeholder": "Because certain knowledge is valued, it affects..."})
add({"type": "reflection", "promptId": "phys-m0-leverage", "prompt": "Finish the sentence: The best way to make science welcoming is ____ because ____.", "placeholder": "The best way to make science welcoming is..."})
add({"type": "callout", "variant": "remember", "title": "Your answers stay private",
     "text": "Your answers are saved on this device only. Nothing is sent anywhere, and you never need to use your real name."})

# ------------------------------------------------------------ empower
add({"type": "phase", "phase": "empower", "minutes": "5 min, plus time at home", "title": "Bring it home"})
add({"type": "parallaxcover", "src": "/media/physics/m0/rooftop-mirror.webp", "alt": "Two imagined scholars sit at a small table on a rooftop at night. One rests beside a glass jar with a lit candle. A thin beam of light travels from the flame to a small mirror and on toward the other scholar's open notebook, with city lights in the distance.", "caption": "Two imagined scholars with a jar lamp, a mirror and a notebook. The thin beam shows light bouncing.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.37, "y": 0.63, "label": "Jar\nlamp", "title": "A light source", "text": "A flame makes its own light. That makes it a light source, like the Sun or a bulb."}, {"x": 0.52, "y": 0.44, "label": "Mirror", "title": "Light bounces", "text": "Light bounces off a mirror. It leaves at the same angle it arrives, which is how you can aim it."}, {"x": 0.69, "y": 0.72, "label": "Notebook", "title": "Write it down", "text": "Write what you saw, then test it again tomorrow to see if it happens the same way."}]})
add({"type": "reflection", "promptId": "phys-m0-story", "prompt": "Where do you see science in your family or community? Who taught you something you now trust? What is one big claim you would like to check?", "placeholder": "I see science when..."})
add({'type': 'image', 'src': '/media/physics/m0/katherine-johnson-globe-1962.webp', 'alt': 'A black and white photo of Katherine Johnson at a desk, writing in pencil on a sheet of numbers, with a desk calculator beside her and a glass star globe behind her.', 'caption': "Katherine Johnson at her desk at NASA's Langley Research Center in 1962, working with numbers by hand. A glass star globe sits behind her.", 'credit': {'text': 'Photo: NASA.', 'sourceUrl': 'https://www.nasa.gov/image-article/katherine-johnson-work-1962/', 'sourceLabel': 'NASA', 'licenseLabel': 'public domain', 'adapted': 'Resized'}})
add({"type": "career", "role": "Physicist and engineer", "text": "**Physicists** and **engineers** use evidence to understand the world and build things that work. **Katherine Johnson** (1918 to 2020) was a NASA mathematician whose hand checks of orbit calculations helped astronauts fly safely. In this class you will meet more people like her, from long ago and from today."})

# ------------------------------------------------------------ check
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "parallaxcover", "src": "/media/physics/m0/jar-rainbow.webp", "alt": "An imagined scholar holds a glass jar with a small candle flame in the dark. Below the jar, a thin beam of light crosses her coat and makes a tiny rainbow.", "caption": "An imagined scholar with a candle jar. A tiny rainbow shows where the light bends.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.5, "y": 0.595, "label": "Glass\njar", "title": "Light through glass", "text": "Light passes through glass, and glass can bend and scatter it."}, {"x": 0.515, "y": 0.715, "label": "Candle\nflame", "title": "A flame", "text": "A flame gives off both light and heat. It is changing stored energy into light and heat."}, {"x": 0.505, "y": 0.845, "label": "Tiny\nrainbow", "title": "Light splits into colors", "text": "White light is a mix of colors. When it bends through glass at an angle, the colors can spread apart into a small rainbow."}]})
add({"type": "quiz", "promptId": "phys-m0-quick-check", "title": "Quick check", "questions": [
    {"q": "What is the difference between evidence and opinion?", "options": ["Evidence can be observed, measured or recorded and checked by others", "Opinion is always wrong", "Evidence is only numbers from a lab", "There is no difference"], "answer": 0, "explain": "Opinions matter, but evidence is what others can check."},
    {"q": "Why does a bigger claim need stronger evidence?", "options": ["Because bigger claims are always false", "Because the more surprising the claim, the more careful we must be before believing it", "Because scientists dislike new ideas", "It does not need stronger evidence"], "answer": 1, "explain": "Surprising claims are not wrong, but they must earn our trust with strong, repeatable evidence."},
    {"q": "What makes an experiment fair?", "options": ["Changing many things at once", "Changing one thing and keeping the rest the same", "Only doing it once", "Asking friends what they think"], "answer": 1, "explain": "Changing one variable at a time shows what caused the difference."},
    {"q": "Which is an example of science done outside a lab?", "options": ["Tracking the seasons to decide when to plant", "Guessing the weather without looking", "Copying an answer", "Ignoring the evidence"], "answer": 0, "explain": "Farming, building, sailing and watching the sky have all produced careful, checkable knowledge."},
    {"q": "Which would you trust more?", "options": ["A story nobody can check", "A measurement anyone can repeat", "Whatever is most popular", "Whatever sounds most exciting"], "answer": 1, "explain": "A measurement others can repeat is stronger evidence than a story that cannot be checked."}]})
add({"type": "sources", "items": [
    {"label": "Smithsonian National Air and Space Museum, Time and Navigation: Albert Einstein and GPS", "url": "https://timeandnavigation.si.edu/multimedia-asset/albert-einstein"},
    {"label": "Penn State, GEOG 862: The Satellite Clock", "url": "https://www.e-education.psu.edu/geog862/node/1714"}]})

write(0, "What Is Science, and Who Gets to Define It?", "/media/physics/covers/physics-00.jpg", B,
      "DRAFT built from Hero's approved Module 0 copy (2026-12-30). Not in Supabase until previewed. Held out: the time machine case file, waiting on the creator's reply. Sources block lists only the two checked sources (GPS). VERIFY and add sources before launch: Lalibela, Horace King, Banneker and Johnson details, Wadi al-Jarf logbook, Great Zimbabwe wording; cover art still needed.")
