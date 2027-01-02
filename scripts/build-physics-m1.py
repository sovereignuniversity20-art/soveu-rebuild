"""Builds the Physics and Engineering class, Module 1 draft (Energy).
Based on Hero's physics pack, Module 1, with these fixes (see claude/soveu-physics-module-1-draft.md):
 - Energy is not a force, so the title no longer says "force of life".
 - Forms of energy regrouped into moving and stored energy, with other forms shown as ways energy shows up.
 - Energy vs power example fixed (same job, different time) and given units (joule, watt).
 - No webhook, no learner names or emails, no voice input, Portfolio not Vault.
 - Real, checked people: Lewis Latimer, William Kamkwamba.
Writes src/content/drafts/physics-and-engineering-m1.json. All copy is NEW and awaits Hero's approval."""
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
    blocks = magazine(blocks, 'Issue 01 · Physics and Engineering', 'Energy')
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

add({"type": "parallaxcover", "src": "/media/physics/covers/physics-01-full.webp", "alt": "A young scholar stands in a night field under the Milky Way. A wind turbine rises behind him and a teal arc of electricity glows between his open hands.",
     "caption": "AI-assisted art by SoveU, made with Midjourney. An imagined scholar with wind energy and electricity. Art, not a record.",
     "accent": "#4fe0c8",
     "hotspots": [
         {"x": 0.31, "y": 0.21, "label": "Wind\nturbine", "title": "Wind turns into electricity", "text": "Moving air has kinetic energy. It pushes the blades around, and a generator inside turns that spinning motion into electrical energy."},
         {"x": 0.51, "y": 0.66, "label": "Electric\narc", "title": "Energy on the move", "text": "Electric charge in motion carries energy. A spark is energy jumping through the air. This glowing arc is art, not a photograph of a real lab."},
         {"x": 0.49, "y": 0.50, "label": "Circuit", "title": "A circuit is a path", "text": "A circuit is a closed path that lets electric charge flow. That is how energy reaches a light, a motor or a phone."}]})
add({"type": "meta", "identity": "Today you think like an **energy detective**: someone who follows energy from where it starts, through everything it changes, to where it ends up.",
     "minutes": "About 55 minutes. Explore Further adds 15 minutes.",
     "realWorld": "Where does the energy in your phone, your lunch and your lights come from, and who gets to have it?",
     "softSkills": ["Systems thinking", "Fair testing", "Explaining with numbers"],
     "career": "Energy engineer, featuring William Kamkwamba and Lewis Latimer"})
add({"type": "callout", "variant": "ritual", "title": "Learn your way",
     "text": "Use your device's read aloud, make the text bigger, or turn on reduced motion in your settings. Switch between Core and Explore Further at the top any time."})

# ------------------------------------------------------------ engage
add({"type": "phase", "phase": "engage", "minutes": "6 min", "title": "Follow the energy"})
add({"type": "editorial", "layout": "bleed", "src": "/media/physics/m1/kamkwamba-windmill.webp",
     "alt": "A tall wooden windmill with four wooden blades and a bicycle wheel at the top, standing in a red dirt yard beside a thatched house in Malawi, with people nearby.",
     "kicker": "Step 1 \u00b7 Engage", "headline": "He built power from scrap",
     "caption": "William Kamkwamba's old windmill in Malawi, built from wood and scrap parts, including a bicycle wheel.",
     "deck": "Where did the energy come from, and where does it go?",
     "stats": [{"n": "14", "label": "his age when he built it"}, {"n": "2002", "label": "the year, in Malawi"}, {"n": "2 in 100", "label": "Malawians had electricity then"}],
     "paragraphs": [
       "In 2002, at age 14, William Kamkwamba built a wind turbine from scrap and a design he found in a library book called *Using Energy*. It powered lights in his family's home.",
       "Energy is what makes things move, heat up, light up, grow and change. Nothing happens without it. Look at your hand. The energy that lets you move it started somewhere. Can you trace it back?"],
     "pull": "Nothing happens without energy.",
     "credit": {"text": "Photo by Erik (HASH) Hersman, via Wikimedia Commons", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "licenseLabel": "CC BY 2.0", "adapted": "Resized"}, "accent": "#f0b24c"})
