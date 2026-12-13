"""Builds the Roots and Resilience Module 5 draft, Crop Care Systems: Water,
Pests and Compost, from Hero's outline. Writes
src/content/drafts/roots-and-resilience-m5.json. All copy is NEW and awaits
Hero's approval before it goes live."""
import json
import re

SLUG = "roots-and-resilience"
LAYERS = {"foundations": "Foundations", "explorer": "Deep Dive", "foundationsHint": "Clear language, lots of visuals", "explorerHint": "More detail, more chemistry"}


PROSE = {"paragraph", "deepdive", "callout", "career", "meta", "vocab", "quiz", "sources", "reflection"}


def plain(x):
    """Interactive components render plain text, so drop bold markers there."""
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
    open(f"src/content/drafts/{SLUG}-m{order}.json", "w").write(s)
    print(f"m{order}:", len(blocks), "blocks")







# ---------------------------------------------------------------- Module 5
B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **farm systems designer**: someone who plans how water, pests and compost work together so that crops and soil both stay healthy.",
     "minutes": "About 75 minutes. The hands-on lab and the Deep Dive each add about 15 minutes.",
     "realWorld": "How can a farm protect its crops from drought, insects and worn-out soil without wrecking the land that feeds it?", "softSkills": ["Systems thinking", "Problem solving", "Weighing trade-offs"], "career": "Farmer-innovator"})
