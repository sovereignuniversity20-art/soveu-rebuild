"""Builds the Roots and Resilience Module 10 draft, Systems Design for Liberation,
from Hero's outline. Writes src/content/drafts/roots-and-resilience-m9.json.
All copy is NEW and awaits Hero's approval before it goes live."""
import json
import re

SLUG = "roots-and-resilience"
LAYERS = {"foundations": "Foundations", "explorer": "Deep Dive", "foundationsHint": "Clear language, lots of visuals", "explorerHint": "More detail, more chemistry"}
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
    blocks = [b if b["type"] in PROSE else plain(b) for b in blocks]
    d = {"_status": status, "classSlug": SLUG, "moduleOrder": order, "title": title, "whiteboard": None, "coverArt": cover,
         "body": {"showLayerToggle": True, "layerLabels": LAYERS, "blocks": blocks}}
    s = json.dumps(d, ensure_ascii=False, indent=2)
    for bad in ["—", "–", "--"]:
        assert bad not in s, (order, bad)
    assert not re.search(r"\bstudent", s, re.I), "student"
    assert "food pyramid" not in s.lower() and "myplate" not in s.lower() and "dairy" not in s.lower()
    assert "pk.eyJ" not in s
    open(f"src/content/drafts/{SLUG}-m{order}.json", "w").write(s)
    print(f"m{order}:", len(blocks), "blocks")

B = []
add = B.append
PK = "roots-m10"
COVER = "/media/agriculture/m10/systems-steward-cover.svg"

add({"type": "meta", "identity": "In this capstone you become a **systems steward**: someone who understands how land, food, health, climate and power connect, and who changes a system with intention, together with a community.",
     "minutes": "About 90 minutes. The Deep Dive adds about 15 minutes.",
     "realWorld": "How can you change a system you care about, and who needs to be at the table?",
     "softSkills": ["Systems thinking", "Planning with others", "Making a commitment"],
     "career": "Agricultural entrepreneur, community organizer, urban planner"})
add({"type": "image", "src": COVER, "alt": "An original drawing. An elder and a young person plant a young tree together in a community garden at sunrise, with a city skyline and a wind turbine in the distance.",
     "caption": "Elders, youth, land and the future, in one picture. Systems design brings them together.", "credit": {"text": "Original illustration made for SoveU"}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "You will **choose** a role and a real challenge, **study** two sample plans, **design** your own solution, **map** the system around it, **pick** the design principles that guide you, **commit** to one action, and **finish** your Systems Ledger. Then you earn the title **Systems Steward**."})

# ------------------------------------------------------------ engage
add({"type": "phase", "phase": "engage", "title": "What is systems design?", "minutes": "6 min"})
add({"type": "paragraph", "text": "Over nine modules you followed one long chain from the dirt under your feet to the power in your community. Now you get to use it.\n\n**Systems design** means understanding how the parts of a system connect, and then changing them with intention. A farmer who adds compost is doing it. So is a neighbor who starts a food co-op, or a group that asks a city to plant trees where the heat is worst."})
add({"type": "tapline", "title": "The chain you have been following", "prompt": "Seven links. Tap each one and remember where you met it.",
     "points": [
         {"name": "Soil", "text": "Modules 1 and 2. Soil is alive, and its organic matter, water and tiny life feed everything above it."},
         {"name": "Plants", "text": "Modules 3 and 4. Plants turn sunlight, water and nutrients into food, and they need the right balance to grow."},
         {"name": "Food", "text": "Modules 5 to 7. Crop care, rotation and Afro-Indigenous farming ways decide what ends up on the table, and who controls it."},
         {"name": "Health", "text": "Module 6. What a community can grow and reach shapes how well its people can eat, heal and thrive."},
         {"name": "Community", "text": "Modules 6, 7 and 9. Neighbors, elders and youth share seeds, knowledge and work, and they are the ones who keep a system going."},
         {"name": "Climate", "text": "Modules 8 and 9. Weather and the long pattern of climate shift the land, and the harm does not fall evenly."},
         {"name": "Power", "text": "Module 9. Who decides, who has money and who has a voice shapes every other link. Power is the link that can change the rest."}],
     "after": "Change one link and the others move. The skill of a systems steward is knowing which link to change, and who to change it with."})