add({"type": "orderreveal", "prompt": "Put these in the order the energy travels, from where it starts to where it shows up. Use the arrows to move them.",
     "items": ["Sun", "Plants", "Food", "People", "Movement"], "button": "Show me",
     "revealTitle": "Sun, plants, food, people, movement.",
     "reveal": "Sunlight gives plants energy. Plants store it as food. Your body uses that food to move. Most of the energy you use to run, think and grow began as sunlight. A little more of it ends up as heat that warms the air around you."})
add({"type": "reflection", "promptId": "phys-m1-trace", "prompt": "Pick one thing you did today, like walking, charging a phone or eating lunch. Where do you think its energy came from?", "hint": "Try to go back at least two steps.", "placeholder": "The energy came from..."})

# ------------------------------------------------------------ explore
add({"type": "phase", "phase": "explore", "minutes": "10 min", "title": "The energy flow map"})
add({"type": "parallaxcover", "src": "/media/physics/m1/energy-flow-map.webp", "alt": "Two imagined scholars lean over a round table-top model at night. Glowing teal lines of light run like rivers between a small house, a lit bulb, a wind turbine and a battery. A satellite and a ring of light hang in the starry sky behind them.", "caption": "Two imagined scholars with a model of an energy system. The glowing lines show energy moving from place to place.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.52, "y": 0.74, "label": "Wind\nturbine", "title": "Wind to electricity", "text": "Moving air has kinetic energy. It pushes the blades around, and a generator inside turns that spinning motion into electrical energy."}, {"x": 0.24, "y": 0.73, "label": "Light", "title": "Electricity to light", "text": "When electrical energy reaches a bulb, it changes into light and a little heat. Follow the energy: where did it start, and where does it end up?"}, {"x": 0.72, "y": 0.8, "label": "Battery", "title": "Energy in storage", "text": "A battery stores energy in chemical form until someone needs it. Storing energy is how a system keeps going when the wind is calm."}, {"x": 0.15, "y": 0.88, "label": "Home", "title": "Where people use it", "text": "Energy ends up where people live and work. Who gets it, and who does not, is part of this lesson."}, {"x": 0.55, "y": 0.91, "label": "Energy\npaths", "title": "Follow the path", "text": "Energy moves along paths. Trace one line on the map from its start to where it ends."}], "accent": "#4fe0c8"})
add({"type": "paragraph", "text": "Tap each part of the map to see how energy moves through it."})
add({"type": "flipcards", "title": "Energy flows through systems", "prompt": "Tap each card.", "cards": [
    {"front": "Sun", "back": "The Sun sends out light and heat. Almost all the energy that moves through life on Earth starts here."},
    {"front": "Plants", "back": "Plants catch sunlight and use it to make sugars. That stores the Sun's energy in a form animals can eat."},
    {"front": "Food", "back": "Food holds stored chemical energy. Your body releases it when it breaks the food down."},
    {"front": "People", "back": "Your body turns food energy into movement, heat and the energy your brain uses to think."},
    {"front": "Machines", "back": "Machines use energy too: electricity, fuel or wind and water. Like your body, they turn it into motion, light and heat."}]})

# ------------------------------------------------------------ explain
add({"type": "phase", "phase": "explain", "minutes": "15 min", "title": "What is energy?"})
add({"type": "parallaxcover", "src": "/media/physics/m1/energy-engineer.webp", "alt": "A close portrait of an imagined scholar inside a glowing teal ring. His dark coat is embroidered with a tiny wind turbine, a house and glowing circuit lines, and a small gold sun sits on his forehead.", "caption": "An imagined energy engineer. His coat carries a map of an energy system.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.49, "y": 0.26, "label": "Sun", "title": "Light from the Sun", "text": "Sunlight is a source of energy for plants, for the weather and wind, and for solar panels."}, {"x": 0.49, "y": 0.84, "label": "Wind\nturbine", "title": "Catching the wind", "text": "A turbine turns wind into electrical energy. Energy engineers design ways to make, store and move energy safely and fairly."}, {"x": 0.78, "y": 0.72, "label": "Circuit", "title": "A path for charge", "text": "A circuit is a closed path that lets electric charge flow, so energy can reach a light, a motor or a phone."}], "accent": "#4fe0c8"})
add({"type": "paragraph", "text": "**Energy is the ability to cause change.** When something moves, heats up, lights up, grows or changes, energy is involved.\n\nEnergy is not a force and it is not a substance you can hold. It is a number scientists use to keep track of what a system can do."})
add({"type": "parallaxcover", "src": "/media/physics/m1/seven-lights.webp", "alt": "An imagined scholar stands in a dark room. Floating in a loose arc around her head are small lights, each a different kind of energy: a sun, a spark, a bulb, a glass bell, a flame and a small battery with a green glow.", "caption": "An imagined scholar with small lights showing different ways energy shows up.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.24, "y": 0.355, "label": "Sun", "title": "Light from the Sun", "text": "Sunlight is energy that travels as light. Plants, weather and solar panels all use it."}, {"x": 0.245, "y": 0.43, "label": "Spark", "title": "Electrical energy", "text": "A spark is electrical energy jumping through the air, and it turns into light, heat and sound as it goes."}, {"x": 0.355, "y": 0.335, "label": "Bulb", "title": "Electricity to light", "text": "A bulb changes electrical energy into light and a little heat."}, {"x": 0.65, "y": 0.305, "label": "Bell", "title": "Sound energy", "text": "A bell rings when it vibrates. Sound is energy moving as vibrations through the air."}, {"x": 0.755, "y": 0.395, "label": "Flame", "title": "Chemical to heat and light", "text": "Burning changes stored chemical energy into heat and light."}, {"x": 0.8, "y": 0.465, "label": "Battery", "title": "Stored energy", "text": "A battery stores energy in chemical form and releases it as electrical energy when it is in a circuit."}], "accent": "#4fe0c8"})
add({"type": "callout", "variant": "remember", "title": "Two big families",
     "text": "**Moving energy** is called kinetic energy. **Stored energy** is called potential energy: a stretched rubber band, a ball at the top of a hill, the chemical energy in food. Energy shows up in many other ways too, like light, heat, sound and electricity. Energy can change from one way to another."})
add({"type": "flipcards", "title": "Many ways energy shows up", "prompt": "Tap each card for an example.", "cards": [
    {"front": "Kinetic (motion)", "back": "A rolling ball or a running person. Faster and heavier means more kinetic energy."},
    {"front": "Gravitational (stored)", "back": "A book on a high shelf. It can fall, so it has stored energy."},
    {"front": "Elastic (stored)", "back": "A stretched rubber band or a bent bow, ready to spring back."},
    {"front": "Chemical (stored)", "back": "Food, batteries and fuel hold energy in their chemical bonds."},
    {"front": "Thermal (heat)", "back": "Hot things have particles that jiggle faster. A bowl of hot soup has more thermal energy than the same soup cold."},
    {"front": "Light (radiant)", "back": "Sunlight, a flame and a screen all send out light energy."},
    {"front": "Sound", "back": "A drum makes air vibrate. The moving air carries the sound energy to your ears."},
    {"front": "Electrical", "back": "Moving charges in a wire carry energy to lights, phones and motors."},
    {"front": "Nuclear", "back": "The Sun shines because its core turns tiny amounts of matter into huge amounts of energy."}]})
add({"type": "heading", "text": "Energy and power are not the same"})
add({"type": "paragraph", "text": "**Energy** is how much change something can cause. **Power** is how fast energy is used or moved.\n\nImagine climbing one flight of stairs. You need the same amount of energy whether you walk or run. When you run, you do it in less time, so you use more **power**.\n\n**Power = energy ÷ time**"})
add({"type": "vocab", "terms": [
    {"term": "Joule (J)", "meaning": "The unit scientists use to measure energy."},
    {"term": "Watt (W)", "meaning": "The unit for power. One watt is one joule of energy used every second."},
    {"term": "Kinetic energy", "meaning": "Energy of motion."},
    {"term": "Potential energy", "meaning": "Stored energy, ready to cause change."},
    {"term": "Conservation of energy", "meaning": "Energy is never created or destroyed. It only changes form or moves."}]})
add({"type": "deepdive", "layer": "explorer", "title": "Explore Further: try the power math",
     "text": "A small light uses 600 joules of energy in 10 seconds. Its power is 600 ÷ 10 = **60 watts**.\n\nNow a harder one: a 100 watt device runs for one hour. One hour is 3,600 seconds, so it uses 100 × 3,600 = **360,000 joules**. That is why your electric bill uses a bigger unit, the kilowatt hour (1,000 watts used for one hour).\n\nWhy does this matter? Two devices can use the same energy but need different power. A strong power supply is needed when energy has to be delivered fast."})
add({"type": "heading", "text": "Energy is never lost"})
add({"type": "paragraph", "text": "Energy does not disappear. It only changes form or moves somewhere else. This is the **Law of Conservation of Energy**.\n\nSun to plants to food to people. Electricity to light and heat. Chemical energy in a battery to motion in a toy car.\n\nIf energy never disappears, why does a bouncing ball stop? Its motion energy spreads out as tiny amounts of heat in the ball, the floor and the air. It is not gone, but it is spread out and hard to use again."})
add({"type": "orderreveal", "prompt": "Put the path of energy in a school day lunch in order, from start to end.", "items": ["Sunlight", "Plants make food", "Your body uses the food", "You move and think", "Heat spreads to the air"], "button": "Show me",
     "revealTitle": "Energy never works alone.", "reveal": "Energy moves through a chain of systems. At each step some of it becomes heat that spreads into the environment. When one part of the system changes, the others are affected."})

# ------------------------------------------------------------ elaborate (people, culture, access)
add({"type": "phase", "phase": "lab", "minutes": "10 min", "title": "People who worked with energy"})
add({"type": "paragraph", "text": "People have always found ways to catch, move and use energy. Tap each card and ask: **Where did the energy come from? Where did it go? Who got to use it?**"})
add({"type": "image", "src": "/media/physics/m1/latimer-patent-252386.webp", "panel": True, "narrow": True, "alt": "The first page of United States patent number 252,386, Process of Manufacturing Carbons, by L. H. Latimer, patented January 17, 1882. It shows three line drawings of a carbonizing box and the blanks inside it.",
     "caption": "Lewis Latimer's patent for a better way to make carbon filaments for electric lamps, January 17, 1882. The drawings show the box where the filaments were heated.",
     "credit": {"text": "United States Patent Office, 1882. Public domain, per the Thomas A. Edison Papers at Rutgers.", "sourceUrl": "https://edisondigital.rutgers.edu/document/PAT252386", "sourceLabel": "Edison Papers record"}})
add({"type": "parallaxcover", "src": "/media/physics/m1/inventors-workshop.webp", "alt": "Two imagined scholars sit in a warm workshop. One draws a technical diagram of bulbs at a drafting table with a glowing filament bulb. The other sits beside a homemade generator made from a bicycle wheel and copper coils, with a lit bulb and an open library book.", "caption": "Two imagined scholars in a workshop. They are not portraits of real people.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.36, "y": 0.395, "label": "Filament\nbulb", "title": "A glowing filament", "text": "A thin filament glows when electric charge flows through it. Making filaments that lasted longer was a big engineering problem."}, {"x": 0.44, "y": 0.525, "label": "Drawings", "title": "Drawing it so others can build it", "text": "Engineers and patent draftsmen draw machines precisely so others can build and check them. Lewis Latimer worked as a patent draftsman."}, {"x": 0.83, "y": 0.66, "label": "Bicycle\ngenerator", "title": "Motion to electricity", "text": "A generator turns motion into electrical energy. Builders like William Kamkwamba have used scrap and bicycle parts to make their own."}, {"x": 0.58, "y": 0.7, "label": "Library\nbook", "title": "Learn from a book", "text": "Kamkwamba taught himself from a library book called Using Energy. Books and libraries are energy tools too."}]})
add({"type": "flipcards", "title": "Energy inventors", "prompt": "Tap each card.", "cards": [
    {"front": "Lewis Latimer (United States)", "back": "Born in 1848, Latimer was an inventor and patent draftsman. Early light bulb filaments burned out fast. In 1882 he patented a process for making carbon filaments, which helped make electric light long lasting and affordable."},
    {"front": "William Kamkwamba (Malawi)", "back": "In 2002, at age 14, he built a wind turbine from scrap and a design he found in a library book called Using Energy. It powered lights in his family's home. At the time only about 2 out of every 100 Malawians had electricity."}]})
add({"type": "paragraph", "text": "Many communities around the world have also tracked energy cycles for a very long time: farmers who time planting by the seasons, the rains and the Sun, and peoples who have used controlled fire to care for land. These are practices of understanding energy in relationship with the land. We learn from them, and we also test ideas with evidence, like in Module 0."})
add({"type": "heading", "text": "Who gets energy?"})
add({"type": "paragraph", "text": "Energy powers phones, homes, hospitals, refrigerators and schools. But not everyone has equal access. Some communities lack reliable electricity, safe cooking and heating, or clean water systems. Energy access shapes health, learning and opportunity."})
add({"type": "choicepoll", "title": "Poll", "promptId": "phys-m1-access", "prompt": "Why does it matter who has reliable energy?",
     "options": ["It affects health and safety", "It affects learning and jobs", "It affects all of these", "Not sure"],
     "responses": {"It affects health and safety": "Yes. Hospitals, refrigerated medicine and safe heating all depend on energy. There is more, too.",
                   "It affects learning and jobs": "Yes. Light to read at night and power for tools and computers matter. There is more, too.",
                   "It affects all of these": "Yes. Energy access touches health, learning, work and safety, all at once.",
                   "Not sure": "That is fair. Think about one day without power. What would change?"}})
add({"type": "reflection", "promptId": "phys-m1-access-reflection", "prompt": "Who has reliable energy in your community? Who might not? What would you want to know to find out?", "placeholder": "In my community..."})

# ------------------------------------------------------------ lab
add({"type": "parallaxcover", "src": "/media/physics/m1/who-gets-energy.webp", "alt": "An imagined scholar in a dark coat stands on a hillside at night under a bright moon. Behind her a town climbs the hill. On the left many windows and streetlights glow. On the right only a few candles and small lights show, and one child reads by a small light in a doorway. A power line runs across from the right.", "caption": "An imagined scholar on a hillside at night. The lit town and the candle-lit side show that energy is not shared equally.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.27, "y": 0.6, "label": "Lit\nbuildings", "title": "Where the lights are on", "text": "Where power lines reach, lights, refrigerators and machines can run all night. Schools, clinics and homes all depend on it."}, {"x": 0.86, "y": 0.49, "label": "Power\nline", "title": "Lines are built one at a time", "text": "Electric grids are built one line at a time. Where lines do not reach, people use candles, lanterns or small solar lights. Who decides where the next line goes is a real question."}, {"x": 0.775, "y": 0.865, "label": "Child\nreading", "title": "Learning with what you have", "text": "People keep learning with whatever light they have. The question for energy is who gets a fair share."}], "wide": True})
add({"type": "phase", "phase": "ledger", "minutes": "15 min", "title": "Test energy yourself"})
add({"type": "parallaxcover", "src": "/media/physics/m1/rubber-band.webp", "alt": "An imagined scholar sits at a table at night in front of a window full of stars. He holds a stretched rubber band. A small ball has just left it, and a thin teal arc of light shows its path. A ruler, a book and a notebook lie on the table.", "caption": "An imagined scholar launching a small ball with a rubber band. The teal arc shows its path.", "credit": "AI-assisted art by SoveU, made with Midjourney. Art, not a record.", "hotspots": [{"x": 0.36, "y": 0.735, "label": "Rubber\nband", "title": "Stored energy", "text": "A stretched rubber band stores energy. Let go and the energy changes into motion. Always aim away from faces."}, {"x": 0.235, "y": 0.47, "label": "Ball in\nflight", "title": "Motion energy", "text": "The ball carries motion energy as it flies. The arc shows where it goes."}, {"x": 0.13, "y": 0.915, "label": "Ruler", "title": "Measure it", "text": "Measure how far the ball goes each time you stretch the band the same amount, then a little more. Write down what you find."}], "accent": "#4fe0c8"})
add({"type": "paragraph", "text": "Scientists studying energy change one variable, measure what happens, compare the results and look for patterns. You will try a home lab using the fair test moves from Module 0."})
add({"type": "callout", "variant": "think", "title": "Home lab: stored energy to motion",
     "text": "You need a ruler or tape measure, a rubber band and a small light object like a paper ball or an eraser.\n\n1. Hook the rubber band over a pencil or the edge of a book.\n2. Stretch it back a small distance and let go, always aiming at an empty wall or the floor.\n3. Measure how far the object travels.\n4. Change **only one thing**: how far you stretch the band. Try three distances.\n5. Record your results and look for a pattern."})
add({"type": "callout", "variant": "remember", "title": "Stay safe",
     "text": "Never aim at a person or a pet. Do this with an adult nearby if you are under 18, and wear eye protection if you have it. Use light objects only."})
add({"type": "reflection", "promptId": "phys-m1-lab", "prompt": "What did you change, what did you measure, and what happened? Which kind of energy turned into which?", "hint": "Elastic stored energy turns into kinetic energy, and some becomes heat and sound.", "placeholder": "I changed... I measured... I noticed..."})

# ------------------------------------------------------------ express
add({"type": "phase", "phase": "express", "minutes": "8 min", "title": "Systems snapshot"})
add({"type": "reflection", "promptId": "phys-m1-chain", "prompt": "Finish the sentence: Because energy comes from ____, it affects ____, which leads to ____.", "placeholder": "Because energy comes from..."})
add({"type": "reflection", "promptId": "phys-m1-leverage", "prompt": "Finish the sentence: The best way to improve an energy system is ____ because ____.", "placeholder": "The best way to improve an energy system is..."})
add({"type": "callout", "variant": "remember", "title": "Your answers stay private",
     "text": "Your answers are saved on this device only. Nothing is sent anywhere, and you never need to use your real name."})

# ------------------------------------------------------------ empower
add({"type": "phase", "phase": "empower", "minutes": "5 min, plus time at home", "title": "Bring it home"})
add({"type": "reflection", "promptId": "phys-m1-home", "prompt": "Find three things at home that use energy. For each, what kind of energy goes in and what comes out? Where does the extra heat go?", "placeholder": "A lamp: electrical energy goes in. Light and heat come out..."})
add({"type": "career", "role": "Energy engineer", "text": "**Energy engineers** design ways to make, store and move energy safely and fairly, from solar panels to wind turbines to batteries. **William Kamkwamba** built his first wind turbine as a teenager and later studied at Dartmouth College. **Lewis Latimer** helped make electric light practical. What energy problem in your community would you want to solve?"})

# ------------------------------------------------------------ check
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "promptId": "phys-m1-quick-check", "title": "Quick check", "questions": [
    {"q": "What is energy?", "options": ["The ability to cause change", "A kind of force", "Something that disappears when used", "Only electricity"], "answer": 0, "explain": "Energy is the ability to cause change. It is not a force, and it is not only electricity."},
    {"q": "Which is an example of stored (potential) energy?", "options": ["A rolling ball", "A stretched rubber band", "A running person", "A moving car"], "answer": 1, "explain": "A stretched rubber band stores energy that is ready to be released."},
    {"q": "Two people climb the same stairs. One runs and one walks. What is different?", "options": ["Only the one who runs uses energy", "The one who runs uses more power", "They use different stairs", "Nothing is different"], "answer": 1, "explain": "The energy to climb the stairs is about the same. Running does it in less time, so it takes more power."},
    {"q": "A device uses 300 joules in 10 seconds. What is its power?", "options": ["3 watts", "30 watts", "300 watts", "3,000 watts"], "answer": 1, "explain": "Power equals energy divided by time. 300 ÷ 10 = 30 watts."},
    {"q": "Why does energy access matter?", "options": ["It affects health, learning and opportunity", "It only matters for phones", "It does not affect communities", "It only matters in cities"], "answer": 0, "explain": "Reliable energy supports hospitals, schools, food storage, light and jobs."}]})
add({"type": "sources", "items": [
    {"label": "TED, William Kamkwamba speaker profile", "url": "https://www.ted.com/speakers/william_kamkwamba.html"},
    {"label": "Design Observer, The Doers Club: William Kamkwamba and Bryan Mealer", "url": "https://designobserver.com/the-doers-club/"},
    {"label": "Lemelson-MIT, Lewis Latimer", "url": "https://lemelson.mit.edu/resources/lewis-latimer"},
    {"label": "Thomas A. Edison Papers, Rutgers: Latimer patent 252,386 (January 17, 1882)", "url": "https://edisondigital.rutgers.edu/document/PAT252386"}]})

write(1, "Energy: What Makes Things Change", "/media/physics/covers/physics-01.jpg", B,
      "DRAFT for Hero's approval (2026-12-31). Not in Supabase yet. VERIFY before launch: cultural energy paragraph (add specific sources), the nuclear and Sun statement, thermal definition wording, home lab safety text. Cover art needed. Haya iron furnace story held for a later module (needs source check).")
