import os
"""Builds the Roots and Resilience Module 7 draft, George Washington Carver:
Science for Liberation, from Hero's outline. Writes
src/content/drafts/roots-and-resilience-m7.json. All copy is NEW and awaits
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







# ---------------------------------------------------------------- Module 7
B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **soil scientist and teacher**: someone who uses science to help a whole community feed itself and stay free.",
     "minutes": "About 80 minutes. The Deep Dive adds about 15 minutes.",
     "realWorld": "How can science help farmers who have little money and worn-out land build healthy soil and independence?", "softSkills": ["Systems thinking", "Planning ahead", "Teaching others"], "career": "Agricultural scientist and educator"})
add({"type": "image", "src": "/media/agriculture/m7/jesup-wagon-field.svg", "alt": "An original drawing of a mule-drawn wagon with a canvas top rolling past three bands of crops under a morning sun.",
     "caption": "In 1906 George Washington Carver began a wagon that carried a classroom to farmers.", "credit": {"text": "Original illustration made for SoveU"}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **tell** the story of George Washington Carver, **explain** why growing only cotton wore out soil, **describe** how crop rotation and legumes restore nitrogen, **connect** science to economic freedom, and **plan** a three year rotation of your own."})
add({"type": "phase", "phase": "engage", "title": "A scientist in a worn-out land", "minutes": "8 min"})
add({"type": "paragraph", "text": "In Module 6 you saw how people used food and land to claim freedom. Now we meet a scientist who did something similar with soil.\n\n**George Washington Carver** was born into slavery in Missouri. He became a scientist and a teacher, and he spent nearly half a century at Tuskegee Institute in Alabama, helping farmers who had very little money. His idea was simple and powerful: if farmers understand their soil, they can rebuild it themselves, without going into debt.\n\nWhat he taught is still true today, and you already know the science behind it from Modules 2 and 4. Soil is alive, and plants need nitrogen. In this module you will put those ideas to work."})
add({"type": "vocab", "terms": [
    {"term": "Crop rotation", "meaning": "Growing different crops on the same land in a planned order, year after year."},
    {"term": "Monoculture", "meaning": "Growing the same crop on the same land again and again."},
    {"term": "Legume", "meaning": "A plant in the bean and pea family, such as cowpeas, peanuts and clover. Legumes partner with bacteria that fix nitrogen."},
    {"term": "Nitrogen fixation", "meaning": "Turning nitrogen gas from the air into a form plants can use."},
    {"term": "Soil regeneration", "meaning": "Rebuilding soil so that it is healthy and fertile again."},
    {"term": "Extension", "meaning": "Teaching that carries science from a college or lab out to farmers and communities."},
    {"term": "Diversification", "meaning": "Growing and selling many different things, so that one failure does not ruin everything."},
    {"term": "Self-sufficiency", "meaning": "Being able to meet your own needs, such as growing your own food, without depending on others."}]})
add({"type": "phase", "phase": "explore", "title": "Who was Carver?", "minutes": "10 min"})
add({"type": "paragraph", "text": "Carver's life shows how education can open a door. Tap through the cards below, in order."})
add({"type": "image", "narrow": True, "src": "/media/agriculture/m7/carver-field-1906.jpg", "alt": "George Washington Carver in a cap, suit and bow tie, standing in a cracked, bare field holding a plant root and a lump of soil, with a bucket at his feet.", "caption": "George Washington Carver in a field, probably at Tuskegee, holding a piece of soil. Photograph by Frances Benjamin Johnston, 1906.", "credit": {"text": "Frances Benjamin Johnston, 1906. Library of Congress, Prints and Photographs Division. Rights advisory: no known restrictions on publication", "sourceUrl": "https://www.loc.gov/item/95507555/", "sourceLabel": "Library of Congress"}})
add({"type": "image", "src": "/media/agriculture/m7/thrashing-cowpeas-bulletin19.jpg", "alt": "Farmers in work clothes and hats gather around a pile of dried cowpea vines, with a basket and a thrashing machine behind them.", "caption": "Farmers thrashing cowpeas, from the cover of Carver's 1910 bulletin. The caption on the page reads \"Thrashing in the old way.\" Carver wrote his bulletins for farmers like these.", "credit": {"text": "Carver, Bulletin No. 19 (1910), Tuskegee Agricultural Experiment Station. Digitized by the USDA National Agricultural Library, held by the contributing institution to be not in copyright", "sourceUrl": "https://biodiversitylibrary.org/item/209495", "sourceLabel": "Biodiversity Heritage Library"}})
add({"type": "foodtimeline", "title": "Carver's life", "intro": "Tap each card.", "whyLabel": "Why it matters",
     "cards": [
        {"id": "born", "when": "Around 1864", "title": "Born into slavery", "text": "George was born on the Moses and Susan Carver farm near Diamond, Missouri, near the end of the Civil War. Nobody recorded his exact birth date, and he later guessed 1865. As a child he loved plants, and neighbors called him the plant doctor. In 1876 he left the farm to attend a school for Black children in Neosho, Missouri.", "why": "His curiosity about plants began in childhood, and he had to travel to find a school that would teach him."},
        {"id": "iowa", "when": "1890 to 1896", "title": "Educated at Iowa State", "text": "Carver first studied art and music at Simpson College in Iowa. His art teacher, Etta Budd, noticed how carefully he painted plants and encouraged him to study botany. In 1891 he became the first Black scholar at Iowa State Agricultural College. He earned a bachelor's degree in 1894 and a master's degree in 1896, and he taught there as the college's first Black faculty member.", "why": "He used education to become a scientist at a time when few doors were open to Black scholars."},
        {"id": "tuskegee", "when": "1896", "title": "Taught at Tuskegee", "text": "Booker T. Washington invited Carver to lead the agriculture department at Tuskegee Institute in Alabama. Carver joined in October 1896 and stayed for 47 years. Years later he remembered his first train ride through Alabama cotton country, where everything looked hungry: the land, the cotton, the animals and the people.", "why": "He chose to put his science to work where people needed it most."},
        {"id": "innovator", "when": "1905 to 1906", "title": "Agricultural innovator", "text": "In 1905 Carver published Bulletin 6, How to Build Up Worn Out Soils. It described an experiment on one acre of the poorest land on the Tuskegee station. In May 1906 he began the Jesup Wagon with Thomas Monroe Campbell. The wagon, paid for by New York banker Morris K. Jesup, was a movable school that carried teaching and demonstrations out to farms.", "why": "He wrote and taught for poor farmers with simple tools, not for people who could buy expensive equipment."},
        {"id": "peanut", "when": "1916 to 1943", "title": "The peanut years", "text": "In 1916 Carver published Bulletin 31, with 105 ways to prepare peanuts. After a talk to the United Peanut Association in 1920 he became widely known as the Peanut Man. He died at Tuskegee on 5 January 1943, and the George Washington Carver National Monument, near his birthplace in Missouri, was created soon after.", "why": "Fame brought attention to his ideas, but the story people tell is often smaller than the work he did. You will check that in a moment."}],
     "ask": "Why was education important to Carver's mission?", "note": "Education gave him the tools to rebuild soil, and teaching let him share them. He saw knowledge as something that could free a farmer from debt and dependence."})
add({"type": "reflection", "promptId": "agri-m7-education-think", "variant": "optional", "prompt": "Why was education important to Carver's mission?", "placeholder": "Education was important to Carver because..."})
add({"type": "phase", "phase": "explore", "title": "The soil crisis", "minutes": "10 min"})
add({"type": "paragraph", "text": "When Carver arrived, cotton was the crop that paid, and many farmers grew it year after year on the same land. Cotton is hard on the soil. It takes up a lot of nitrogen, and fields that stand bare between rows can wash away in heavy rain. Historian Mark Hersey notes that erosion was the country's biggest farming problem, and that cotton was its biggest cause.\n\nIn Module 4 you met nitrogen, the nutrient behind green leaves and proteins. As the nitrogen runs low, plants grow smaller. A smaller harvest means less money. Less money can mean buying fertilizer on credit and falling into debt.\n\nSlide through the years below to watch the chain of cause and effect."})
add({"type": "image", "src": "/media/agriculture/m7/tenant-farmers-cotton-1936.jpg", "alt": "Two tenant farmers, a woman in a white hat and a man in a brimmed hat, hoe between rows of cotton plants in a wide field.", "caption": "Tenant farmers hoe a cotton field in Eutaw, Greene County, Alabama, in July 1936. Photograph by Dorothea Lange for the Farm Security Administration.", "credit": {"text": "Dorothea Lange, Farm Security Administration. Courtesy of the Library of Congress, Prints and Photographs Division. U.S. government photograph", "sourceUrl": "https://encyclopediaofalabama.org/media/tenant-farmers-hoeing-a-cotton-field/", "sourceLabel": "Encyclopedia of Alabama"}})
add({"type": "image", "src": "/media/agriculture/m7/eroded-macon-county-1937.jpg", "alt": "A bare hillside cut by deep gullies of pale, sandy soil, with two leafless trees and a wooden house on the ridge above.", "caption": "Severely eroded farmland in Macon County, Alabama, 1937. This is the county where Tuskegee sits, and the kind of land Carver's methods were meant to heal.", "credit": {"text": "Farm Security Administration photograph. Courtesy of the Library of Congress, Prints and Photographs Division. U.S. government photograph", "sourceUrl": "https://encyclopediaofalabama.org/media/erosion/", "sourceLabel": "Encyclopedia of Alabama"}})
add({"type": "cottoncrisis", "title": "Cotton, year after year", "intro": "Slide the years and watch the field.",
     "years": [
        {"n": 1, "nitrogen": 60, "harvest": 85, "money": 85, "text": "Year 1. The soil still has nitrogen, and the harvest is good."},
        {"n": 2, "nitrogen": 48, "harvest": 75, "money": 70, "text": "Year 2. Cotton has taken up much of the soil's nitrogen. The harvest slips a little."},
        {"n": 3, "nitrogen": 38, "harvest": 62, "money": 55, "text": "Year 3. The plants are smaller. The farmer buys fertilizer on credit to keep up."},
        {"n": 4, "nitrogen": 30, "harvest": 50, "money": 42, "text": "Year 4. Bare soil between the rows starts to wash away in the rain. More fertilizer is needed to get the same crop."},
        {"n": 5, "nitrogen": 22, "harvest": 40, "money": 30, "text": "Year 5. The harvest is half what it was. Debt is growing, and little is left for the family."},
        {"n": 6, "nitrogen": 16, "harvest": 30, "money": 22, "text": "Year 6. Worn-out soil, small harvests and money troubles feed each other. This is the trap Carver set out to break."}],
     "caution": "This is a simple model for learning, not measured data. Real fields vary with weather, soil type and many other things.",
     "real": "Real experiments tell the same story. In 1896, the year Carver arrived at Tuskegee, a professor at Auburn, Alabama began the Old Rotation, now the oldest continuous cotton experiment in the world. It showed that rotating cotton with other crops, including legumes that restore nitrogen, can sustain and even improve yields."})
add({"type": "phase", "phase": "explore", "title": "Carver's solution: crop rotation", "minutes": "12 min"})
add({"type": "paragraph", "text": "Carver tested which crops would grow well on poor Alabama soil and which would help rebuild it. Many farmers could not afford expensive seed or fertilizer, so he focused on cheap methods. His answer was **crop rotation**: changing the crop on a field in a planned order.\n\nStep through one example. It is the kind of rotation Carver taught, but the exact crops and amounts will change from farm to farm."})
add({"type": "image", "src": "/media/agriculture/m7/cowpea-field-bulletin19.jpg", "alt": "A wide field of leafy cowpea plants with a few people working among them and large buildings in the distance.", "caption": "\"A Fine Field of Peas,\" from Carver's 1910 cowpea bulletin. Cowpeas put nitrogen back in the soil and feed people and animals.", "credit": {"text": "Carver, Bulletin No. 19 (1910), Tuskegee Agricultural Experiment Station. Digitized by the USDA National Agricultural Library, held by the contributing institution to be not in copyright", "sourceUrl": "https://biodiversitylibrary.org/item/209495", "sourceLabel": "Biodiversity Heritage Library"}})
add({"type": "rotationwheel", "title": "A rotation that rebuilds soil", "intro": "Tap through the years. Watch the soil nitrogen.", "start": 35,
     "stages": [
        {"id": "cotton", "year": "Year 1", "crop": "Cotton", "effect": "takes", "delta": -15, "label": "Takes a lot of nitrogen", "color": "#9bd06a", "text": "Cotton is a cash crop that takes more nitrogen out of the soil than it puts back."},
        {"id": "sweet", "year": "Year 2", "crop": "Sweet potatoes", "effect": "little", "delta": -5, "label": "Takes a little nitrogen", "color": "#c98a4b", "text": "Sweet potatoes feed the family and can be sold. They need less nitrogen than cotton, and their vines cover the ground so rain does not wash it away."},
        {"id": "peanut", "year": "Year 3", "crop": "Peanuts", "effect": "adds", "delta": 5, "label": "Adds a little nitrogen", "color": "#6fae55", "text": "Peanuts are legumes, so bacteria on their roots make nitrogen. But much of that nitrogen leaves in the pods at harvest, so the soil gains only a little. Even so, farm advisers in the Southeast suggest using less nitrogen fertilizer on the crop that follows peanuts."},
        {"id": "cowpea", "year": "Year 4", "crop": "Cowpeas", "effect": "adds", "delta": 35, "label": "Adds a lot of nitrogen", "color": "#58b04a", "text": "Cowpeas are legumes from Africa. They feed the family, feed the animals, and when the plants are turned into the soil they leave behind a lot of nitrogen. Carver wrote a whole bulletin about them."},
        {"id": "cotton2", "year": "Year 5", "crop": "Cotton again", "effect": "takes", "delta": -15, "label": "Takes a lot, from richer soil", "color": "#9bd06a", "text": "Back to cotton, now growing in soil that has been rebuilt. It still takes nitrogen, but it starts with more to give."}],
     "caution": "The numbers are illustrations, not measurements. Real amounts depend on the crop, the weather, and how the plants are managed.",
     "done": "Look at the nitrogen across the five years. Notice which crops take, which give, and what the farmer gains by planning the order."})
add({"type": "phase", "phase": "explore", "title": "The science behind it", "minutes": "10 min"})
add({"type": "paragraph", "text": "Nitrogen gas makes up about 78 percent of the air around you. But plants cannot use it that way, because the two nitrogen atoms in each molecule are held together very tightly. Legumes solve this problem with a partnership you met in Module 2: **bacteria that live in nodules on their roots** turn nitrogen gas into a form the plant can use.\n\nDeliver the nitrogen to the roots yourself."})
add({"type": "image", "src": "/media/agriculture/m7/cowpea-nodules-carver-drawing.jpg", "alt": "A pen drawing of a cowpea root system covered in small round nodules, signed Carver at the bottom.", "caption": "Carver's own drawing of a cowpea root covered in nitrogen-bearing nodules, from his 1910 bulletin. He signed it.", "credit": {"text": "Carver, Bulletin No. 19 (1910), Tuskegee Agricultural Experiment Station. Digitized by the USDA National Agricultural Library, held by the contributing institution to be not in copyright", "sourceUrl": "https://biodiversitylibrary.org/item/209495", "sourceLabel": "Biodiversity Heritage Library"}})
add({"type": "nitrogenlab", "title": "Nitrogen fixation", "intro": "Move nitrogen from the air to the roots.", "count": 4,
     "steps": [
        {"id": "gas", "title": "The gas", "text": "Nitrogen gas, N2, is two atoms locked together. Plants cannot use it in that form, even though it surrounds them."},
        {"id": "fix", "title": "The partnership", "text": "Bacteria called rhizobia live inside nodules on legume roots. They turn nitrogen gas into a form the plant can use, and in exchange the plant feeds them sugars. An active nodule is pink to deep red inside. When the soil already has a lot of nitrogen, legumes make fewer nodules."},
        {"id": "soil", "title": "Back to the soil", "text": "When legume roots and leaves decay, or when a farmer turns the plants into the soil, some of the nitrogen is released for the crop that follows. This is why a legume in the rotation can lower how much fertilizer the next crop needs."}],
     "done": "That is nitrogen fixation. Carver's bulletin on cowpeas even showed a picture of roots full of these nodules."})
add({"type": "phase", "phase": "lens", "title": "Beyond crops: economic innovation", "minutes": "10 min"})
add({"type": "paragraph", "text": "Carver knew that better soil was only half the answer. A farmer also needed a way to earn money from what the soil grew, and to learn how without paying for it. He worked on both."})
add({"type": "foodtimeline", "title": "Four ways Carver built independence", "intro": "Tap each card.", "whyLabel": "How it builds resilience",
     "cards": [
        {"id": "peanuts", "when": "Peanuts", "title": "Peanut products", "text": "Carver encouraged farmers to grow peanuts and then to do something with them. His 1916 bulletin gave 105 ways to prepare peanuts for the table, and he explored uses well beyond food, such as oils, dyes and paints.", "why": "A crop that can become many things has many buyers, so the farmer is less trapped by one market."},
        {"id": "sweetpotato", "when": "Sweet potatoes", "title": "Sweet potato uses", "text": "Carver wrote bulletins on sweet potatoes, cowpeas, small grains, corn, alfalfa and plums. These foods fed families and animals, and any extra could be sold.", "why": "Food crops mean the family eats even in a year when the cash crop fails."},
        {"id": "education", "when": "Teaching", "title": "Farmer education", "text": "Carver wrote his bulletins for poor tenant farmers with one-horse equipment. The Jesup Wagon carried demonstrations out to farms, and Tuskegee University's archives say it became a model for the federal extension service.", "why": "Knowledge cannot be repossessed. Once a farmer understands the soil, that understanding stays."},
        {"id": "self", "when": "Independence", "title": "Self-sufficiency", "text": "Carver urged farmers to look to the land for what they needed, instead of going into debt to buy fertilizer. Compost, legumes and rotation are tools a farmer can use without borrowing.", "why": "Less debt means more freedom to make choices about your own land and your own life."}],
     "ask": "How does diversification create resilience?", "note": "When a farm grows many crops and has many uses for them, one bad harvest or one low price cannot sink it. A farmer with choices is harder to control."})
add({"type": "image", "small": True, "src": "/media/agriculture/m7/jesup-wagon-monument.webp", "alt": "A wooden wagon with a painted sign that reads The Jesup Agricultural Wagon, parked in front of a white farmhouse among bare trees.", "caption": "A Jesup Agricultural Wagon at the George Washington Carver National Monument in Missouri. The wagon carried the classroom to the farm.", "credit": {"text": "Photo by Matthew A. Lynn, 2006, released into the public domain.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:George-washington-carver-nmon-2.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "Public domain"}})
add({"type": "reflection", "promptId": "agri-m7-diversify-think", "variant": "optional", "prompt": "How does diversification create resilience? Use a farm or a family budget as an example.", "placeholder": "Diversification creates resilience because..."})
add({"type": "callout", "variant": "ritual", "title": "Myth check: the Peanut Man", "text": "Many people say Carver invented peanut butter. He did not. Peanut paste was being made before he began his peanut work, and peanuts were already grown in Alabama. Carver held only three patents, and none of them was for peanut butter. They were for a cosmetic and for paints and stains, and none was a commercial success. The real story is better: he taught poor farmers to build soil, to grow food, and to find uses for what they grew."})
add({"type": "deepdive", "title": "Go deeper: even great scientists can be wrong", "text": "In the 1930s, Carver believed that massaging polio patients with peanut oil could help them regain strength. He reported improvements, but there was never scientific evidence that it worked. Think back to Module 6. Carver's kindness and his curiosity were real, and his soil science has stood the test of time, but a treatment still has to be tested with evidence. A good scientist honors the person and checks the claim."})
add({"type": "phase", "phase": "lens", "title": "Afro-Indigenous knowledge", "minutes": "6 min"})
add({"type": "paragraph", "text": "Carver trained in a university, but the ideas at the center of his work are very old. Farming communities in Africa and in the Americas have long cared for soil, grown many crops together, and shared what they knew.\n\nYou have already met some of these traditions in this course. In Module 3 you learned about the Three Sisters, where beans feed the soil that corn and squash grow in. In Module 2 and Module 5 you met zaï pits and compost in Burkina Faso. In Module 6 you learned that black-eyed peas, also called cowpeas, came from Africa. Cowpeas are legumes, and Carver wrote about them for Alabama farmers.\n\nCarver's work echoed older African and Indigenous farming traditions that valued soil care, diversity and community knowledge. His gift was to test these ideas, write them down, and carry them to the people who needed them."})
_traditions = [{"src": "/media/agriculture/m2/zai-pits.webp", "alt": "Five photos in a collage. The top row shows a pit dug into pale dry soil, the pit filled with dry plant material, and a pit being watered beside a young plant. The bottom row shows rows of young corn growing from the pits, and taller corn plants with ears.", "caption": "Zaï pits, from Module 2. Farmers in Burkina Faso dig a pit, fill it with organic matter, plant, and water.", "credit": {"text": "Zaï farming technique. KAIRSESV, via Wikimedia Commons. Cropped version.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Za%C3%AF_farming_technique_(cropped).png", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"}}]
if os.path.exists("public/media/agriculture/m7/three-sisters-usfws.jpg"):
    _traditions.insert(0, {"src": "/media/agriculture/m7/three-sisters-usfws.jpg", "alt": "An informational graphic titled Three Sisters Planting. It shows corn, beans and squash growing together and explains each plant's job: corn gives the bean vines something to climb, beans add nitrogen to the soil, and squash leaves shade the ground.", "caption": "The Three Sisters, from Module 3. Corn, beans and squash are planted together, and each helps the others.", "credit": {"text": "Grace Rodgers, U.S. Fish and Wildlife Service, 2022. Federal government work.", "sourceUrl": "https://fws.gov/media/three-sisters-planting-method", "sourceLabel": "USFWS", "licenseLabel": "Public domain"}})
add({"type": "gallery", "items": _traditions})
add({"type": "phase", "phase": "explore", "title": "Liberation through science", "minutes": "10 min"})
add({"type": "paragraph", "text": "Now connect what you have learned. Each problem below has a scientific solution and a community outcome. Choose the solution and the outcome that fit."})
add({"type": "liberationmatch", "promptId": "agri-m7-liberation-match", "title": "Problem, solution, outcome", "intro": "For each problem, pick the solution and the outcome that belong with it.",
     "solutions": [{"id": "rotate", "label": "Crop rotation with legumes"}, {"id": "products", "label": "New products from crops"}, {"id": "farmmade", "label": "Compost and legumes from the farm"}, {"id": "wagon", "label": "A wagon that brings teaching to farms"}],
     "outcomes": [{"id": "food", "label": "Food security"}, {"id": "econ", "label": "Economic stability"}, {"id": "indep", "label": "Less debt, more independence"}, {"id": "know", "label": "Knowledge that stays in the community"}],
     "problems": [
        {"id": "p1", "problem": "Soil is worn out", "solution": "rotate", "outcome": "food", "why": "Legumes in the rotation rebuild nitrogen, so the land can keep feeding families."},
        {"id": "p2", "problem": "Farmers have only one crop to sell", "solution": "products", "outcome": "econ", "why": "New uses and new products give farmers more things to sell, so income is steadier."},
        {"id": "p3", "problem": "Farmers borrow money to buy fertilizer", "solution": "farmmade", "outcome": "indep", "why": "Fertility that comes from the farm itself does not need to be bought on credit."},
        {"id": "p4", "problem": "Many farmers live far from a school or a college", "solution": "wagon", "outcome": "know", "why": "A movable school brings science to the farm, and what farmers learn can be passed on to neighbors."}],
     "done": "In each chain, science, a community need and a result are connected. That is what Carver meant when he linked science and freedom."})
add({"type": "phase", "phase": "explore", "title": "Plan a rotation", "minutes": "12 min"})
add({"type": "paragraph", "text": "Now it is your turn. You are a farmer with worn-out soil, a little land and very little money. Choose a crop for each year. You can also add a winter legume cover crop, or buy fertilizer on credit. See what happens to your soil, your harvest and your income."})
add({"type": "rotationplanner", "promptId": "agri-m7-rotation-plan", "title": "Your rotation plan", "start": 30,
     "crops": [
        {"id": "cotton", "label": "Cotton", "n": -15, "price": 12, "food": False, "note": "A cash crop. It takes a lot of nitrogen."},
        {"id": "corn", "label": "Corn", "n": -18, "price": 8, "food": True, "note": "Food and feed. It is very hungry for nitrogen."},
        {"id": "sweet", "label": "Sweet potatoes", "n": -5, "price": 10, "food": True, "note": "Food and a cash crop. It needs less nitrogen than cotton or corn."},
        {"id": "peanuts", "label": "Peanuts", "n": 4, "price": 11, "food": True, "note": "Food, oil and cash. A legume, but the pods carry nitrogen away, so the soil gains only a little."},
        {"id": "cowpeas", "label": "Cowpeas", "n": 28, "price": 6, "food": True, "note": "A food crop and a soil builder. A legume that adds a lot of nitrogen."}],
     "cover": {"n": 10, "cost": 1, "note": "Vetch or clover grown over the winter."},
     "fert": {"boost": 0.3, "cost": 4, "note": "A bigger harvest this year, but the soil is not rebuilt and the money is owed."},
     "caution": "Pretend prices and simple numbers, for learning. Real farms depend on weather, markets, pests and much more."})
add({"type": "phase", "phase": "ledger", "title": "Your Systems Ledger", "minutes": "8 min"})
add({"type": "systemsledger", "promptId": "agri-m7-ledger", "moduleOrder": 7, "title": "Your Systems Ledger",
     "intro": "Update your system. Soil, nutrients and power over your own land all work together.",
     "plotNote": "Your plot updates as you choose.",
     "levels": [{"key": "organic", "label": "Soil organic matter", "options": ["low", "medium", "high"]},
                {"key": "nutrients", "label": "Nutrient availability", "options": ["low", "medium", "high"]},
                {"key": "power", "label": "Power and access", "options": ["limited", "moderate", "strong"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because farmers used ____, it affected ____, which led to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "Healthy soil → higher yields → more stability → healthier soil. Write a loop of your own: ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best way to build independence is ____ because ____."}]})
add({"type": "phase", "phase": "empower", "title": "Careers and community"})
add({"type": "image", "narrow": True, "src": "/media/agriculture/m7/gwc-portrait-c1910.webp", "alt": "A black and white studio portrait of George Washington Carver as an older man with short hair and a mustache, wearing a dark suit and a white flower on his lapel.", "caption": "George Washington Carver, about 1910.", "credit": {"text": "Tuskegee University Archives and Museum, via Wikimedia Commons. Published before 1931, so it is in the public domain in the United States.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:George_Washington_Carver_c1910.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "Public domain"}})
add({"type": "career", "role": "Agricultural scientist and educator", "text": "**George Washington Carver** (about 1864 to 1943) was a plant scientist who taught at Tuskegee Institute for 47 years. He ran an experiment station, wrote bulletins for poor farmers, and designed the Jesup Wagon, a movable school. In his lifetime he also taught art, painted, and cared deeply about how knowledge could lift up a community.\n\nPeople do this kind of work today. **Extension agents** carry research from universities to farmers and gardeners, and soil scientists, crop scientists and teachers all use the ideas you learned here. Alabama's extension service even runs modern mobile classrooms, such as a Mobile STEM Lab and a Mobile Nutrition Lab, that follow the Jesup Wagon idea.\n\nIf you live in the St. Louis area, Carver's birthplace is not far away. The George Washington Carver National Monument, near Diamond in southwest Missouri, was the first national park created to honor a Black American."})
add({"type": "gallery", "items": [
    {"src": "/media/agriculture/m7/gwc-boyhood-home-site.webp", "alt": "A small white wooden farmhouse with a covered porch and brick chimney stands in an open field in winter, with bare trees, a split-rail fence and a deep blue sky.", "caption": "The 1881 Moses Carver house at the George Washington Carver National Monument near Diamond, Missouri. Carver grew up on this land.", "credit": {"text": "RuggyBearLA, via Flickr and Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:George_Washington_Carver_National_Monument_-_50332737516.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/"}},
    {"src": "/media/agriculture/m7/gwc-monument-bust.webp", "alt": "A pale stone bust of George Washington Carver as an older man in a suit and tie, set on a stone pillar with his name carved on it, in an open field under a clear blue sky.", "caption": "The stone bust of Carver at the national monument.", "credit": {"text": "RuggyBearLA, via Flickr and Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:George_Washington_Carver_National_Monument_-_50318788678.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/"}}]})
add({"type": "reflection", "promptId": "agri-m7-career-think", "variant": "optional", "prompt": "What part of Carver's work would you like to carry into your own community?", "placeholder": "I would like to carry..."})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Knowledge check", "promptId": "agri-m7-quick-check", "questions": [
    {"q": "Why did growing only cotton hurt the soil?", "options": ["It took a lot of nitrogen and left the soil bare, so soil wore out and washed away", "Cotton adds too much water", "Cotton makes the soil too rich"], "answer": 0, "explain": "Year after year, cotton took nitrogen from the soil faster than it came back, and bare ground between rows could erode."},
    {"q": "What do legumes do for nitrogen?", "options": ["Bacteria in their root nodules turn nitrogen gas into a form plants can use", "They remove nitrogen from the soil", "They have no effect on nitrogen"], "answer": 0, "explain": "Rhizobia in root nodules fix nitrogen, and some of it reaches the soil when the plants decay or are turned in."},
    {"q": "How did Carver help farmers economically?", "options": ["He taught low-cost soil building, new uses for crops and a mix of food and cash crops", "He sold fertilizer to farmers on credit", "He told farmers to plant only cotton"], "answer": 0, "explain": "Rotation, farm-made fertility, many uses for crops and free teaching all lowered costs and gave farmers more ways to earn."},
    {"q": "What was the Jesup Wagon?", "options": ["A movable school that carried teaching and demonstrations to farms", "A truck that sold peanuts", "A farm tool for planting cotton"], "answer": 0, "explain": "It was designed by Carver as a mule-drawn movable school, funded by Morris K. Jesup."},
    {"q": "Did Carver invent peanut butter?", "options": ["No. Peanut pastes existed before his work, and his three patents were for other things", "Yes, in 1916", "Yes, and he patented it"], "answer": 0, "explain": "The true story is about soil, teaching and new uses for crops, not peanut butter."}]})
add({"type": "reflection", "variant": "exit_ticket", "promptId": "agri-m7-exit", "prompt": "How can science be used to support liberation today?", "placeholder": "Science can support liberation today by..."})
add({"type": "sources", "items": [
    {"label": "National Park Service, George Washington Carver", "url": "https://www.nps.gov/people/george-washington-carver.htm"},
    {"label": "National Park Service, Tuskegee Institute, George Washington Carver", "url": "https://www.nps.gov/tuin/learn/historyculture/george-washington-carver.htm"},
    {"label": "National Park Service, Carver National Monument cultural landscape", "url": "https://www.nps.gov/articles/george-washington-carver-national-monument-500391.htm"},
    {"label": "National Park Service, The Movable School", "url": "https://www.nps.gov/museum/exhibits/tuskegee/gwcarver/movable_school.html"},
    {"label": "Tuskegee University Archives, Jesup Agricultural Wagon", "url": "https://archive.tuskegee.edu/repository/jesup-wagon/"},
    {"label": "USDA National Agricultural Library, Carver exhibit: Crop Development", "url": "https://www.nal.usda.gov/exhibits/ipd/carver/exhibits/show/crop-development"},
    {"label": "USDA National Agricultural Library, Carver exhibit: Soil Productivity", "url": "https://www.nal.usda.gov/exhibits/ipd/carver/exhibits/show/soil/soil-studies"},
    {"label": "USDA National Agricultural Library, Carver's bulletins", "url": "https://www.nal.usda.gov/exhibits/ipd/carver/exhibits/show/bulletins"},
    {"label": "National Archives, Carver patents", "url": "https://www.archives.gov/college-park/highlights/carver-patents"},
    {"label": "Smithsonian Magazine, In search of Carver's true legacy", "url": "https://www.smithsonianmag.com/history/search-george-washington-carvers-true-legacy-180971538/"},
    {"label": "Linda Hall Library, Scientist of the Day: George Washington Carver", "url": "https://www.lindahall.org/about/news/scientist-of-the-day/george-washington-carver"},
    {"label": "Biography.com, Carver and peanut butter", "url": "https://www.biography.com/news/george-washington-carver-peanut-butter"},
    {"label": "Biography.com, Carver beyond peanuts", "url": "https://www.biography.com/scientists/a70226323/george-washington-carver-beyond-peanuts"},
    {"label": "Auburn University, The Old Rotation", "url": "https://agriculture.auburn.edu/cses/old-rotation.php"},
    {"label": "University of Florida IFAS, Nitrogen from peanut residues", "url": "https://ask.ifas.ufl.edu/publication/ag431"},
    {"label": "Alabama Extension, The Jesup Wagon", "url": "https://www.aces.edu/blog/topics/news/the-jesup-wagon-rooted-in-history-still-used-today/"}]})
add({"type": "nextmodule", "text": "Land and crops respond to the environment. Next, we learn how weather shapes farming systems.", "button": "Enter Module 8"})

write(7, "George Washington Carver: Science for Liberation", "/media/agriculture/covers/roots-07.jpg", B, "DRAFT 2026-12-13 (awaiting Hero approval)")