add({"type": "vocab", "terms": [
    {"term": "Systems design", "meaning": "Understanding how the parts of a system connect, and changing them on purpose."},
    {"term": "Root cause", "meaning": "The deeper reason a problem exists, not just the problem you can see."},
    {"term": "Stakeholder", "meaning": "A person or group who is affected by a problem or has a say in the fix."},
    {"term": "Leverage point", "meaning": "A place in a system where a small, well-chosen change can move a lot of the rest."},
    {"term": "Feedback loop", "meaning": "A chain that circles back on itself, so one change keeps pushing the next."},
    {"term": "Regeneration", "meaning": "Making something healthier over time, like soil that gets richer each season."},
    {"term": "Design principle", "meaning": "A guiding idea that shapes your choices, such as caring for the land."}]})

# ------------------------------------------------------------ role and challenge
add({"type": "phase", "phase": "explore", "title": "Choose your role", "minutes": "5 min"})
add({"type": "capstonepick", "field": "role", "progressKey": PK, "flag": "role", "promptId": "agri-m10-role", "title": "Your role as a systems steward",
     "intro": "You now understand how systems shape land, food and people. Which role fits how you want to help?",
     "options": [
         {"id": "grower", "label": "Community grower", "text": "You grow food and soil health close to home."},
         {"id": "climate", "label": "Climate advocate", "text": "You push for cooler streets, cleaner air and fair climate plans."},
         {"id": "justice", "label": "Food justice leader", "text": "You work so everyone can reach good food and have a say in the food system."},
         {"id": "educator", "label": "Educator", "text": "You share what you know so others can grow, cook, plan and organize."},
         {"id": "innovator", "label": "Innovator", "text": "You invent new tools, ways of sharing, or ways of making a system fairer."}],
     "done": "You can change roles any time. A real steward often wears more than one."})
add({"type": "phase", "phase": "explore", "title": "Choose a real-world challenge", "minutes": "5 min"})
add({"type": "capstonepick", "field": "challenge", "progressKey": PK, "flag": "challenge", "promptId": "agri-m10-challenge", "title": "Your challenge",
     "intro": "Pick a problem you care about. Think about your own street, school or city, including St. Louis.",
     "options": [
         {"id": "deserts", "label": "Food deserts", "text": "Neighborhoods with little fresh food nearby. You met this idea, and why some prefer the word food apartheid, in Module 9."},
         {"id": "resilience", "label": "Climate resilience", "text": "Helping a place handle heat, storms and drought. See Modules 8 and 9."},
         {"id": "water", "label": "Water access", "text": "Having enough clean water for people and plants. See Module 5."},
         {"id": "soil", "label": "Soil restoration", "text": "Bringing tired or damaged soil back to life. See Modules 1, 2 and 5."},
         {"id": "youth", "label": "Youth education", "text": "Helping young people learn to grow, cook and lead. This whole course is part of that."},
         {"id": "share", "label": "Share and store food", "text": "Making sure harvests are shared and kept, so food is not wasted and no one goes without. See Module 9."}],
     "done": "Good. Keep this challenge in mind. Everything you build next is about it."})

# ------------------------------------------------------------ exemplars
add({"type": "phase", "phase": "lens", "title": "Learn from two sample plans", "minutes": "8 min"})
add({"type": "paragraph", "text": "Before you design your own plan, read two. They were written for this course as examples. They are not real organizations, and your plan can be completely different. Each one answers the same six questions you will answer."})
add({"type": "tapline", "title": "Sample plan 1: A neighborhood with no fresh food nearby", "prompt": "Tap each part of the plan.",
     "points": [
         {"name": "Problem", "text": "The nearest place to buy fresh vegetables is far away, and many families walk or take the bus. The corner store sells mostly packaged food."},
         {"name": "Root cause", "text": "Decisions made long ago, like redlining, drew money away from this neighborhood, so big grocery stores did not build here. Many households have no car."},
         {"name": "Stakeholders", "text": "Residents, the corner store owner, a church with an empty lot, local teens, elders who know how to garden, and the city."},
         {"name": "Resources", "text": "An empty lot, donated tools, compost, the gardening knowledge of elders and the energy of teens, plus a free soil test."},
         {"name": "Actions", "text": "Test the soil for lead. Build raised beds and a community garden. Run a weekly produce stand. Use Booker T. Whatley's idea of a membership club: families pay a small amount up front, or work shifts, for a share of the harvest. Ask the corner store to stock the garden's produce."},
         {"name": "Expected impact", "text": "Fresh food within walking distance, paid work and leadership for teens, and more local control over food. To check it, count harvest weeks, households served and how many neighbors help."}],
     "after": "Notice that the plan starts from what neighbors already have, and names who has to be at the table."})