add({"type": "image", "src": "/media/agriculture/m5/garden-ecosystem.svg", "alt": "An original drawing of a garden: a sun and a rain cloud over a mulched garden bed with growing plants, a ladybug on a leaf, and a steaming compost pile.",
     "caption": "A healthy garden is a system. Water, helpful insects, mulch and compost all work together.", "credit": {"text": "Original illustration made for SoveU"}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **compare** ways of watering, **explain** how mulch protects soil, **match** natural pest control methods to the problems they solve, **describe** how compost turns waste into food for soil, and **design** a small farm system and see what it does to crop health."})
add({"type": "phase", "phase": "engage", "title": "A garden in trouble", "minutes": "10 min"})
add({"type": "paragraph", "text": "In Module 4 you saw that plants need the right nutrients in balance. But even well-fed soil can fail a crop. A dry spell can wilt it in days. A swarm of insects can strip its leaves. Old, tired soil can leave it pale and small.\n\nFarmers have faced these three problems for as long as there has been farming: **too little or too much water**, **pests**, and **soil that wears out**. Over thousands of years, farming communities on every continent built clever answers to all three.\n\nThe best answers do not fight nature one problem at a time. They design the whole farm as one **system**, so that fixing one thing helps the others. In this module you will see how."})
add({"type": "vocab", "terms": [
    {"term": "Irrigation", "meaning": "Bringing water to crops by a method people plan, instead of waiting only for rain."},
    {"term": "Evaporation", "meaning": "Water turning into vapor and rising into the air. Wet soil in sun and wind loses water this way."},
    {"term": "Mulch", "meaning": "A layer of material, like straw, leaves or grass, spread over the soil to protect it."},
    {"term": "Pest", "meaning": "An animal, plant or germ that harms a crop. A weed is a plant pest."},
    {"term": "Beneficial insect", "meaning": "An insect that helps the farmer, for example by eating pests or by pollinating flowers."},
    {"term": "Integrated pest management (IPM)", "meaning": "A step-by-step way to handle pests that starts with watching and the gentlest methods, and uses stronger tools last."},
    {"term": "Compost", "meaning": "Plant and food waste that has been broken down by tiny living things into dark, crumbly, nutrient-rich material."}]})
add({"type": "phase", "phase": "explain", "title": "Water: too little, too much, or just right", "minutes": "15 min"})
add({"type": "paragraph", "text": "Plants are mostly water, and they move it from the soil, through the roots and stems, and out of the leaves. If the soil runs dry, the plant wilts. If the soil is soaked for too long, roots cannot get air and can rot.\n\nSo how a farmer **delivers** water matters as much as how much. Try three methods. **Drip irrigation** sends water slowly through tubes right to the roots. **Overhead watering** sprays it over the whole plant, like rain. And with **no watering**, the crop depends on the sky."})
add({"type": "image", "src": "/media/agriculture/m5/drip-irrigation.webp", "alt": "A close-up of a drip irrigation emitter with a single water drop hanging from it.", "caption": "A drip emitter releases water one drop at a time, right where the plant needs it.", "small": True, "credit": {"text": "Photo from the U.S. Geological Survey Water Science School, public domain", "sourceUrl": "https://www.usgs.gov/media/images/drip-irrigation-system-slowly-drip-needed-water-irrigation", "sourceLabel": "USGS"}})
add({"type": "irrigation", "title": "Water the roots, or the whole plant?", "intro": "Pick a way to water and a kind of week. Watch what happens to the plant. Try all six combinations.",
     "modes": [{"id": "drip", "label": "Drip irrigation"}, {"id": "overhead", "label": "Overhead sprinkler"}, {"id": "none", "label": "No watering"}],
     "weather": [{"id": "dry", "label": "A dry week"}, {"id": "rain", "label": "A rainy week"}],
     "outcomes": {
         "drip": {"dry": {"state": "healthy", "title": "Healthy and steady", "text": "Drip lines put water straight on the soil at the roots, so very little is lost to evaporation or runoff. Extension programs report drip systems using water at over 90 percent efficiency."},
                  "rain": {"state": "healthy", "title": "Healthy", "text": "The rain does the work, and the drip line can stay off. The leaves stay mostly dry, which helps keep leaf diseases away."}},
         "overhead": {"dry": {"state": "healthy", "title": "Healthy, but wasteful", "text": "The plant gets water, but a lot is lost before it reaches the roots. Sprinklers and hand watering often reach only about 50 to 70 percent efficiency, because spray drifts and evaporates in sun and wind."},
                      "rain": {"state": "disease", "title": "Leaf disease risk", "text": "Rain plus a sprinkler means leaves stay wet for a long time. Many fungi and bacteria spread on wet leaves, so the pale spots on this plant are a warning sign."}},
         "none": {"dry": {"state": "wilting", "title": "Wilting", "text": "Without rain or watering the soil dries out, the plant loses more water than its roots can supply, and it droops. A long dry spell can kill the crop."},
                  "rain": {"state": "healthy", "title": "Healthy, this time", "text": "Rain filled the soil and the crop grows. But farms that depend on rain alone can lose a whole harvest when the rain is late, which is why farming communities built the water-saving systems you will see next."}}},
     "done": "Notice the pattern: watering **at the roots, at the right time** wastes the least water and keeps leaves dry. Next you will see how farming communities around the world have kept water on the land for centuries."})
add({"type": "reflection", "promptId": "agri-m5-water-think", "variant": "optional", "prompt": "Which watering method wastes the least water, and why?", "placeholder": "The method that wastes the least water is..."})
add({"type": "phase", "phase": "lens", "title": "Water wisdom around the world", "minutes": "12 min"})
add({"type": "paragraph", "text": "Long before pipes and pumps, farming communities learned to **catch** water, **slow** it down and **hold** it in the soil. These are not old-fashioned tricks. Many are still used today, and scientists study them for ideas about farming in a hotter, drier world.\n\nTap each gold dot on the map to see one tradition."})
add({"type": "waterwisdom", "title": "Water wisdom map", "intro": "Five traditions, five places. Tap a dot, or choose from the list below the map.", "promptId": "agri-m5-water-wisdom",
     "methods": [
         {"id": "zai", "name": "Zaï pits", "where": "Burkina Faso", "pins": [[-1.5, 12.5]],
          "how": "Farmers dig small pits in hard, dry ground, fill them with compost or manure, and plant seeds in the pits. You met zaï in Module 2.",
          "why": "Each pit catches rain and holds it near the seed instead of letting it run off the crusted soil.",
          "impact": "The compost feeds the plants, and the pits can turn bare ground into farmland again."},
         {"id": "terraces", "name": "Terraces", "where": "Konso, Ethiopia, and Moray, Peru", "pins": [[37.4, 5.3], [-72.2, -13.3]],
          "how": "Farmers build steps into a hillside with stone walls. The Konso terraces in Ethiopia, built by hand over hundreds of years, are a UNESCO World Heritage site, and the walls can stand up to about five meters high. At Moray, in the Andes of Peru, the Inca built rings of circular terraces.",
          "why": "Flat steps slow the water running downhill, so it soaks in instead of rushing away. In Konso, water seeps from one terrace down to the next.",
          "impact": "Terraces protect soil from washing away, make steep land farmable, and at Moray, the rings also create different small climates."},
         {"id": "mulching", "name": "Mulching", "where": "Farms worldwide, with banana growers in Uganda, Tanzania and Rwanda as one example", "pins": [[30.0, -1.0]],
          "how": "Farmers cover the soil with grass, banana leaves, straw or other plant material. Banana growers in East Africa use grass or leaf mulch around their plants.",
          "why": "The cover shades the soil, so less water evaporates, and it keeps weeds down.",
          "impact": "As the mulch rots it adds organic matter, which feeds soil life and helps the soil hold even more water."},
         {"id": "chinampas", "name": "Chinampas", "where": "Xochimilco, Mexico", "pins": [[-99.1, 19.3]],
          "how": "In the shallow lakes near Mexico City, farmers built raised garden strips from layers of lake mud and plants, separated by canals. People still farm them today.",
          "why": "The canals sit right beside the beds, and water rises into the soil by itself, so crops stay watered.",
          "impact": "Fresh mud from the canals is added to the beds as fertilizer. Chinampas fed very large numbers of people in the 1400s and 1500s."},
         {"id": "rainwater", "name": "Rainwater harvesting", "where": "The Caribbean and across Africa", "pins": [[-70.0, 18.5], [24.0, -22.0]],
          "how": "People collect rain from roofs and the ground into tanks, cisterns and ponds. Caribbean communities have used rooftop catchments and cisterns for more than 300 years.",
          "why": "Rain falls in short bursts. Storing it means the water is there when the dry days come.",
          "impact": "Studies from sub-Saharan Africa find that capturing and storing rainwater can raise crop yields."}],
     "ask": "Which method would help most in a drought?",
     "drought": {"zai": "Zaï pits help most where the soil is hard and crusted and rain comes in short, heavy bursts. They put a small store of water and compost right at the seed.",
                 "terraces": "Terraces help most on steep land, where water would otherwise rush downhill. They give rain time to soak in.",
                 "mulching": "Mulch helps nearly anywhere, because it works on any farm: it keeps the soil you already have from drying out. It is also cheap.",
                 "chinampas": "Chinampas help most where there is a lake or a high water table to draw from. They are a way of farming with the water instead of away from it.",
                 "rainwater": "Rainwater harvesting helps most where rain comes in short wet seasons, because it stores water for the long dry stretch."},
     "after": "There is no single right answer. The best method depends on the land: how steep it is, what the soil is like, and where the water is. That is exactly how a farm systems designer thinks."})
add({"type": "image", "src": "/media/agriculture/m5/moray-terraces.webp", "alt": "Circular stone terraces stepping down into a bowl-shaped hollow in the Andes of Peru, covered in green grass, with a few tiny visitors far below.", "caption": "The ring terraces at Moray, Peru, built by the Inca. Each ring sits at a different depth, so each has its own small climate.", "credit": {"text": "Photo by McKay Savage, uploaded to World History Encyclopedia by Mark Cartwright", "sourceUrl": "https://www.worldhistory.org/image/3568/inca-agricultural-terracing/", "sourceLabel": "World History Encyclopedia", "licenseLabel": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0/", "adapted": "Resized."}})
add({"type": "image", "src": "/media/agriculture/m5/chinampas-landsat.webp", "alt": "A satellite image of southern Mexico City. Dark green strips of chinampa farmland and canals run between gray city blocks near Xochimilco Ecological Park.", "caption": "Chinampas still show up from space. The dark green strips near Xochimilco are farm plots surrounded by canals, with Mexico City pressing in on every side.", "narrow": True, "credit": {"text": "NASA Earth Observatory image by Lauren Dauphin, using Landsat data from the U.S. Geological Survey", "sourceUrl": "https://earthobservatory.nasa.gov/images/150719/relic-chinampas-in-mexico-city", "sourceLabel": "NASA Earth Observatory"}})
add({"type": "deepdive", "title": "Deep Dive: why these methods work", "text": "All five traditions use the same few ideas. **Slow the water down.** Terraces, pits and mulch stop rain from racing off the land. **Cover the soil.** Mulch and plant cover cut evaporation. **Store it.** Cisterns, canals and soil full of organic matter all hold water for later. **Build the soil.** Compost and mud add organic matter, which acts like a sponge.\n\nNotice what is missing: none of these needs a power plant. Many use the farmers' knowledge of one particular place. That is why a method that works well in Burkina Faso may need changes in the Andes."})
add({"type": "phase", "phase": "explore", "title": "Mulch: a blanket for the soil", "minutes": "10 min"})
add({"type": "paragraph", "text": "Of all the water-saving ideas, **mulch** may be the simplest. A layer of straw, leaves or grass about 2 to 4 inches deep keeps the sun and wind off the soil. University extension programs list the same benefits again and again: less evaporation, fewer weeds, steadier soil temperature, and organic matter added as the mulch breaks down.\n\nTest it. Spread mulch on your bed, then slide through the days after the last rain and compare it with bare soil."})
add({"type": "mulchlab", "title": "Mulch lab", "intro": "The left bed is bare soil. The right bed is yours. Spread mulch, then slide the days.",
     "days": [0, 1, 2, 3, 4, 5],
     "bare": [100, 55, 35, 22, 15, 10], "mulch": [100, 82, 68, 57, 48, 40],
     "notes": ["Right after rain, both beds are full of water.", "One day later, the bare soil has already lost almost half.", "Two days later, bare soil is drying fast. Mulched soil is still damp.", "Three days later, bare soil is dry. Mulched soil still holds a good share.", "Four days later, the bare bed is nearly dry. The mulched bed has water left for the roots.", "Five days later, the bare bed is bone dry. The mulched bed is still moist enough to keep plants alive."],
     "caveat": "These numbers are a simple model to show the pattern. Real soil depends on sun, wind, soil type and how thick the mulch is.",
     "done": "Mulch is a blanket for the soil: it keeps water in, keeps weeds out and feeds soil life as it rots."})
add({"type": "quiz", "title": "Quick check", "promptId": "agri-m5-mulch-check", "questions": [
    {"q": "How does mulch help a garden during a dry spell?", "options": ["It shades the soil, so less water evaporates", "It makes it rain", "It removes the roots' need for water"], "answer": 0, "explain": "A layer of mulch keeps sun and wind off the soil, which slows evaporation."}]})
add({"type": "phase", "phase": "explore", "title": "Pests and the people who outsmart them", "minutes": "18 min"})
add({"type": "paragraph", "text": "Now the second problem: **pests**. Every crop has insects, fungi or weeds that want to eat or crowd it. The quick answer is a strong chemical spray. But a spray that kills pests can also kill the insects that eat pests, and the pests often come back first.\n\nSee it for yourself. Aphids are tiny insects that suck sap from leaves. Your leaf has an aphid problem. Pick what to do."})
add({"type": "image", "src": "/media/agriculture/m5/ladybug-aphid.webp", "alt": "A black and cream spotted ladybug on a green leaf, eating a small pale yellow aphid while a second aphid blurs in the background.", "caption": "A lady beetle eating a pea aphid. Ladybugs and their larvae are among a garden's best aphid control.", "narrow": True, "credit": {"text": "Photo by Scott Bauer, USDA Agricultural Research Service (image K5812-17)", "sourceUrl": "https://aglab.ars.usda.gov/fuel-your-curiosity/insects/fighting-insect-pests-insect-friends", "sourceLabel": "USDA ARS"}})
add({"type": "aphidchoice", "title": "The aphid choice", "intro": "Try each choice and compare the short-term and the long-term result.", "ask": "What do you do about the aphids?",
     "start": {"aphids": 14, "helpers": 1}, "note": "Dot counts are an illustration of the pattern, not a measurement.",
     "choices": [
         {"id": "spray", "label": "Spray a strong insecticide", "title": "Spray everything", "now": "Most aphids die fast, and so do the ladybugs and other helpers.", "later": "Aphids multiply much faster than the insects that eat them, so they can rebound with no predators left to slow them down.", "nowAphids": 2, "nowHelpers": 0, "laterAphids": 30, "laterHelpers": 0},
         {"id": "ladybugs", "label": "Buy and release ladybugs", "title": "Release ladybugs", "now": "A few aphids get eaten, but most purchased ladybugs fly away. Studies report that around 95 percent of released beetles leave within two days.", "later": "The results are small and short-lived. Ladybug larvae are the real aphid eaters, and they only stay where there is food and shelter.", "nowAphids": 12, "nowHelpers": 5, "laterAphids": 16, "laterHelpers": 2},
         {"id": "marigolds", "label": "Plant marigolds and other flowers nearby", "title": "Plant flowers for helpers", "now": "Not much changes right away.", "later": "Flowers feed and shelter helpful insects, so wild ladybugs and lacewings stay and eat aphids. Note that marigolds are proven against some root nematodes, but scientists find little evidence that they repel aphids. The benefit here comes from the flowers feeding helpers.", "nowAphids": 14, "nowHelpers": 1, "laterAphids": 7, "laterHelpers": 6},
         {"id": "nothing", "label": "Watch and wait", "title": "Watch first", "now": "The aphids stay, and so do any ladybugs already there.", "later": "Local ladybugs usually find an aphid patch within a week or two and lay eggs there. Small numbers of aphids often do little harm, and watching first is the first step of IPM.", "nowAphids": 16, "nowHelpers": 2, "laterAphids": 8, "laterHelpers": 6}],
     "after": "Notice what the best results share: they **work with the food web** instead of against it. This is the idea behind integrated pest management."})
add({"type": "phase", "phase": "explore", "title": "Match the pest to the natural solution", "minutes": "10 min"})
add({"type": "paragraph", "text": "Farmers have built many natural ways to protect crops. Each one fits a particular problem. Match them."})
add({"type": "pestmatch", "title": "Pest control match", "intro": "Tap a problem on the left, then the natural solution that fits on the right.", "promptId": "agri-m5-pest-match",
     "first": "Pick a problem first.",
     "pests": [
         {"id": "nematodes", "text": "Tiny root worms called root-knot nematodes are damaging tomato roots.", "answer": "companion"},
         {"id": "maize", "text": "Stemborer moths and a parasitic weed called striga are wrecking a maize field in East Africa.", "answer": "pushpull"},
         {"id": "caterpillars", "text": "A few plants have leaves chewed by caterpillars.", "answer": "handpick"},
         {"id": "aphids", "text": "Aphids are covering the young leaves of a bean plant.", "answer": "beneficial"},
         {"id": "buildup", "text": "A bed planted with tomatoes year after year keeps getting the same diseases.", "answer": "rotation"}],
     "solutions": [
         {"id": "companion", "name": "Companion planting", "text": "Grow a second plant beside the crop to protect it. Some marigolds can reduce certain nematodes in the soil."},
         {"id": "pushpull", "name": "Push-pull farming", "text": "One plant pushes pests away from the crop, and another pulls them to a trap plant."},
         {"id": "handpick", "name": "Hand-picking, then careful sprays", "text": "Remove pests by hand first. Use a spray only as a last step, and test it on a few leaves."},
         {"id": "beneficial", "name": "Helpful insects", "text": "Feed and shelter the insects that eat pests."},
         {"id": "rotation", "name": "Crop rotation", "text": "Move each plant family to a new spot each year."}],
     "right": {
         "nematodes": "Yes. Some marigold types have been shown to suppress root-knot nematodes in the soil, which is a case where the evidence is good.",
         "maize": "Yes. In push-pull, scientists at icipe in Kenya and their partners planted desmodium between the maize rows to push stemborer moths away and to suppress striga, and Napier grass around the field to pull the moths in. Desmodium also fixes nitrogen and adds organic matter.",
         "caterpillars": "Yes. When only a few plants are hit, picking the caterpillars off by hand is often enough. Home-made sprays have mixed results and some can harm helpful insects, so they are a careful last step.",
         "aphids": "Yes. Ladybug larvae, lacewings and other helpers eat aphids, and they stay when the garden has flowers and is not sprayed with broad-spectrum poisons.",
         "buildup": "Yes. Pests and diseases that love one plant family build up in the soil when the same family grows there every year. Rotating families, often over 2 to 3 years or more, breaks that cycle."},
     "wrong": "Not quite.", "hints": {"nematodes": "Think of a plant that grows beside the crop.", "maize": "This one uses two plants with opposite jobs.", "caterpillars": "Only a few plants are affected, so a very gentle method fits.", "aphids": "Think about who eats aphids.", "buildup": "The problem is staying in one place."},
     "done": "Every match is a way of **designing the farm** so the pest is not welcome, rather than only reacting after the damage."})
add({"type": "image", "src": "/media/agriculture/m5/push-pull-plots.webp", "alt": "Two experimental maize plots side by side in Kenya, with trees and a hedge behind. According to the photo's description, the plot on the right is maize grown with desmodium and the plot on the left is maize grown alone.", "caption": "Two test plots at the icipe research station in Mbita, Kenya. On the right, maize grown with desmodium (push-pull). On the left, maize grown alone and infested with striga weed.", "credit": {"text": "Photo by Ethan Bass, 2017", "sourceUrl": "https://en.wikipedia.org/wiki/File:Push_pull_intercropping_plots.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": "Resized."}})
add({"type": "deepdive", "title": "Deep Dive: push-pull in detail", "text": "Striga is a parasitic plant that attaches to maize roots and steals water and nutrients, and it can cause up to 100 percent yield loss in the worst fields. In push-pull, desmodium planted between the rows repels stemborer moths (the **push**), and it also suppresses striga. Napier grass planted along the edge attracts the moths so they lay eggs there instead (the **pull**).\n\nOn-farm studies in Kenya found lower stemborer damage and fewer striga plants than in maize grown alone. The same system has also been used against fall armyworm. Notice that one design solves two pest problems and also improves the soil, because desmodium is a legume that adds nitrogen."})
add({"type": "phase", "phase": "lens", "title": "Think like a pest manager", "minutes": "10 min"})
add({"type": "paragraph", "text": "Scientists and farmers use a method called **integrated pest management (IPM)**. It has a simple order. **Identify** the problem. **Monitor** it. Decide on a **threshold**, the point where the damage is worth acting on. Use the **gentlest methods first**, and use chemicals as a last resort. Then **check** whether it worked.\n\nTry three real-looking cases."})
add({"type": "ipmcase", "title": "IPM cases", "intro": "Choose a case. Pick what you would do first.", "steps": ["Identify", "Monitor", "Threshold", "Gentlest method", "Check"],
     "done": "All three cases follow the same rule: **look closely before you act**.",
     "cases": [
         {"id": "holes", "label": "Holes in the leaves", "clue": "Some cabbage leaves have small holes. You find two green caterpillars on one plant. The rest of the garden looks fine.",
          "choices": [
              {"id": "a", "label": "Spray the whole garden right away", "grade": "poor", "text": "A few caterpillars on one plant is well below the point where spraying is worth it, and a broad spray would also hit helpful insects."},
              {"id": "b", "label": "Look at more plants, pick off the caterpillars you find, and check again in a few days", "grade": "best", "text": "That is scouting. You count the damage, use the gentlest tool, and go back to see whether it is growing."},
              {"id": "c", "label": "Ignore it forever", "grade": "ok", "text": "Light damage may be fine, but pests can grow quickly. You still need to keep watching."}]},
         {"id": "yellow", "label": "Yellow leaves", "clue": "The lower leaves of a pepper plant are turning yellow. You see no insects.",
          "choices": [
              {"id": "a", "label": "Add pesticide, just in case", "grade": "poor", "text": "There is no pest in sight. Yellow leaves have many possible causes, so treating the wrong one wastes effort."},
              {"id": "b", "label": "Check the underside of the leaves, the soil moisture and the nutrients before deciding", "grade": "best", "text": "Yellowing can come from too much or too little water, a nutrient shortage like nitrogen, disease, or insects. Ruling causes out one at a time is the IPM way. Module 4 can help you read the nutrient clues."},
              {"id": "c", "label": "Water it much more", "grade": "ok", "text": "If the soil is dry, that may help, but overwatering also causes yellow leaves. Check the soil first."}]},
         {"id": "mildew", "label": "White powder on leaves", "clue": "The leaves of a squash plant have a white, powdery coating. This is powdery mildew, a fungus. The plants are crowded and watered from above.",
          "choices": [
              {"id": "a", "label": "Space the plants, give them more sun and air, water the soil instead of the leaves, and remove the worst leaves", "grade": "best", "text": "Fungi like crowded, damp, shady leaves. Better airflow, sun and watering at the soil helps. Avoid too much fertilizer."},
              {"id": "b", "label": "Put the infected leaves in the compost pile", "grade": "poor", "text": "Not a good idea. A home compost pile may not get hot enough to kill the fungus, so throw infected leaves away instead."},
              {"id": "c", "label": "Spray water on the leaves every evening", "grade": "poor", "text": "Extra moisture on the leaves can help the problem spread."}]}]})
add({"type": "phase", "phase": "explain", "title": "Compost: where waste becomes nourishment", "minutes": "15 min"})
add({"type": "paragraph", "text": "Now the third problem: **tired soil**. Every harvest takes nutrients out of the ground. Farmers have always put them back. One of the oldest ways is **compost**.\n\nCompost is made by billions of tiny living things, mostly bacteria and fungi, eating plant and food waste. As they eat, they give off heat. A well-built pile can get so hot that it steams, which is a sign the pile is working.\n\nThese tiny workers need four things: **food**, **water**, **air** and enough **bulk** to hold heat. Their food comes in two kinds. **Greens**, like fresh food scraps and manure, are rich in nitrogen. **Browns**, like dry leaves and straw, are rich in carbon. A good rule is about **three parts browns to one part greens** by volume. Build a pile and see."})
add({"type": "compostpile", "title": "Build a compost pile", "intro": "Add scraps, manure and dry leaves. Set the water and air. Watch the temperature inside the pile.",
     "waterOptions": [{"id": "dry", "label": "Dry"}, {"id": "damp", "label": "Damp like a wrung-out sponge"}, {"id": "soggy", "label": "Soggy"}],
     "airOptions": [{"id": "never", "label": "Never turned"}, {"id": "sometimes", "label": "Turned sometimes"}, {"id": "often", "label": "Turned often"}],
     "verdicts": {"hot": "Hot and working. The microbes are active, and heat from their work can kill many weed seeds and germs. Active compost is usually in the range of about 130 to 140 degrees Fahrenheit.", "warm": "Warming up, but not at full speed. A small change in balance, moisture, air or size could push it higher.", "cold": "Cold and slow. Compost still happens at low temperatures, but much more slowly."},
     "reasons": {"none": "With no greens there is nothing for the microbes to eat that is rich in nitrogen.", "greens": "Too many greens for the browns. The pile can turn wet and smelly.", "browns": "Too many browns. There is not enough nitrogen, so the microbes work slowly.", "dry": "Too dry. The microbes need moisture to live.", "soggy": "Too wet. Water fills the air spaces and the microbes run out of oxygen.", "air": "With no turning, the middle of the pile runs low on air.", "tiny": "The pile is too small to hold its heat. Home hot piles are generally at least about 3 cubic feet.", "small": "The pile is getting bigger, but a little more would hold more heat."},
     "fast": {"hot": "After about six weeks, the pile has shrunk and is turning dark and crumbly. It is close to finished compost.", "warm": "After about six weeks, the pile is partly broken down. Some material is still recognizable.", "cold": "After about six weeks, not much has changed. You can still see most of what you put in."},
     "caveat": "This is a simple model. Real piles also depend on the weather, the size of the pieces and the exact mix. Keep meat, fish, grease and cooked leftovers out of a home pile, since they attract pests.",
     "done": "You built a hot pile. The balance of greens and browns, moisture, air and size all matter, and a change in one affects the others."})
add({"type": "reflection", "promptId": "agri-m5-compost-think", "variant": "optional", "prompt": "Why does a compost pile get hot?", "placeholder": "A compost pile gets hot because..."})
add({"type": "phase", "phase": "explore", "title": "Ways to feed the soil", "minutes": "12 min"})
add({"type": "paragraph", "text": "Compost is one answer. Farming communities have built several others. Each one gives back nutrients, moisture or carbon in a different mix. Compare them."})
add({"type": "fertilitypicker", "title": "Soil fertility picker", "intro": "Tap a method to see what it offers. The bars are a simplified comparison, not exact measurements.", "promptId": "agri-m5-fertility",
     "options": [
         {"id": "compost", "name": "Compost heap", "where": "Farms and gardens worldwide", "text": "Plant and animal waste is piled up and broken down, then spread on the soil. It adds nutrients and organic matter that helps soil hold water.", "nutrients": 55, "moisture": 65, "carbon": 50, "caution": ""},
         {"id": "green", "name": "Green manure", "where": "Used in many countries, including Malawi", "text": "Farmers grow a legume such as velvet bean or sunnhemp, then dig it into the soil. Legumes work with bacteria on their roots to add nitrogen. In trials in Malawi, maize grown after velvet bean or sunnhemp yielded clearly more than maize grown after maize.", "nutrients": 60, "moisture": 55, "carbon": 55, "caution": ""},
         {"id": "terra", "name": "Terra preta", "where": "The Amazon Basin", "text": "Terra preta means black earth in Portuguese. These dark, rich soils in the Amazon hold up to about 150 grams of carbon per kilogram of soil, compared with about 20 to 30 in the poor soil around them. They contain charcoal, bits of pottery and organic waste.", "nutrients": 85, "moisture": 70, "carbon": 100, "caution": "Most researchers think Indigenous peoples made terra preta, though a 2021 paper proposed a natural origin. Scientists still study how it formed."},
         {"id": "pit", "name": "Pit composting", "where": "Rwanda, among other places", "text": "Farmers dig a pit and fill it with waste, such as banana plant material and manure. Banana manure pits in Rwanda are about 0.6 meter deep and 2 meters wide, with grass or banana mulch on top. The pit holds both nutrients and water.", "nutrients": 60, "moisture": 80, "carbon": 50, "caution": ""},
         {"id": "manure", "name": "Animal manure", "where": "Farms worldwide", "text": "Manure from cattle, goats, chickens and other animals is a strong source of nutrients. It is best composted or aged first, because fresh manure can burn plants and carry germs.", "nutrients": 80, "moisture": 55, "carbon": 45, "caution": "Wash your hands after handling manure, and keep it away from vegetables you will eat raw soon."}],
     "note": "These ratings are our own simplified summary, put together to compare the methods, and real results vary by soil, climate and how each method is used.",
     "after": "No method wins on every bar. Many farms **combine** them, for example compost plus a legume crop plus mulch."})
add({"type": "phase", "phase": "explore", "title": "The cycle that closes the loop", "minutes": "8 min"})
add({"type": "paragraph", "text": "Compost and fertility methods all rely on one idea: in a healthy farm, **nothing is waste**. Step around the loop."})
add({"type": "cycleloop", "title": "The nutrient loop", "intro": "Follow the loop one step at a time. Tap any step to jump to it.",
     "nodes": [
         {"title": "Plant waste", "text": "Stalks, leaves, peels and roots are left over after a harvest or a meal."},
         {"title": "Compost", "text": "Tiny living things break the waste down into dark, crumbly compost."},
         {"title": "Soil", "text": "Compost feeds the soil life and gives the soil nutrients and a spongy texture that holds water."},
         {"title": "Plant", "text": "Healthy soil grows healthy plants, which make more waste to feed the loop."}],
     "ask": "Where does waste become nourishment?",
     "done": "The loop has no end. Healthy soil makes healthy plants, which leave more to feed the soil."})
add({"type": "reflection", "promptId": "agri-m5-loop-think", "variant": "optional", "prompt": "Where does waste become nourishment in this loop?", "placeholder": "Waste becomes nourishment when..."})
add({"type": "phase", "phase": "explore", "title": "Design your farm system", "minutes": "15 min"})
add({"type": "paragraph", "text": "You have seen water, pests and compost one at a time. Now put them together. You are the farm systems designer. Change the settings and watch the three meters. Try to get crop health and soil quality both into the strong range, and notice what trade-offs you find."})
add({"type": "farmsim", "title": "Farm system simulator", "promptId": "agri-m5-farm-sim",
     "reasons": {
         "dry": "Dry soil stresses the plants, and with no cover the soil dries out even faster.",
         "dry_mulch": "The soil is dry, but mulch is holding some moisture, so the plants cope better.",
         "flood": "Too much water fills the air spaces in the soil. Roots need air, and floods can wash nutrients away.",
         "pest_helpers": "Companion plants and helpful insects are keeping the pests down.",
         "pest_open": "Pests are damaging the crop, and nothing is keeping them in check.",
         "soil_low": "With no compost, the soil is low in organic matter.",
         "soil_mid": "Some compost helps build the soil.",
         "soil_high": "Plenty of compost makes the soil rich and spongy.",
         "mulch": "Mulch keeps moisture in and adds organic matter as it breaks down."},
     "caveat": "This is a simple model made for learning. Real farms have many more things going on.",
     "done": "Strong health and strong soil together. Look at which choices got you there. They support each other."})
add({"type": "phase", "phase": "ledger", "title": "Your Systems Ledger", "minutes": "8 min"})
add({"type": "systemsledger", "promptId": "agri-m5-ledger", "moduleOrder": 5, "title": "Your Systems Ledger",
     "intro": "Update your system. Your plot shows how the farm is doing.",
     "plotNote": "Your plot updates as you choose.",
     "levels": [{"key": "water", "label": "Water movement", "options": ["slow", "medium", "fast"]},
                {"key": "organic", "label": "Organic matter", "options": ["low", "medium", "high"]},
                {"key": "nutrients", "label": "Nutrient availability", "options": ["low", "medium", "high"]},
                {"key": "growth", "label": "Plant growth", "options": ["weak", "healthy", "stressed"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because the farm used ____, it affected ____, which led to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "Healthy soil → healthy plants → more compost → healthier soil. Write a loop of your own: ____ → ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best way to protect crops is ____ because ____."}]})
add({"type": "phase", "phase": "empower", "title": "Careers and community"})
add({"type": "career", "role": "Farmer-innovator and forest restorer", "text": "**Yacouba Sawadogo** (about 1946 to 2023) was a farmer in Gourga, in the Yatenga province of Burkina Faso. During the severe droughts and famine of the early 1980s, he began improving the traditional **zaï** method you met in Module 2. He prepared his land before the rains instead of waiting for them, dug wider and deeper pits, and added stones to hold water. He also filled the pits with compost or organic fertilizer and brought in termites to break up hard ground. Over the years he grew a forest of about 40 hectares with more than 60 kinds of trees and bushes.\n\nSome neighbors doubted him, and his forest was once set on fire. But he kept sharing what worked. From 1984 he held twice-yearly \"zaï markets\" where farmers from over 100 villages met, and he taught zaï master classes, mostly to young farmers. He received the Right Livelihood Award in 2018 and the United Nations Environment Programme's Champions of the Earth award in 2020, and is known as \"the man who stopped the desert.\" Most people in agriculture careers start with a college degree, but many farmer-innovators learn through experience."})
add({"type": "reflection", "promptId": "agri-m5-career-think", "variant": "optional", "prompt": "Which part of Yacouba Sawadogo's work connects to something you did in this module?", "placeholder": "I connect his work to..."})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Knowledge check", "promptId": "agri-m5-quick-check", "questions": [
    {"q": "Why does mulch help crops in dry weather?", "options": ["It shades the soil so less water evaporates", "It adds water to the soil", "It makes pests go away"], "answer": 0, "explain": "Mulch covers the soil, so sun and wind cannot dry it out as quickly."},
    {"q": "What does desmodium do in push-pull farming?", "options": ["Pushes pests away and suppresses striga", "Attracts the pests to the crop", "Adds water to the soil"], "answer": 0, "explain": "Desmodium planted between the maize rows repels stemborer moths and suppresses striga weed, and it adds nitrogen."},
    {"q": "Which mix best helps a compost pile get hot and work well?", "options": ["Mostly browns with some greens, kept damp and aired", "Only greens, kept soaked", "Only dry leaves, kept dry"], "answer": 0, "explain": "Microbes need both nitrogen-rich greens and carbon-rich browns, in about a 3 to 1 ratio by volume, plus moisture and air."},
    {"q": "What is the first step of integrated pest management?", "options": ["Identify and watch the problem", "Spray everything", "Pull up the crop"], "answer": 0, "explain": "IPM starts with identifying the pest and monitoring it, and uses the gentlest methods first."},
    {"q": "Why is crop rotation useful?", "options": ["It stops pests and diseases of one plant family from building up in the soil", "It makes the soil wetter", "It adds more sunlight"], "answer": 0, "explain": "Pests and diseases that favor one plant family decline when that family moves to a new spot."}]})
add({"type": "reflection", "variant": "exit_ticket", "promptId": "agri-m5-exit", "prompt": "How do traditional farming methods protect both land and people?", "placeholder": "Traditional farming methods protect land and people by..."})
add({"type": "sources", "items": [
    {"label": "UNESCO World Heritage Centre, Konso Cultural Landscape", "url": "https://whc.unesco.org/en/list/1333"},
    {"label": "Right Livelihood, Yacouba Sawadogo", "url": "https://rightlivelihood.org/the-change-makers/find-a-laureate/yacouba-sawadogo/"},
    {"label": "UN Environment Programme, Champions of the Earth, Yacouba Sawadogo", "url": "https://www.unep.org/championsofearth/laureates/2020/yacouba-sawadogo"},
    {"label": "U.S. EPA, Composting at home", "url": "https://www.epa.gov/sustainable-management-food/composting-home"},
    {"label": "icipe, Push-pull technology", "url": "https://www.push-pull.net/"}]})
add({"type": "nextmodule", "text": "How we grow food shapes what we eat, and how we live.", "button": "Enter Module 6"})
write(5, "Crop Care Systems: Water, Pests & Compost", "/media/agriculture/m5/garden-ecosystem.svg", B, "DRAFT 2026-12-13 (awaiting Hero approval)")
