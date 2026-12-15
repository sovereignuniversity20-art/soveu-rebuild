import os
"""Builds the Roots and Resilience Module 9 draft, Climate Change & Climate Justice,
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


NOAA = "https://www.noaa.gov/noaa-collections/photo-library/"
B = []
add = B.append

B = []
add = B.append
COVER = "/media/agriculture/m9/climate-justice-cover.svg"

# ---------------------------------------------------------------- opening
add({"type": "meta", "identity": "In this module you think like a **systems steward**: someone who can trace how a warming planet reaches farms, streets and families, and who knows what communities can do about it.",
     "minutes": "About 90 minutes. The Deep Dive adds about 15 minutes.",
     "realWorld": "Why do some neighborhoods feel climate change first and hardest, and what are people doing about it?", "softSkills": ["Systems thinking", "Fairness and empathy", "Taking action with others"], "career": "Environmental justice organizer, urban forester, community farmer"})
add({"type": "image", "src": "/media/agriculture/m9/one-city-two-futures.webp", "alt": "An illustration. On the left, a city skyline under a hot orange sky with heat rising from the buildings. On the right, a community garden and young people planting a tree under a cooler blue sky.",
     "caption": "One city, two futures. The difference is what a community chooses to grow.", "credit": {"text": "Illustration made for SoveU with AI assistance (Midjourney)."}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **explain** what is warming the planet, **trace** how it reaches farms and food, **see** why some neighborhoods are hit harder, **learn** from Afro-Indigenous resilience, **build** a climate chain reaction, and **choose** an action your community can take."})
add({"type": "phase", "phase": "engage", "title": "When the long pattern shifts", "minutes": "8 min"})
add({"type": "paragraph", "text": "In Module 8 you learned that weather is what the sky does today, and climate is the pattern over many years. You also met farmers in Burkina Faso who told researchers that the old signs for the coming rains are becoming less reliable. When the long pattern itself shifts, that is **climate change**.\n\nFarmers feel it first, because their work depends on the rains, the heat and the soil. Seaweed farmers in Zanzibar have reported that warmer seawater is hurting crops grown in shallow water. This module follows that thread from the sky to the field to the kitchen table, and then asks a harder question: **who feels it first, and why?**"})
add({"type": "image", "narrow": True, "src": "/media/agriculture/m9/seaweed-farmer-zanzibar.webp", "alt": "A woman in a blue dress and patterned head wrap bends over shallow, clear water to tie seaweed to a line strung between wooden stakes, with a woven basket of seaweed beside her.", "caption": "A seaweed farmer tends her lines in shallow water in Zanzibar, Tanzania.", "credit": {"text": "Jrwalz, Wiki Loves Africa 2017, via Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Seaweed_Farmer,_Zanzibar,_Tanzania.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"}})
add({"type": "callout", "variant": "remember", "title": "A note on feelings", "text": "Learning about climate can bring up worry, anger or sadness. That is normal, and it means you care. This module is not about guilt. Nobody your age built this system. The goal is to understand it so well that you can help change it, together with other people."})
add({"type": "vocab", "terms": [
    {"term": "Climate change", "meaning": "A long-term shift in a place's usual weather patterns, such as warmer average temperatures."},
    {"term": "Greenhouse gas", "meaning": "A gas, such as carbon dioxide or methane, that traps heat in the air around Earth."},
    {"term": "Mitigation", "meaning": "Actions that slow climate change, such as planting trees or using less fossil fuel."},
    {"term": "Adaptation", "meaning": "Changes that help people live well as the climate changes, such as terraces that hold water."},
    {"term": "Urban heat island", "meaning": "A part of a city that is hotter than nearby areas because it has lots of pavement and buildings and few trees."},
    {"term": "Redlining", "meaning": "The 1930s practice of marking some neighborhoods, mostly Black ones, as too risky for home loans."},
    {"term": "Environmental racism", "meaning": "When communities of color carry more pollution and environmental harm because of unfair decisions and policies."},
    {"term": "Climate justice", "meaning": "The idea that the people who did the least to cause climate change should not carry the heaviest burden, and everyone gets a say in the fixes."},
    {"term": "Food sovereignty", "meaning": "A community's right and power to shape the system that grows and shares its food."}]})

# ---------------------------------------------------------------- what is climate change
add({"type": "phase", "phase": "explore", "title": "What is climate change?", "minutes": "10 min"})
add({"type": "tapline", "title": "The blanket around Earth", "prompt": "Three ideas make the story. Tap each one.", "points": [
    {"name": "Greenhouse gases", "text": "gases in the air that hold heat. Carbon dioxide comes from burning fossil fuels, such as coal, oil and gas, and from cutting down forests. Methane comes from landfills, rice fields, the digestion and manure of livestock, and leaks from gas pipelines. Nitrous oxide comes from farming, especially fertilizer."},
    {"name": "Heat trapping", "text": "Sunlight warms Earth, and Earth sends heat back up toward space. Greenhouse gases absorb much of that heat and send some of it back down. A little of this is healthy, because it keeps Earth warm enough for life. More gases means more heat held in."},
    {"name": "Rising temperatures", "text": "Since the mid 1900s, human activity has been adding gases faster than nature can remove them. The UN Environment Programme reports that the average world temperature has risen about 1.1 to 1.2 degrees Celsius so far. That sounds small, but it shifts rain, heat waves, storms and seasons."}],
     "after": "Look back at the gases. Farming shows up on that list, and so do landfills. That means farming and food systems are both **affected by** climate change and **part of** the solution."})
add({"type": "skychoice", "promptId": "agri-m9-causes", "noRank": True, "title": "What is warming the planet now?", "intro": "Open each idea, then decide what the evidence says.",
     "cards": [
        {"id": "natural", "title": "Natural causes", "text": "Earth's climate has changed before, because of volcanic eruptions and slow changes in Earth's orbit and in sunlight. NASA scientists say these natural causes are still at work today, but they are too small or too slow to explain the rapid warming of recent decades."},
        {"id": "human", "title": "Human activity", "text": "NASA reports that burning fossil fuels and cutting down forests have added large amounts of carbon dioxide to the air, along with methane and nitrous oxide from farming, landfills and other sources. The Intergovernmental Panel on Climate Change, a group of scientists from countries all over the world, calls the human role in raising these gases unequivocal."}],
     "question": "What best explains the warming we see now?",
     "options": [
        {"id": "h", "label": "Human activity, mainly burning fossil fuels and clearing forests", "best": True, "result": "That is what the evidence shows. Natural causes matter over thousands of years, but they cannot explain this fast a change."},
        {"id": "n", "label": "Natural cycles alone", "best": False, "result": "Natural cycles are real, but they are too small or too slow. Look again at the card about natural causes."}],
     "done": "Knowing the cause is empowering. If people are the cause, people can be the solution."})
add({"type": "paragraph", "text": "Here is a good test of understanding. **Mitigation** means slowing climate change, for example by planting trees or burning less fossil fuel. **Adaptation** means living well as the climate changes, for example building terraces that hold water. Communities need both, and as you will see, many Afro-Indigenous practices are adaptations that have worked for hundreds of years."})

# ---------------------------------------------------------------- agriculture
add({"type": "phase", "phase": "explore", "title": "Climate and the food system", "minutes": "8 min"})
add({"type": "tapline", "title": "From drought to the price tag", "prompt": "Follow one chain from the field to the store. Tap each link.", "points": [
    {"name": "Drought", "text": "Rain comes late, stops early or does not come. Heat dries the soil faster. Most cropland in sub-Saharan Africa depends only on rain, so a dry spell hits hard."},
    {"name": "Crop loss", "text": "Young plants wilt, seeds fail to sprout and harvests shrink. Heat and drought together can reduce yields of staple crops such as maize."},
    {"name": "Food shortages", "text": "With less grain, beans or vegetables coming in, there is less to eat and less to sell. Families who grow their own food lose their harvest and their savings together."},
    {"name": "Price increases", "text": "When food is scarce, prices rise. Families with the least money feel it first."}],
     "after": "Each link depends on the one before it. That is why scientists call this a **system**, and why a change anywhere along the chain can help or hurt everything after it."})
add({"type": "callout", "variant": "remember", "title": "What the scientists found for Africa", "text": "The Intergovernmental Panel on Climate Change reports that human-caused climate change has already cut the growth of farm productivity in Africa by about 34 percent since 1961, more than in any other region. It also reports that between 55 and 62 percent of the workforce in sub-Saharan Africa works in agriculture, and that about 95 percent of the cropland there depends on rain. Africa is also one of the lowest contributors to the emissions that cause the warming. Sources put Africa's share of global greenhouse gas emissions at roughly 2 to 4 percent, depending on the source and the year. So the people with the least to do with the cause often feel the effects first. That pattern is called **climate injustice**."})
add({"type": "reflection", "promptId": "agri-m9-food-think", "variant": "optional", "prompt": "How does climate change affect food systems? Use one link from the chain.", "placeholder": "Climate change affects food systems because..."})

# ---------------------------------------------------------------- who is affected
add({"type": "phase", "phase": "lens", "title": "Who feels it first?", "minutes": "12 min"})
add({"type": "paragraph", "text": "Climate change does not land evenly. Two neighborhoods in the same city can have the same sky and feel a heat wave very differently. One has big trees, parks and grass. The other has asphalt, flat roofs and few trees. Scientists call the hotter place an **urban heat island**.\n\nHere is an invented neighborhood. It is made up to show a pattern, so no real place is shown. The four layers show an old lending map from the 1930s, the trees, the pavement and the heat on a summer afternoon. Tap the blocks and switch layers."})
add({"type": "heatlayers", "title": "One neighborhood, four layers", "intro": "Switch layers and tap blocks. Look for what lines up.",
     "note": "An invented neighborhood used as an illustration. It shows a pattern, not real measurements.",
     "layers": [{"id": "map", "label": "1930s lending map"}, {"id": "trees", "label": "Trees"}, {"id": "pave", "label": "Pavement"}, {"id": "heat", "label": "Summer afternoon heat"}],
     "cells": [
        [["B", 0.6, 0.4], ["A", 0.8, 0.25], ["A", 0.9, 0.2], ["A", 0.85, 0.25], ["B", 0.65, 0.4], ["B", 0.55, 0.45]],
        [["B", 0.55, 0.45], ["B", 0.5, 0.5], ["A", 0.7, 0.3], ["B", 0.6, 0.4], ["C", 0.4, 0.6], ["C", 0.35, 0.65]],
        [["D", 0.1, 0.9], ["D", 0.15, 0.85], ["C", 0.3, 0.7], ["C", 0.35, 0.65], ["C", 0.3, 0.7], ["D", 0.15, 0.85]],
        [["D", 0.05, 0.95], ["D", 0.1, 0.9], ["D", 0.15, 0.85], ["C", 0.25, 0.75], ["D", 0.1, 0.9], ["D", 0.08, 0.92]]],
     "notes": {
        "A": "Mapmakers graded blocks like this one 'Best' and marked them green. Banks were encouraged to lend here, so there was money for yards, street trees and parks.",
        "B": "A middle grade, marked blue. Some investment, some trees, some pavement.",
        "C": "A lower middle grade, marked yellow. Less investment and more pavement.",
        "D": "Mapmakers graded blocks like this one 'Hazardous' and outlined them in red, and race was a key reason. Banks were discouraged from lending here, so there was less money for trees, parks, repairs and shade."},
     "done": "Did you notice that the red blocks, the fewest trees, the most pavement and the hottest afternoons line up? That is the pattern scientists found in real cities. A map drawn about 90 years ago is still visible in the temperature today."})
add({"type": "paragraph", "text": "This is not just a guess. In 2020, researchers compared the old lending maps with satellite measurements of summer surface temperatures in 108 urban areas across the United States. In nearly every city they studied, the formerly redlined neighborhoods were hotter than the rest of the city. On average they were almost 5 degrees Fahrenheit hotter than the top-rated neighborhoods, and in some cities the gap was nearly 13 degrees.\n\nSt. Louis fits the pattern too. St. Louis Public Radio has reported that the heat island effect and the legacy of redlining have left predominantly Black neighborhoods in the city several degrees hotter than the areas around them."})
add({"type": "phase", "phase": "lens", "title": "A real map: St. Louis and the Delmar Divide", "minutes": "8 min"})
add({"type": "paragraph", "text": "The invented neighborhood is a model. St. Louis is the real thing, and it is your city. Delmar Boulevard runs west from downtown, and for nearly a century St. Louisans have used it as a marker between Black and white neighborhoods. Writer and historian Eric Sandweiss calls it a sharp crease across the city's racial geography. People call this the **Delmar Divide**.\n\nThe line was not an accident. It was built, one rule at a time, and each rule leaned on the one before. Tap each step."})
if os.path.exists("public/media/agriculture/m9/delmar-divide-race-map-2010.webp"):
    add({"type": "image", "src": "/media/agriculture/m9/delmar-divide-race-map-2010.webp", "alt": "A map of St. Louis made of thousands of colored dots. Blue dots for Black residents fill most of north St. Louis, and red dots for white residents fill most of the south side and the county to the west, with a sharp color change along an east-west line.", "caption": "Where St. Louisans lived in 2010. Each dot is 25 people. Blue is Black, red is white, green is Asian, orange is Hispanic, yellow is other. Delmar Boulevard runs east and west through the middle of the city, and the colors change along it.", "credit": {"text": "Eric Fischer, from 2010 U.S. Census data. Base map OpenStreetMap contributors.", "sourceUrl": "https://commons.wikimedia.org/wiki/Category:Race_and_ethnicity_maps_by_Eric_Fischer", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/"}})
add({"type": "image", "src": "/media/agriculture/m9/stl-holc-map-1937.jpg", "alt": "A 1937 map of greater St. Louis and suburbs. Neighborhoods are shaded green, blue, yellow and pink for first through fourth grade. Much of the pink fourth grade area lies along the Mississippi riverfront and in north St. Louis.", "caption": "The real 1937 'Residential Security Map' of St. Louis made by the federal Home Owners' Loan Corporation. Green is A, 'First Grade'. Blue is B. Yellow is C. Pink is D, 'Fourth Grade', the neighborhoods lenders were told to avoid. Look at the pink areas near the river and north of downtown.", "credit": {"text": "Home Owners' Loan Corporation, May 15, 1937 (U.S. National Archives, Record Group 195). Federal government record. The base map was printed by Chas. Hoelscher, Maps and Mounting."}})
add({"type": "callout", "title": "Look closely", "text": "Find Forest Park, the big gray area in the middle of the map. Then trace the pink and yellow areas and compare them with the green and blue ones. Which kinds of neighborhoods were marked as safe for lending, and which were marked as risks? Who was this map written for, and who did it leave out?"})
add({"type": "foodtimeline", "title": "How the Delmar Divide was built", "whyLabel": "What it did", "intro": "Tap each card.",
     "cards": [
        {"id": "ordinance", "when": "1916 to 1917", "title": "A segregation law", "text": "In 1916 St. Louis voters passed a law that officially made racial segregation in housing the rule. The NAACP fought it in court and won. In 1917 the U.S. Supreme Court struck down this kind of racial zoning.", "why": "Once the law was gone, white homeowners and lenders turned to private tools to do the same job."},
        {"id": "covenants", "when": "1920s to 1948", "title": "Restrictive covenants", "text": "A covenant was a legal promise, written into a property deed, that a house would not be sold to Black buyers. Colin Gordon, a historian at the University of Iowa, found that these agreements spread quickly after about 1925, and that neighbors used them to hem in The Ville, St. Louis's largest Black neighborhood. They did not stop Black St. Louisans from building a thriving community there.", "why": "Black families were shut out of most of the city, and many of those lines are still visible on the map."},
        {"id": "holc", "when": "1937 and 1940", "title": "The lending map", "text": "The federal Home Owners' Loan Corporation graded St. Louis neighborhoods from A to D. Historians such as Gordon have mapped these grades together with the covenant-restricted blocks to show how the two sets of rules stacked on top of each other.", "why": "Neighborhoods graded D were treated as risky, so lenders held back money for homes, trees and repairs."},
        {"id": "shelley", "when": "1948", "title": "Shelley v. Kraemer", "text": "A Black St. Louis family, the Shelleys, bought a house in a neighborhood with a covenant, and white neighbors sued. The Supreme Court ruled in 1948 that courts could not enforce racial covenants.", "why": "A big legal win, and it began in St. Louis. But the neighborhoods the old rules had made did not change overnight."},
        {"id": "today", "when": "Today", "title": "The divide in everyday life", "text": "As of 2012, reports put the neighborhoods just south of Delmar at about 73 percent white and the neighborhoods just north at about 98 percent Black. Health researchers at Washington University have documented large gaps in health between the two sides, including a reported gap of about 15 years in life expectancy. St. Louis Public Radio reports that heat and the legacy of redlining have left predominantly Black neighborhoods in the city several degrees hotter than the areas around them.", "why": "Hotter streets, fewer trees and poorer health are part of the same story, which is why climate justice starts with the map."}],
     "ask": "Why does a line drawn long ago still matter for climate?", "note": "Because the line decided where money, trees, parks and shade went for generations. Heat does not care about the law that is gone. It follows the pavement that stayed."})
add({"type": "reflection", "promptId": "agri-m9-delmar-think", "variant": "optional", "prompt": "Think about a place near you. Is there a line, a road or a tree-lined street that marks a difference? What do you notice on each side?", "placeholder": "Near me, I notice..."})
add({"type": "flipcards", "title": "Three ways it shows up", "prompt": "Tap each card.", "cards": [
    {"front": "Heat", "back": "The U.S. Environmental Protection Agency studied who is likely to face the biggest climate impacts. With 2 degrees Celsius of global warming, it found that Black and African American individuals are 40 percent more likely to live in areas where deaths from extreme temperatures are projected to rise the most."},
    {"front": "Air and health", "back": "The same EPA report found that, with 2 degrees Celsius of warming, Black and African American individuals are 34 percent more likely to live where childhood asthma is projected to rise the most. Overall, the report found that this group faces higher impacts in all six areas it studied, including flooding."},
    {"front": "Food access", "back": "Many neighborhoods have few grocery stores that sell fresh produce. People often call these places food deserts, but farmer and organizer Karen Washington argues the better word is **food apartheid**. A desert is natural, she says, and these gaps were created by human decisions. Also, the neighborhoods have life, gardens and food traditions, so 'empty' is not right either."}]})

# ---------------------------------------------------------------- environmental racism
add({"type": "phase", "phase": "lens", "title": "Why is climate impact unequal?", "minutes": "8 min"})
add({"type": "foodtimeline", "title": "How the gap was built", "whyLabel": "Why it matters for climate", "intro": "Tap each card.",
     "cards": [
        {"id": "redline", "when": "1930s", "title": "Redlining", "text": "A federal agency called the Home Owners' Loan Corporation graded neighborhoods in nearly 250 American cities from A, 'Best', to D, 'Hazardous', and drew maps. Race was a key reason for the grades. Neighborhoods of color got C and D, and only white neighborhoods got A and B. The practice was banned in 1968 by the Fair Housing Act.", "why": "Less lending meant less investment in trees, parks, homes and shade, which set up the heat gap."},
        {"id": "industry", "when": "1930s onward", "title": "Industry next door", "text": "National Geographic's education team notes that the neighborhoods graded D, marked red, were often also in industrial areas with older buildings and infrastructure. Living next to industry can mean dirtier air and more heat-soaking pavement.", "why": "Living next to pollution adds to the heat, the dirty air and the health risks."},
        {"id": "warren", "when": "1982", "title": "Warren County, North Carolina", "text": "North Carolina chose Warren County, a county that was about 60 percent Black and had high poverty, as the place to bury soil contaminated with PCBs, a toxic chemical. Residents argued the choice was about race. A six-week series of protests, joined by the United Church of Christ and the Southern Christian Leadership Conference, did not stop the landfill from being built.", "why": "The protest did not win the landfill fight, but it started a national movement for environmental justice."},
        {"id": "ucc", "when": "1987", "title": "Toxic Wastes and Race", "text": "The United Church of Christ Commission for Racial Justice published a report showing a strong link between where toxic waste sites were and where communities of color lived. The Rev. Benjamin Chavis used the term 'environmental racism' to describe it.", "why": "Naming the pattern and proving it with data gave communities a tool to demand change."},
        {"id": "today", "when": "Today", "title": "Heat, asthma and flooding", "text": "Researchers who compared the old maps with satellite temperatures found that formerly redlined neighborhoods are usually hotter. The EPA projects that Black and African American individuals face higher impacts than other groups in all six categories it studied, from heat and asthma to flooding.", "why": "Climate change adds new weight to burdens that were already unequal."}],
     "ask": "Why is climate impact unequal?", "note": "Because the places that were starved of trees, parks and investment, and loaded with pollution, were chosen by decisions people made. What people built unequally, people can rebuild fairly."})
add({"type": "deepdive", "title": "Go deeper: causes and evidence", "text": "How do scientists know the maps and the heat are connected? They overlay the 1930s maps on modern satellite temperatures and tree cover, and compare block by block. The pattern is strong and appears in nearly every city studied. Historians still discuss how much the maps themselves caused the discrimination, and how much they recorded discrimination that was already happening. A 2023 study of the mapmakers' own notes found that race and poverty both shaped the grades, and that the Federal Housing Administration used its own maps too. Either way, the unequal lending and investment is well documented. A careful scholar keeps both ideas in mind: the pattern is real, and the exact causes are still being studied. The same care applies to the Delmar Divide. Delmar is the best-known line, but historians point out that St. Louis was divided by many rules over many years, and the exact boundary has shifted over time. The figures for each side of Delmar come from reports, so ask where each number came from and how old it is."})

# ---------------------------------------------------------------- Afro-Indigenous resilience
add({"type": "phase", "phase": "lens", "title": "Afro-Indigenous resilience", "minutes": "12 min"})
add({"type": "paragraph", "text": "The story does not stop at harm. Indigenous and African diaspora communities have long practiced climate resilience through land stewardship, water conservation and food sovereignty. They did it long before the words 'climate change' existed, because the weather and the land demanded it."})
add({"type": "tapline", "title": "Four traditions that still work", "prompt": "Tap each one.", "points": [
    {"name": "Terracing: Konso, Ethiopia", "text": "In the dry highlands of southern Ethiopia, the Konso people built dry stone terraces, some up to 5 meters high, around 600 years ago and still farm them. UNESCO named the Konso Cultural Landscape a World Heritage site in 2011. The terraces hold soil in place against erosion, collect water and let the extra drain away, so fields of millet and corn can grow on steep, dry hills."},
    {"name": "Seed saving", "text": "Enslaved Africans and their descendants kept food traditions alive. Crops from West Africa such as okra, black-eyed peas and sorghum arrived on slave ships as food for the voyage and took root in American soil. Many accounts say women also braided seeds into their hair. Gardens tended after the day's forced labor, sometimes by moonlight, added food to meager rations. Saved seeds are crops chosen over many years to grow well in a place, which makes them a living library."},
    {"name": "Community gardens: Detroit", "text": "In 2006 Malik Yakini and neighbors founded the Detroit Black Community Food Security Network. In 2008 it started D-Town Farm, a seven-acre farm in Rouge Park that grows more than 30 kinds of fruits and vegetables. Yakini describes food sovereignty as what a community has when it can define and shape the system that provides its food."},
    {"name": "Reading the sky", "text": "You met this in Module 8. Andean farmers read the Pleiades to adjust their planting, and farmers in Burkina Faso read trees, heat and clouds. Those skills still matter, but the Burkina Faso farmers say the old signs are getting less reliable. That shows why traditional knowledge and modern science work best together."}],
     "after": "Notice what these four share. Each one is local, each one keeps water, soil or seed in the hands of the community, and each one shrinks the damage when the weather turns."})
add({"type": "image", "src": "/media/agriculture/m9/water-protector-signs-aitkin.webp", "alt": "Two hand-painted signs lean against a stone memorial in front of a courthouse. The white sign has painted suns and blue waves and reads We are here to protect the water. The purple sign reads For future generations.", "caption": "Hand-painted signs outside the Aitkin County Courthouse in Minnesota. People who stand up for rivers and lakes often call themselves water protectors, and many of these movements are led by Indigenous nations.", "credit": {"text": "Lashaull, via Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:We_are_here_to_Protect_the_Water_sign_outside_the_Aitkin_County_Courthouse_in_Aitkin,_Minnesota.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/"}})
add({"type": "image", "narrow": True, "src": "/media/agriculture/m9/wangari-maathai.jpg", "alt": "A smiling portrait of Wangari Maathai wearing a pale green head wrap and a dark green top with embroidered scalloped trim.", "caption": "Wangari Maathai, photographed in Washington, D.C.", "credit": {"text": "Kingkongphoto and www.celebrity-photos.com, from Laurel, Maryland, USA", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Wangari_Maathai_in_2001.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 2.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/2.0/", "adapted": False}})
add({"type": "career", "role": "Biologist, tree planter and Nobel Peace Prize winner", "text": "**Wangari Maathai** (1940 to 2011) was born in Nyeri, Kenya. She earned a doctorate in biology and was the first woman from East and Central Africa to do so. In 1977 she founded the Green Belt Movement, which helped women plant tree nurseries and trees across Kenya to hold soil, protect water and provide firewood and food, and it grew into a movement for women's rights and democracy. Maathai was beaten and jailed for her activism. In 2004 she became the first African woman to win the Nobel Peace Prize. The Nobel Committee counted more than 30 million trees planted across Africa, and the Green Belt Movement now reports more than 51 million.\n\nPeople do this kind of work today. **Urban foresters** plan and care for city trees, **environmental justice organizers** help neighborhoods push for clean air and fair investment, and **community farmers** build local food systems. If you live in the St. Louis area, groups here are working on a plan to reduce extreme urban heat."})
add({"type": "reflection", "promptId": "agri-m9-career-think", "variant": "optional", "prompt": "Which of these traditions would help most in your own community, and why?", "placeholder": "In my community, ... would help because..."})

# ---------------------------------------------------------------- chain
add({"type": "phase", "phase": "lens", "title": "Build the chain reaction", "minutes": "8 min"})
add({"type": "paragraph", "text": "Now put the whole system together. Start with climate change and build the chain one link at a time. Then decide where you would break the chain."})
add({"type": "climatechain", "promptId": "agri-m9-chain", "title": "Climate chain reaction", "intro": "Pick the link that comes next.",
     "chain": [
        {"id": "climate", "label": "Climate change", "why": "", "hint": "Think about what extra trapped heat does to rain, wind and temperature."},
        {"id": "weather", "label": "Weather extremes", "why": "More trapped heat means more energy in the air and water, so heat waves, droughts and heavy rains become more common or more intense.", "hint": "Think about what extreme weather does to a farm field."},
        {"id": "crops", "label": "Crop stress", "why": "Heat, drought and floods stress plants. Seeds fail, yields shrink and soil washes away.", "hint": "Think about what smaller harvests do to a family or a country's supply of food."},
        {"id": "food", "label": "Food insecurity", "why": "With smaller harvests and higher prices, some families cannot count on enough food.", "hint": "Think about what happens to people's bodies and to children's learning when food is uncertain."},
        {"id": "health", "label": "Health impacts", "why": "Hunger, heat illness, dirty air and stress all affect people's health, and communities with less money and fewer clinics feel it most.", "hint": ""}],
     "pool": ["health", "weather", "food", "crops"],
     "wrong": "That one does not follow directly.",
     "breakAsk": "Every arrow is a place to step in. Where would you break the chain?",
     "breaks": [
        {"id": "b1", "label": "Slow the warming", "idea": "Between climate change and weather extremes: **mitigation**. Burning less fossil fuel, protecting forests and keeping carbon in the soil all slow the warming."},
        {"id": "b2", "label": "Get ready for extremes", "idea": "Between weather extremes and crop stress: **adaptation**. Mulch, shade, terraces, water storage and early warnings, like the sky signs you studied in Module 8, protect plants when the weather turns."},
        {"id": "b3", "label": "Grow close to home", "idea": "Between crop stress and food insecurity: **food sovereignty**. Seed saving, community gardens, co-ops and diverse crops, like the rotation Carver taught, mean a failure in one place does not empty the table."},
        {"id": "b4", "label": "Care for people", "idea": "Between food insecurity and health impacts: **community care**. Meals programs, cooling centers, clinics and neighbors checking on each other keep a hard time from turning into a health crisis."}],
     "done": "Each answer is right in its own way. A strong system has protection at more than one link."})

# ---------------------------------------------------------------- action lab
add({"type": "phase", "phase": "lens", "title": "Community action lab", "minutes": "8 min"})
add({"type": "image", "src": "/media/agriculture/m9/tree-planting-kaduna.jpg", "alt": "A young woman in a black cap, headscarf and reflective vest kneels on red soil in a grassy field, setting a young tree seedling into a planting hole.",
     "caption": "Planting a tree at a university tree planting project in Kaduna State, Nigeria, in July 2024. One tree is a small act, and many of them together change a place.",
     "credit": {"text": "Abike25", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Tree_planting_kaduna_state.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY 4.0", "licenseUrl": "https://creativecommons.org/licenses/by/4.0/", "adapted": False}})
add({"type": "actionlab", "promptId": "agri-m9-action", "title": "Community action lab", "intro": "Pick one action for a hot street. Then slide the years forward and watch the street change.",
     "sliderLabel": "Time:", "ask": "Choose an action above to begin.",
     "actions": [
        {"id": "trees", "label": "Plant trees", "now": "Shade starts right away on the street, and neighbors work together. A young tree is small, so the cooling is modest at first.",
         "later": "As the trees grow, shade and the water that leaves their leaves cool the street. The EPA says shade and that evaporation can lower peak summer temperatures by about 2 to 9 degrees Fahrenheit, and a review of 308 studies found city forests about 3 degrees Fahrenheit cooler than areas without them.",
         "needs": "Permission from the owner or city, water for the first years, and neighbors who will care for the trees. Start where the street is hottest.",
         "example": "Wangari Maathai's Green Belt Movement helped women plant tree nurseries across Kenya, starting from small community plantings in 1977.", "scene": {"trees": 0.9, "garden": 0.1, "air": 0.5, "waste": 0}},
        {"id": "garden", "label": "Start a garden", "now": "Fresh food growing close to home, a place to meet, and a hands-on classroom for younger scholars.",
         "later": "Food grown close to home is harder to cut off. A garden can grow into a farm, a co-op and a way for neighbors to shape their own food system. Plants also cool a paved lot.",
         "needs": "Land with permission or a lease, soil that has been tested for lead and other contaminants, water, tools and a crew.",
         "example": "D-Town Farm in Detroit began in 2008 and now grows more than 30 kinds of fruits and vegetables on seven acres, run by the Detroit Black Community Food Security Network.", "scene": {"trees": 0.2, "garden": 0.9, "air": 0.2, "waste": 0.1}},
        {"id": "air", "label": "Advocate for clean air", "now": "Your voice goes to the people who decide, through a letter, a petition or a speech at a public meeting. Decisions can take time.",
         "later": "Cleaner air means fewer asthma attacks and healthier days. In the EPA's projections, Black and African American individuals are 34 percent more likely to live where childhood asthma rises the most with 2 degrees Celsius of warming, so clean air is a justice issue.",
         "needs": "Facts you can check, a clear ask, allies and patience.",
         "example": "In 1982 the people of Warren County and their allies protested a toxic landfill. They did not stop it, but they started the national environmental justice movement.", "scene": {"trees": 0.2, "garden": 0, "air": 0.9, "waste": 0.2}},
        {"id": "waste", "label": "Reduce waste", "now": "Less trash on the street and in the bin, and money saved by reusing and repairing things.",
         "later": "Landfills release methane, a heat-trapping gas, as waste breaks down. Composting food scraps turns them into soil instead, so the garden gets richer and the landfill gets smaller.",
         "needs": "A plan for sorting, a place to compost and neighbors who join in.",
         "example": "You built a compost pile in Module 5. A community compost site does the same thing for a whole block.", "scene": {"trees": 0, "garden": 0.3, "air": 0.2, "waste": 0.9}},
        {"id": "share", "label": "Share and store food", "now": "Neighbors swap extra harvest and meals, so less food is wasted and no one goes without when their own garden has a bad week.",
         "later": "A shared pantry, a seed library or a food co-op gives a block a cushion. When a heat wave or flood hurts one garden, the community's food does not run out. Drying, canning and other old ways of keeping food make a harvest last past the season.",
         "needs": "A safe place to store food, clear food safety habits, volunteers and a way to know who needs what. Ask neighbors what they would use.",
         "example": "The Detroit People's Food Co-op, started by the Detroit Black Community Food Security Network, is a community-owned grocery store that sells produce from D-Town Farm and other local Black-owned farms.", "scene": {"trees": 0.1, "garden": 0.5, "air": 0.1, "waste": 0.5}}],
     "done": "Every one of these actions helps. The strongest plans start where the need is greatest, and ask the people who live there what they want."})
add({"type": "callout", "variant": "ritual", "title": "Where would you start?", "text": "Look back at the heat layers. If you only had money for one block, which kind of block would you choose first, and why? Justice means starting where the harm is greatest, not where it is easiest."})

# ---------------------------------------------------------------- ledger
add({"type": "phase", "phase": "ledger", "title": "Your Systems Ledger", "minutes": "8 min"})
add({"type": "systemsledger", "promptId": "agri-m9-ledger", "moduleOrder": 9, "noPlot": True, "title": "Your Systems Ledger",
     "intro": "Update your system. Climate, food and power are all linked.",
     "levels": [{"key": "environmental_risk", "label": "Environmental risk", "options": ["low", "medium", "high"]},
                {"key": "food_security", "label": "Food security", "options": ["fragile", "stable", "strong"]},
                {"key": "power_and_access", "label": "Power and access", "options": ["limited", "moderate", "strong"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because climate change ____, it affects ____, which leads to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "Environmental harm → social harm → vulnerability → environmental harm. Write a loop of your own, and where it could be broken: ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best way to protect communities is ____ because ____."}]})

# ---------------------------------------------------------------- check
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Knowledge check", "promptId": "agri-m9-quick-check", "questions": [
    {"q": "What is the main cause of the rapid warming we see now?", "options": ["Human activity, especially burning fossil fuels and clearing forests, which adds heat-trapping gases to the air", "Changes in Earth's orbit", "Volcanic eruptions"], "answer": 0, "explain": "Natural causes are real but too small or too slow to explain the rapid warming of recent decades."},
    {"q": "Why do some communities feel climate change more than others?", "options": ["Past decisions such as redlining left some neighborhoods with fewer trees, more pavement, more pollution and less money to cope", "Their weather is different from everyone else's", "They do not prepare"], "answer": 0, "explain": "Inequality was built by policies and decisions. That is why the same heat wave feels different on different blocks."},
    {"q": "What is climate justice?", "options": ["The idea that the people who did the least to cause climate change should not carry the heaviest burden, and everyone gets a voice in the solutions", "A court that punishes weather", "A plan to move everyone out of hot cities"], "answer": 0, "explain": "Climate justice joins fairness and action. It asks who is harmed, who decides and who benefits from the fix."},
    {"q": "Which of these is an adaptation, not mitigation?", "options": ["Building dry stone terraces to hold water on a steep, dry hill", "Burning less coal", "Protecting a rainforest from being cut"], "answer": 0, "explain": "Adaptation helps people live well in a changing climate. Mitigation slows the change itself."}]})
add({"type": "reflection", "promptId": "agri-m9-reflection", "variant": "exit_ticket", "prompt": "What responsibility do we have to protect the Earth and each other?", "placeholder": "We have a responsibility to..."})

# ---------------------------------------------------------------- bridge
add({"type": "callout", "variant": "ritual", "title": "You now have every tool", "text": "You can follow the chain from soil to food to health to power, and from a changing climate back again. In Module 10 you put it all together and design a system for liberation. That is where you earn the title **Systems Steward**."})
add({"type": "sources", "items": [
    {"label": "NASA, The Causes of Climate Change", "url": "https://science.nasa.gov/climate-change/causes/"},
    {"label": "NASA Earth Observatory, Global Warming (natural and human causes)", "url": "https://earthobservatory.nasa.gov/features/GlobalWarming/page4.php"},
    {"label": "UN Environment Programme, Climate emergency", "url": "https://www.unep.org/climate-emergency"},
    {"label": "IPCC AR6 Working Group II, Africa fact sheet", "url": "https://www.ipcc.ch/report/ar6/wg2/downloads/outreach/IPCC_AR6_WGII_FactSheet_Africa.pdf"},
    {"label": "IPCC AR6 Working Group II, Chapter 9: Africa", "url": "https://www.ipcc.ch/report/ar6/wg2/chapter/chapter-9/"},
    {"label": "Brookings, Africa and climate change", "url": "https://www.brookings.edu/wp-content/uploads/2016/07/africa-sy.pdf"},
    {"label": "Hoffman, Shandas and Pendleton (2020), The Effects of Historical Housing Policies on Resident Exposure to Intra-Urban Heat: A Study of 108 US Urban Areas, Climate 8(1)", "url": "https://doi.org/10.3390/cli8010012"},
    {"label": "NPR, Racist housing practices from the 1930s linked to hotter neighborhoods today", "url": "https://www.npr.org/2020/01/14/795961381/racist-housing-practices-from-the-1930s-linked-to-hotter-neighborhoods-today"},
    {"label": "St. Louis Public Radio, Extreme heat is coming", "url": "https://stlpr.org/health-science-environment/2023-06-21/extreme-heat-is-coming-what-is-st-louis-doing-about-the-silent-killer-of-climate-change"},
    {"label": "University of Richmond, Mapping Inequality and Not Even Past", "url": "https://dsl.richmond.edu/socialvulnerability/"},
    {"label": "National Geographic Education, MapMaker: Redlining in the United States", "url": "https://education.nationalgeographic.org/resource/mapmaker-redlining-united-states/"},
    {"label": "Fishback, LaVoice, Shertzer and Walsh (2023), The HOLC Maps, Journal of Economic History", "url": "https://www.cambridge.org/core/product/A1BC46058B2EDCBD796977FF66B33FA3/core-reader"},
    {"label": "Eric Sandweiss, Delmar Boulevard: Segregation in concrete, The Common Reader (Washington University in St. Louis)", "url": "https://commonreader.wustl.edu/delmar-boulevard/"},
    {"label": "Colin Gordon, Dividing the City: race-restrictive covenants in St. Louis (University of Iowa)", "url": "https://dsps.lib.uiowa.edu/thedividedcity/"},
    {"label": "Colin Gordon, Mapping Decline: St. Louis and the fate of the American city", "url": "https://mappingdecline.lib.uiowa.edu/about"},
    {"label": "City of St. Louis, On the Map: Lewis Place", "url": "https://www.stlouis-mo.gov/government/departments/mayor/news/on-the-map-lewis-place.cfm"},
    {"label": "Washington University Journal of Law and Policy, Gordon, St. Louis and Shelley v. Kraemer", "url": "https://journals.library.wustl.edu/lawpolicy/article/8586/galley/25402/view"},
    {"label": "St. Louis Public Radio, Segregation is literally killing us, health researcher says", "url": "https://stlpr.org/2015-06-27/segregation-is-literally-killing-us-health-researcher-says"},
    {"label": "Washington University Global Health Center, Understanding the Delmar Divide through a public health lens", "url": "https://sites.wustl.edu/globalhealthcenter/understanding-the-delmar-divide-through-a-public-health-lens"},
    {"label": "Federal Reserve Bank of St. Louis FRASER, HOLC security maps (no copyright, United States)", "url": "https://fraser.stlouisfed.org/archival-collection/records-federal-home-loan-bank-board-6751"},
    {"label": "U.S. EPA, Climate Change and Social Vulnerability in the United States (2021)", "url": "https://epa.gov/newsreleases/epa-report-shows-disproportionate-impacts-climate-change-socially-vulnerable"},
    {"label": "U.S. EPA, Benefits of Trees and Vegetation", "url": "https://epa.gov/heatislands/benefits-trees-and-vegetation"},
    {"label": "U.S. EPA, Using Trees and Vegetation to Reduce Heat Islands", "url": "https://epa.gov/heatislands/using-trees-and-vegetation-reduce-heat-islands"},
    {"label": "UNC Libraries, We Birthed a Movement (Warren County PCB protests)", "url": "https://exhibits.lib.unc.edu/exhibits/show/we-birthed/infancy"},
    {"label": "United Church of Christ, A Movement Is Born: Environmental Justice and the UCC", "url": "https://www.ucc.org/?p=126824"},
    {"label": "King County, How Black activists brought us environmental justice", "url": "https://kingcounty.gov/en/dept/dnrp/waste-services/hazardous-waste-program/news-events/news/black-history-month-2023"},
    {"label": "UNESCO, Konso Cultural Landscape", "url": "https://whc.unesco.org/en/list/1333"},
    {"label": "University of York, World heritage site depends on understanding past", "url": "https://www.york.ac.uk/news-and-events/features/2017/world-heritage-site-depends-on-understanding-past/"},
    {"label": "Cornell, Seeds of Survival and Celebration: Plants and the Black Experience", "url": "https://as.cornell.edu/news/seeds-survival-botanic-gardens-honors-black-experience"},
    {"label": "Smithsonian, Gardens of Resilience: Celebrating African American Foodways and Horticulture", "url": "https://resilience.si.edu/story/gardens-of-resilience-african-american-food-horticulture"},
    {"label": "Sierra Club, The Preservation of Culture Begins With a Seed", "url": "https://sierraclub.org/sierra/preservation-culture-begins-seed"},
    {"label": "Smithsonian National Museum of American History, Detroit Black Community Food Security Network", "url": "https://americanhistory.si.edu/ne/node/33040"},
    {"label": "Michigan Public, Malik Yakini and Detroit's new Black-owned food co-op", "url": "https://www.michiganpublic.org/economy/2024-02-16/malik-yakini-and-detroits-new-black-owned-food-co-op-aim-to-build-food-sovereignty"},
    {"label": "NRDC, Food Apartheid: Racialized Access to Healthy Affordable Food", "url": "https://www.nrdc.org/experts/nina-sevilla/food-apartheid-racialized-access-healthy-affordable-food"},
    {"label": "Nobel Prize, Wangari Maathai, Facts and Press release (2004)", "url": "https://www.nobelprize.org/prizes/peace/2004/maathai/facts/"},
    {"label": "Green Belt Movement, via Google Arts and Culture, Wangari Maathai: Mother of Trees", "url": "https://artsandculture.google.com/story/qAVBKraGjgXMeA"},
    {"label": "Kaboré and others (2024), Farmers' Perception of Indigenous Seasonal Forecast Indicators in North Central Burkina Faso, CC BY 4.0", "url": "https://doi.org/10.5539/sar.v13n1p28"}]})
add({"type": "nextmodule", "text": "You have traced the whole system. Now it is time to design one.", "button": "Enter Module 10"})

B = [b for b in B if b]
write(9, "Climate Change & Climate Justice: Systems, Power & the Future", "/media/agriculture/covers/roots-09.jpg", B, "DRAFT 2026-12-13 (awaiting Hero approval)")