add({"type": "tapline", "title": "Sample plan 2: Bringing a schoolyard patch back to life", "prompt": "Tap each part of the plan.",
     "points": [
         {"name": "Problem", "text": "A patch of schoolyard is hard, pale and bare. Nothing grows there, and rain runs off it."},
         {"name": "Root cause", "text": "The soil has lost organic matter and soil life, it is packed down by years of footsteps, and nothing has covered it. You learned in Modules 1 and 2 why those things matter."},
         {"name": "Stakeholders", "text": "Scholars, teachers, the school custodian, neighbors who compost, and the local garden group."},
         {"name": "Resources", "text": "Leaves, food scraps, cardboard, mulch, a jar test, a soil test and a season of patient work."},
         {"name": "Actions", "text": "Test the soil, including for lead. Loosen it gently, cover it with cardboard and mulch, add compost, then plant a cover crop such as cowpeas, the way Carver taught crop rotation. Keep the soil covered all year."},
         {"name": "Expected impact", "text": "Over a few seasons the soil should look darker and crumblier, hold more water and support more life. Track it with photos, the jar test and a worm count."}],
     "after": "This plan uses a leverage point from Module 1: organic matter. Small, steady care to one link improves the links above it."})
add({"type": "image", "src": "/media/agriculture/m10/umaria-women-planting.jpg", "alt": "Two women in saris tend red soil. One stands holding a hand tool and one kneels beside an orange bowl of compost, ready to plant a tree.", "narrow": True,
     "caption": "Two women prepare a planting spot with compost in Umaria district, Madhya Pradesh, India. Soil care and tree planting are shared work in many places.",
     "credit": {"text": "Photo: Wikimedia Commons contributor (author named on the file page)", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Women_planting_a_tree,_Umaria_district,_MP,_India.jpeg", "sourceLabel": "Women planting a tree, Umaria district, MP, India, Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": "Resized only"}})
add({"type": "callout", "variant": "remember", "title": "It does not have to be perfect", "text": "Your project does not have to be perfect. It just needs to show your thinking. A strong plan names a real problem, finds its deeper cause, and starts with what a community already has."})

# ------------------------------------------------------------ plan builder
add({"type": "phase", "phase": "lens", "title": "Design your solution", "minutes": "12 min"})
add({"type": "planbuilder", "progressKey": PK, "flag": "planned", "promptId": "agri-m10-plan", "title": "Your solution plan",
     "intro": "Answer the six questions in your own words. A few sentences each is plenty. Use your own community when you can. Please do not use real people's names or addresses.",
     "fields": [
         {"key": "problem", "label": "Problem", "prompt": "What is going wrong, and who feels it?", "starter": "The problem is...", "example": "Many families on one block cannot get fresh food nearby."},
         {"key": "cause", "label": "Root cause", "prompt": "Why does the problem exist? Go deeper than what you can see.", "starter": "This happens because...", "example": "Money and stores left the area decades ago."},
         {"key": "stakeholders", "label": "Stakeholders", "prompt": "Who is affected, and who has to be part of the fix?", "starter": "The people involved are...", "example": "Residents, elders, a school, the store owner, the city."},
         {"key": "resources", "label": "Resources", "prompt": "What does your community already have? Think land, skills, tools, knowledge, time.", "starter": "We already have...", "example": "An empty lot, tools, gardening elders."},
         {"key": "actions", "label": "Actions", "prompt": "What will you do, in order?", "starter": "First we will... then we will...", "example": "Test the soil, build beds, plant, share."},
         {"key": "impact", "label": "Expected impact", "prompt": "What will be different, and how would you know?", "starter": "We will know it worked when...", "example": "Neighbors are eating food from the garden each week."}],
     "done": "That is a real plan. Next, see the whole system around it."})

# ------------------------------------------------------------ map
add({"type": "phase", "phase": "lens", "title": "Map the system", "minutes": "10 min"})
add({"type": "paragraph", "text": "A plan says what you will do. A **systems map** shows why it should work. Move across the map from left to right: the **problem**, its **causes**, its **effects**, the **leverage points** where a change could matter most, and the **outcomes** you hope for. Add up to three short notes in each box."})
add({"type": "stewardmap", "progressKey": PK, "flag": "mapped", "promptId": "agri-m10-map", "title": "Your systems map",
     "intro": "Short phrases work best.",
     "columns": [
         {"key": "problem", "label": "Problem", "hint": "What is wrong?"},
         {"key": "causes", "label": "Causes", "hint": "What makes it happen?"},
         {"key": "effects", "label": "Effects", "hint": "What does it lead to?"},
         {"key": "leverage", "label": "Leverage points", "hint": "Where could a small change help most?"},
         {"key": "outcomes", "label": "Outcomes", "hint": "What do you want instead?"}],
     "leverageKey": "leverage", "leverageAsk": "Which leverage point is the most powerful place to start?",
     "done": "You just did what systems designers do. You found a place where effort goes the farthest."})

# ------------------------------------------------------------ principles
add({"type": "phase", "phase": "lens", "title": "Afro-Indigenous design principles", "minutes": "8 min"})
add({"type": "paragraph", "text": "Good design has values behind it. Communities across Africa and the African diaspora have designed with the land and with each other for a very long time. You have met many of their ideas in this course. These five principles can guide your plan. Choose the ones that fit it best."})
add({"type": "image", "src": "/media/agriculture/m10/tree-planting-ghana.jpg", "alt": "A group of people in matching Green Ghana Project shirts plant a young tree seedling together outdoors, with a Forestry Commission sign for Green Ghana Day in the background.",
     "caption": "Planting together on Green Ghana Day, 10 June 2022. Collective care and long-term thinking look like this: many hands, one seedling, a shared future.",
     "credit": {"text": "Photo: Wikimedia Commons contributor (author named on the file page)", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tree_planting_in_Ghana_2.jpeg", "sourceLabel": "Tree planting in Ghana 2.jpeg, Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": "Resized only"}})
add({"type": "principlespick", "progressKey": PK, "flag": "principles", "promptId": "agri-m10-principles", "title": "Choose your guiding principles",
     "principles": [
         {"id": "land", "label": "Respect the land", "text": "Treat soil, water and plants as living partners, not just resources.", "example": "The Konso terraces hold soil and water on steep hills."},
         {"id": "knowledge", "label": "Community knowledge", "text": "People who live in a place know things that experts may miss. Ask them and listen.", "example": "Farmers in Burkina Faso read trees and clouds to plan planting."},
         {"id": "regeneration", "label": "Regeneration", "text": "Leave the soil, the water and the community better than you found them.", "example": "Carver's crop rotation and compost put life back in tired soil."},
         {"id": "care", "label": "Collective care", "text": "Share the work and the harvest, so no one carries a hard time alone.", "example": "Fannie Lou Hamer's Freedom Farm Cooperative fed families in need."},
         {"id": "future", "label": "Long-term thinking", "text": "Plan for the children who will inherit the work, not only for this season.", "example": "Seed saving passes crops chosen over many years to the next generation."}],
     "ask": "How will your chosen principles show up in your plan?",
     "done": "Design with values lasts longer than design with only tools."})

add({"type": "career", "role": "Agricultural scientist, farm organizer and builder of direct markets",
     "text": "**Booker T. Whatley** (1915 to 2005) was born in Anniston, Alabama, and became a horticulture professor at Tuskegee University. He saw small farms, and many Black-owned farms in particular, struggling to compete and to keep their land. So he designed a different system. In what he called a **clientele membership club**, customers paid up front for a season of food and could come to the farm and pick their own. The farmer gets a guaranteed market and steady cash, and the community gets fresh food it helped pay for. Historians and writers date his ideas to the 1960s or the early 1970s, and many credit them as roots of today's community supported agriculture, or CSA. He did not invent that name.\n\nWhatley was doing systems design: he asked who the farm's customers were, where the money flowed, and how to loop it back to the land and the farmer. People do this kind of work today as **agricultural entrepreneurs**, **community organizers** and **urban planners**."})

# ------------------------------------------------------------ commitment
add({"type": "image", "src": "/media/agriculture/m10/tree-planting-kaduna-2.jpg", "alt": "A man in a black cap and a bright safety vest kneels on red soil and plants a young tree seedling with green leaves.", "narrow": True,
     "caption": "Planting a seedling in Kaduna, Nigeria. A first small step, taken by one person, starts the change.",
     "credit": {"text": "Photo: Wikimedia Commons contributor (author named on the file page)", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tree_planting_kaduna.jpg", "sourceLabel": "Tree planting kaduna.jpg, Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": "Resized only"}})
add({"type": "phase", "phase": "lens", "title": "Make a commitment", "minutes": "5 min"})
add({"type": "commitment", "progressKey": PK, "flag": "committed", "promptId": "agri-m10-commit", "title": "Your action commitment",
     "intro": "A plan matters when someone acts on it. Start small and real.",
     "fields": [
         {"key": "action", "label": "One action I will take in my community is...", "starter": "One action I will take in my community is..."},
         {"key": "step", "label": "My first small step", "starter": "My first step is..."},
         {"key": "when", "label": "When I will do it", "starter": "I will do it by..."}],
     "done": "That is a promise to yourself and to your community. Keep it, and tell someone you trust."})

# ------------------------------------------------------------ ledger
add({"type": "phase", "phase": "ledger", "title": "Your Final Systems Ledger", "minutes": "8 min"})
add({"type": "systemsledger", "promptId": "agri-m10-ledger", "moduleOrder": 10, "noPlot": True, "progressKey": PK, "title": "Final Systems Ledger",
     "intro": "One last time, take stock of the system you chose. Where does it stand today, and what do you want it to become?",
     "levels": [
         {"key": "food_security", "label": "Food security", "options": ["fragile", "stable", "strong"]},
         {"key": "environmental_risk", "label": "Environmental risk", "options": ["low", "medium", "high"]},
         {"key": "power_and_access", "label": "Power and access", "options": ["limited", "moderate", "strong"]}],
     "writes": [
         {"key": "chain", "label": "My chain reaction.", "hint": "If we change ____, it will affect ____, which will lead to ____."},
         {"key": "loop", "label": "My feedback loop.", "hint": "Positive change → community strength → sustainability → positive change. Write your own version using your plan."},
         {"key": "leverage", "label": "My leverage point.", "hint": "The most powerful place to intervene is ____ because ____."}]})

# ------------------------------------------------------------ course-long ledger recap
add({"type": "phase", "phase": "ledger", "title": "Your journey through the course", "minutes": "5 min"})
import json as _json
_mods = []
for _n in range(1, 10):
    _d = _json.load(open(f"src/content/drafts/roots-and-resilience-m{_n}.json"))
    _lv = [b for b in _d["body"]["blocks"] if b["type"] == "systemsledger"][0]["levels"]
    _t = {6: "Foodways and Wellness", 9: "Climate Change and Climate Justice"}.get(_n) or _d["title"].split(":")[0]
    _mods.append({"order": _n, "title": _t, "levels": [{"key": l["key"], "label": l["label"]} for l in _lv]})
_mods.append({"order": 10, "title": "Systems Design for Liberation", "levels": [{"key": "food_security", "label": "Food security"}, {"key": "environmental_risk", "label": "Environmental risk"}, {"key": "power_and_access", "label": "Power and access"}]})
add({"type": "ledgerrecap", "title": "Every ledger you filled in", "intro": "Each module asked you to rate part of the system. Here they all are, in one place, with the choices you made.",
     "empty": "Nothing saved for this module on this device.", "modules": _mods,
     "note": "Look for the words that come back, like water, nutrients and power. The same links kept showing up because they are connected. The ledgers are kept on this device. Your saved writing is in your Portfolio.",
     "noneNote": "Your ledgers are kept on the device you used for each module. If this page is empty, you may have used a different device or browser."})
add({"type": "reflection", "promptId": "agri-m10-recap-reflection", "variant": "optional", "prompt": "Look at your ledgers from the first module to the last. What changed the most in how you see the system?", "placeholder": "What changed the most is..."})

# ------------------------------------------------------------ check, reflect, badge, certificate
add({"type": "phase", "phase": "check", "title": "Check your work", "minutes": "6 min"})
add({"type": "rubriccheck", "title": "Rubric", "progressKey": PK, "promptId": "agri-m10-rubric",
     "levels": ["Advanced", "Proficient", "Developing"],
     "rows": [
         {"skill": "Systems thinking", "means": "You showed how the parts connect", "levels": ["Clear links across several parts", "Some links", "Parts listed on their own"]},
         {"skill": "Root causes", "means": "You looked deeper than the surface problem", "levels": ["Deep and well explained", "Partly explained", "Only the surface"]},
         {"skill": "Community", "means": "You started from the people and what they already have", "levels": ["Strong and specific", "Some detail", "Vague"]},
         {"skill": "Leverage and action", "means": "You chose a smart place to start and a real action", "levels": ["Clear and doable", "Basic", "Unclear"]}],
     "labels": {"skill": "Skill", "means": "What It Means", "selfCheck": "Check your own project. Be honest: this is how you grow.", "complete": "Complete my check", "completed": "Check complete", "error": "That did not save. Check your connection and try again."}})
add({"type": "reflection", "promptId": "agri-m10-final-reflection", "variant": "exit_ticket", "prompt": "What does liberation look like in your ecosystem?", "placeholder": "In my ecosystem, liberation looks like..."})
add({"type": "badgeunlock", "badge": "Systems Steward", "progressKey": PK, "promptId": "agri-m10-badge",
     "requires": [
         {"flag": "role", "label": "Choose your role"},
         {"flag": "challenge", "label": "Choose your challenge"},
         {"flag": "planned", "label": "Build your solution plan"},
         {"flag": "mapped", "label": "Map your system and find the leverage point"},
         {"flag": "principles", "label": "Choose your design principles"},
         {"flag": "committed", "label": "Make your action commitment"},
         {"flag": "ledger", "label": "Save your final Systems Ledger"},
         {"flag": "reviewed", "label": "Check your work with the rubric"}],
     "labels": {"lockedTitle": "Systems Steward", "lockedIntro": "Finish your capstone to unlock this badge:", "unlocked": "Systems Steward Unlocked", "message": "You understand how land, food, health,\nclimate and power connect,\nand you designed a way to change them.", "pinned": "Pinned to your Portfolio.", "error": "Your badge did not save. Check your connection and reload this page."}})
add({"type": "stewardcert", "progressKey": PK, "requires": ["role", "challenge", "planned", "mapped", "principles", "committed", "ledger", "reviewed"], "commitKey": "action",
     "title": "Your certificate", "lockedText": "Finish every step above and your certificate appears here.",
     "course": "Roots and Resilience", "certTitle": "Systems Steward of the Earth", "certLine": "has completed the Roots and Resilience capstone",
     "footer": "Soil, plants, food, health, community, climate and power. One system.",
     "button": "Download certificate (image)", "note": "There is a blank line for your name. Write it in by hand if you want to."})
add({"type": "callout", "variant": "ritual", "title": "You are a Systems Steward of the Earth", "text": "You can read a system, find where it hurts, find where a small change can help, and ask who needs to be at the table. Take your commitment out into your community. The soil, the seeds and the people are waiting."})

add({"type": "sources", "items": [
    {"label": "Smithsonian Magazine, You Can Thank Black Horticulturist Booker T. Whatley for Your CSA", "url": "https://www.smithsonianmag.com/innovation/you-can-thank-black-horticulturist-booker-t-whatley-your-csa-180977771/"},
    {"label": "Rutgers SEBS/NJAES, Booker T. Whatley, Black innovator who reshaped farming", "url": "https://sebsnjaesnews.rutgers.edu/2022/02/booker-t-whatley-gsnb57-phd-horticulture-black-innovator-who-reshaped-farming/"},
    {"label": "Grist, The CSA has roots in Black history", "url": "https://grist.org/looking-forward/the-csa-has-roots-in-black-history/"},
    {"label": "Mother Earth News, CSAs rooted in Black history", "url": "https://www.motherearthnews.com/organic-gardening/csas-rooted-in-black-history-zbcz1502/"},
    {"label": "University of California Agriculture and Natural Resources, The History of Community Supported Agriculture", "url": "https://ucanr.edu/node/113976"},
    {"label": "Kentucky Ag News, Kentucky CSA inspired by the godfather of the CSA", "url": "https://kyagr.com/ky-agnews/2023/Kentucky-CSA-inspired-by-godfather.html"},
    {"label": "Detroit Black Community Food Security Network and D-Town Farm (see Module 9 sources)", "url": "https://americanhistory.si.edu/ne/node/33040"}]})
add({"type": "nextmodule", "text": "You have finished the Roots and Resilience course.", "button": "Back to the classroom"})

write(10, "Systems Design for Liberation: From Knowledge to Action", "/media/agriculture/covers/roots-10.jpg", B, "DRAFT 2026-12-13 (awaiting Hero approval)")
