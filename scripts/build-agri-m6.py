"""Builds the Roots and Resilience Module 6 draft, Foodways, Wellness and Plant
Knowledge, from Hero's outline. Writes
src/content/drafts/roots-and-resilience-m6.json. All copy is NEW and awaits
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







# ---------------------------------------------------------------- Module 6
B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **food historian and wellness detective**: someone who respects what communities know about food and plants, and also checks claims against evidence.",
     "minutes": "About 75 minutes. The Deep Dive adds about 15 minutes.",
     "realWorld": "How can food and plant knowledge support health and freedom without spreading misinformation?", "softSkills": ["Evidence-based thinking", "Cultural respect", "Asking good questions"], "career": "Food justice leader"})
add({"type": "image", "src": "/media/agriculture/m6/diaspora-kitchen.svg", "alt": "An original drawing of a kitchen and market table with a steaming pot, bowls of grains and beans, bundles of herbs hanging above, and a sunny window.",
     "caption": "Food carries memory. A pot on the stove can hold a whole history.", "credit": {"text": "Original illustration made for SoveU"}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **explore** food traditions of the African diaspora, **explain** how food has been used as resistance, **compare** what herbs are traditionally used for with what research shows, **trace** the story of Dr. Sebi through the record, and **sort** health claims by how strong the evidence is."})
add({"type": "phase", "phase": "engage", "title": "Food is never just food", "minutes": "8 min"})
add({"type": "paragraph", "text": "Think about a dish that someone in your family makes for special days. Where did the recipe come from? Who taught it? What does it mean to the people who eat it?\n\nFor many families, food is **memory**. It carries stories across oceans and across generations. It is also **power**. Who grows the food, who owns the land, and who is allowed to sit and eat have all been fought over in history.\n\nFood is also tied to **health**, and that is where we have to be careful. Communities hold deep knowledge about plants, and some of it has been confirmed by research. Some of it has not been tested. And some claims about food and herbs are simply not true. A good scholar can honor the knowledge and still ask, \"How do we know?\""})
add({"type": "vocab", "terms": [
    {"term": "Foodways", "meaning": "The foods a community grows, cooks and eats, and the customs and stories around them."},
    {"term": "Diaspora", "meaning": "People of one homeland who now live in many places around the world, and the culture they carry with them."},
    {"term": "Resistance", "meaning": "Standing up against unfair treatment or power."},
    {"term": "Herbal knowledge", "meaning": "What a community has learned over time about using plants for food, tea and healing."},
    {"term": "Lived experience", "meaning": "What a person knows because it happened to them. It is real, and it is one kind of evidence."},
    {"term": "Evidence", "meaning": "Information that helps us decide whether a claim is true. Strong evidence can be checked by others."},
    {"term": "Clinical trial", "meaning": "A study that tests a treatment on many people and compares results with a group that did not get it."},
    {"term": "Wellness", "meaning": "Being well in body, mind and community, not only free from illness."}]})
add({"type": "phase", "phase": "explore", "title": "African diaspora food traditions", "minutes": "14 min"})
add({"type": "paragraph", "text": "When Africans were taken across the Atlantic by force, they carried **knowledge** that could not be chained: how to grow rice in wet land, how to cook with okra and cowpeas, how to season a pot. Food historians such as Jessica B. Harris have traced how foods like okra, black-eyed peas and watermelon came to the Americas from Africa.\n\nThe map below shows four places where African foodways took root and changed. Each has its own history. Some of that history is mixed with Indigenous peoples, such as the Taíno of the Caribbean, and with European and other influences. That is how **Afro-Indigenous** foodways took shape."})
add({"type": "foodmap", "title": "Four food traditions, one thread", "intro": "Pick a place, then trace one food as it travels.",
     "regions": [
        {"id": "wafrica", "name": "West Africa", "where": "Senegal to Nigeria and beyond", "pins": [[-4, 12], [7, 7]],
         "staples": "Millet, sorghum, fonio, African rice, yams, plantains, black-eyed peas, okra, sesame, egusi (melon seeds), and red palm oil along the coast.",
         "ways": "Soups and stews of leafy greens, pounded roots like fufu, and grains cooked into thick porridges. Many families grow much of what they eat.",
         "story": "West Africa is home to many peoples, languages and cuisines. No single dish speaks for all of it."},
        {"id": "caribbean", "name": "Caribbean", "where": "Jamaica, Haiti, Trinidad and many more islands", "pins": [[-77, 18.2], [-61, 11]],
         "staples": "Cassava (a staple of the Indigenous Taíno), callaloo, ground provisions such as yam and sweet potato, plantain, and in Jamaica ackee and saltfish, the national dish.",
         "ways": "Stews and pots that blend African, Indigenous, European and later Asian traditions. Enslaved communities grew ground provisions to add to small rations.",
         "story": "Caribbean food took shape through Indigenous survival, colonization, enslavement, indenture and migration. Cassava shows the layers: an Indigenous staple that was creolized with African techniques."},
        {"id": "southus", "name": "Southern United States", "where": "The Gullah Geechee corridor and the South", "pins": [[-80.5, 32.2], [-90, 32.5]],
         "staples": "Rice, okra, benne (sesame), groundnuts, cowpeas, collards and other greens, sweet potatoes, and fresh seafood.",
         "ways": "One-pot rice dishes like perloo, red rice, okra soup and slow-braised greens. Gullah Geechee foodways are some of the oldest traditions still widely practiced in the United States.",
         "story": "The Sea Islands and coast looked much like parts of West Africa, so many practices carried on. Hoppin' John, made with peas and rice, is eaten on New Year's Day for good luck."},
        {"id": "brazil", "name": "Brazil", "where": "Bahia, on the northeast coast", "pins": [[-38.5, -12.9]],
         "staples": "Black-eyed peas, dendê (red palm oil), okra, shrimp and hot peppers, the ingredients that fill and flavor acarajé and its sauces.",
         "ways": "Acarajé is a fritter of black-eyed peas fried in dendê oil. It descends from a Yoruba food called àkàrà, and it is also a sacred food in the Candomblé religion.",
         "story": "The baianas, women who make and sell acarajé in the streets, have kept this craft alive. Brazil has recognized the craft as cultural heritage."}],
     "threadAsk": "Follow a food. Pick one and see where it appears:",
     "threads": [
        {"id": "bep", "food": "Black-eyed peas", "where": {"wafrica": "Cooked in stews and fried into fritters.", "southus": "Hoppin' John, eaten at New Year for luck.", "brazil": "Mashed and fried as acarajé."}, "note": "Same plant, different pots. A food can carry a history in its name and in its uses."},
        {"id": "okra", "food": "Okra", "where": {"wafrica": "Used to thicken soups and stews.", "southus": "Gumbo, okra soup and pickled okra."}, "note": "You may have heard a story that women hid okra seeds in their hair on the voyage. It is a story passed down, and historians have not documented it, so we treat it as folklore."},
        {"id": "rice", "food": "Rice", "where": {"wafrica": "African rice has been grown on the coast from Senegal to Sierra Leone.", "southus": "Gullah Geechee rice cooking. Red rice looks a lot like jollof rice."}, "note": "Historian Judith Carney argues in her book Black Rice that African rice knowledge helped build the rice farms of the Carolinas. Historians keep studying how much."},
        {"id": "oil", "food": "Red palm oil", "where": {"wafrica": "The main cooking oil along the coast.", "brazil": "Dendê oil, the heart of acarajé."}, "note": "A single ingredient can mark a whole cooking tradition."},
        {"id": "sesame", "food": "Sesame (benne)", "where": {"wafrica": "Sesame is used in cooking in many regions.", "southus": "Benne wafers, a small sesame cookie of the Lowcountry."}, "note": "Benne is the word used in the Sea Islands for sesame."},
        {"id": "cassava", "food": "Cassava", "where": {"wafrica": "Pounded into fufu and made into garri. Portuguese traders brought it to West Africa later.", "caribbean": "A staple of Indigenous Caribbean peoples long before 1492, made into flat bread."}, "note": "Bitter cassava must be grated, squeezed and cooked to be safe. The knowledge of how to process it is itself a kind of science."}],
     "sourceCheck": {"title": "When sources disagree: feijoada", "text": "Many people say feijoada, the black bean stew of Brazil, was invented by enslaved people from scraps. Some food historians argue it comes from European stews instead. Both ideas are in the record, so we say plainly that this one is debated."}})
add({"type": "reflection", "promptId": "agri-m6-food-think", "variant": "optional", "prompt": "What food in your life carries a story? Who passed it to you?", "placeholder": "A food that carries a story for me is..."})
add({"type": "phase", "phase": "explore", "title": "Food as resistance", "minutes": "12 min"})
add({"type": "paragraph", "text": "If you control food, you can control people. That is why, again and again, people who wanted freedom turned to food: growing it, sharing it, or claiming the right to sit and eat it.\n\nOpen each card on the timeline. Look for who held power over food in each story, and what people did about it."})
add({"type": "foodtimeline", "title": "Food and freedom, a timeline", "intro": "Tap each card.",
     "cards": [
        {"id": "ground", "when": "1600s to 1800s", "title": "Growing to survive", "text": "Enslaved people were given small rations. Many grew their own food on small plots and kept cooking traditions alive. In the Caribbean these were called ground provisions. On the Georgia and Carolina coast, rice, cowpeas and okra kept their place at the table.", "why": "Growing and cooking your own food, even in tiny ways, was a way to feed your family and keep your culture."},
        {"id": "greensboro", "when": "1960", "title": "The lunch counter sit-ins", "text": "On 1 February 1960, four first-year college men from North Carolina A&T sat down at the Woolworth's lunch counter in Greensboro, where Black customers were not served. Ezell Blair Jr., David Richmond, Franklin McCain and Joseph McNeil stayed seated. Others joined, and the counter finally integrated on 25 July 1960.", "why": "Being served a meal meant being treated as a full person. The sit-ins showed that a seat at a counter could challenge a whole system."},
        {"id": "freedomfarm", "when": "1967", "title": "Freedom Farm", "text": "Fannie Lou Hamer started the Freedom Farm Cooperative in the Mississippi Delta with 40 acres. It had a pig bank, where families received pigs and passed offspring on to neighbors, and it grew to hundreds of acres and helped feed hundreds of families. Hamer believed that having land and food of your own meant no one could control you.", "why": "Many Black sharecropping families could lose their homes and jobs if they tried to vote. Owning land and food gave people more freedom to speak up."},
        {"id": "breakfast", "when": "1969", "title": "Free Breakfast for Children", "text": "In January 1969 the Black Panther Party began a free breakfast program at St. Augustine's Episcopal Church in Oakland, California. The first day fed 11 children, and by the end of the week about 135 came. By the end of 1969, about 20,000 children had been fed in many cities. Historians note that the federal school breakfast program grew in the years after.", "why": "Children who are hungry have a hard time learning. The program said that feeding children was a community duty."},
        {"id": "today", "when": "Today", "title": "Food justice and land", "text": "Black farmers once ran about 925,000 farms in the United States, in 1920. The 2022 Census of Agriculture counted about 32,700 Black-operated farms. Today groups such as Soul Fire Farm in Grafton, New York, led by Leah Penniman and Jonah Vitale-Wolff, train Black and Latinx farmers and share food through a sliding-scale farm share. Penniman wrote a book called Farming While Black.", "why": "Land loss and food access are still tied to power. Food justice means everyone having the land, skills and money to grow and eat good food."}],
     "ask": "Why is food political?", "note": "Because food is needed by everyone, whoever controls it holds power. Each story shows people taking some of that power back."})
add({"type": "reflection", "promptId": "agri-m6-political-think", "variant": "optional", "prompt": "Why is food political? Use one story from the timeline.", "placeholder": "Food is political because..."})
add({"type": "phase", "phase": "explore", "title": "Plants and herbal knowledge", "minutes": "12 min"})
add({"type": "paragraph", "text": "For most of history, plants were the main medicine. Today, many modern medicines still began with plants. That is good reason to respect herbal knowledge.\n\nIt is also a reason to be careful. A plant can be a food, a tea, a seasoning, or a strong medicine, and the dose and the form matter. The shelf below shows five plants that appear in many kitchens. For each, we place **tradition** next to **what research shows**."})
add({"type": "herbshelf", "title": "The herb shelf", "intro": "Tap an herb. Read the tradition, then the research, then the care notes.",
     "herbs": [
        {"id": "ginger", "name": "Ginger", "where": "Used in West African cooking, among many others",
         "uses": "A warming spice in food and a tea for upset stomachs.", "meaning": "Offering ginger tea to someone who feels sick is a way of showing care.",
         "science": {"level": "emerging", "label": "Emerging", "text": "Studies suggest ginger supplements may help with nausea in pregnancy. Evidence for other kinds of nausea is uncertain."},
         "care": "It can cause heartburn and stomach upset. Anyone who is pregnant should check with a health provider first."},
        {"id": "garlic", "name": "Garlic", "where": "Used in kitchens around the world",
         "uses": "A seasoning, and in many families a home remedy.", "meaning": "A pot that starts with garlic often says home.",
         "science": {"level": "limited", "label": "Limited evidence", "text": "Research suggests a small drop in blood pressure at most, with weak evidence. Results on cholesterol are mixed."},
         "care": "Garlic supplements can raise the risk of bleeding. Raw garlic on the skin can burn."},
        {"id": "moringa", "name": "Moringa", "where": "Leaves and pods eaten in parts of Africa and Asia",
         "uses": "Eaten as a green and pods, and used in traditional medicine.", "meaning": "Sometimes called a tree of life because it can grow where other greens struggle.",
         "science": {"level": "limited", "label": "Limited evidence", "text": "Lab studies are plentiful, but studies in people are few and mixed. Reviews say it is too early to draw firm conclusions about health claims."},
         "care": "Eating the leaves as food is common. Concentrated extracts and supplements have not been well tested in people."},
        {"id": "hibiscus", "name": "Hibiscus", "where": "Sorrel in the Caribbean, bissap in Senegal, karkadé in Egypt and Sudan",
         "uses": "A deep red tea or cold drink served at celebrations.", "meaning": "A drink of welcome and holidays in many places.",
         "science": {"level": "emerging", "label": "Emerging", "text": "Several reviews of clinical trials found small drops in blood pressure, but the studies vary a lot, and one major review said it is unsure."},
         "care": "Because it may lower blood pressure a little, anyone who takes blood pressure medicine should ask a doctor first."},
        {"id": "neem", "name": "Neem", "where": "Used in South Asian and African traditions",
         "uses": "Twigs chewed to clean the teeth, and leaves and bark in traditional remedies.", "meaning": "In some places it is called the village pharmacy.",
         "science": {"level": "limited", "label": "Limited evidence", "text": "Good studies on how safe and how well it works are lacking."},
         "care": "Neem oil that is swallowed has caused severe poisoning and deaths in children. Never give it to a child, and keep it out of reach."}],
     "reminder": "Herbs are real chemistry. A tea, a food and a concentrated extract can act very differently. If you take any medicine, ask a doctor or pharmacist before adding an herb."})
add({"type": "phase", "phase": "lens", "title": "Dr. Sebi: a case study in evidence", "minutes": "18 min"})
add({"type": "paragraph", "text": "You may have heard of **Dr. Sebi**. His real name was **Alfredo Bowman**. He was born in Honduras in 1933, and he taught that eating certain plant foods and using herbs could heal the body. He sold herbal products, and he spoke about African ancestry and wellness. Many people admired him, and many still do.\n\nHe is also a good person to study as a scholar, because his story raises a hard question: **what do we do when people say a method helped them, but the scientific record says something different?** We will take it one step at a time, with the facts, and treat everyone in the story with respect."})
add({"type": "recordtrail", "title": "The record, step by step", "intro": "Move through the steps. Each step shows what was claimed, what the record shows, or what research shows.",
     "steps": [
        {"id": "life", "label": "His life", "kind": "life", "title": "Who he was", "text": "Alfredo Bowman said he learned herbal healing from his grandmother in Honduras. He founded the USHA Research Institute and a healing village near La Ceiba, and he sold herbal products. He was not a medical doctor and had no formal medical training, though he was known as Dr. Sebi.", "source": "PolitiFact, 2023"},
        {"id": "trust", "label": "Why people trusted him", "kind": "record", "title": "A history of mistrust", "text": "Many Black families had good reasons to distrust the medical system. From 1932 to 1972, in the Tuskegee study, 600 Black men were observed over decades without informed consent, and treatment was not offered even after penicillin could cure syphilis. In the 1980s, during the early AIDS crisis, many people felt ignored. Someone who spoke warmly about Black health and ancestry, and who offered hope, could feel safer than a hospital.", "source": "CDC, Tuskegee timeline"},
        {"id": "lived", "label": "What people said", "kind": "record", "title": "Lived experience, in their own words", "text": "People who followed his program have described feeling better. At his 1988 trial, witnesses told the court that his dietary program had improved their health, according to the New York Amsterdam News. Their experiences are real, and they matter. A story like this tells us what happened to a person. To learn whether a program works for many people, scientists compare large groups.", "source": "New York Amsterdam News, 1 October 1988"},
        {"id": "charge", "label": "The charge", "kind": "claim", "title": "What was claimed", "text": "In 1987 the New York Attorney General, Robert Abrams, charged him after advertisements said his program could cure diseases including AIDS.", "source": "Reporting on the 1987 and 1988 cases"},
        {"id": "verdict", "label": "The verdict", "kind": "record", "title": "What the jury decided", "text": "In 1988 a Brooklyn jury found him not guilty on two counts of practicing medicine without a license. That verdict answered a narrow question about licensing. It did not decide whether his treatments cured disease. Later, a civil case ended with an agreement, called a consent judgment, that barred him from making therapeutic claims.", "source": "New York Amsterdam News, 1 October 1988; PolitiFact, 2023"},
        {"id": "hiv", "label": "What research shows", "kind": "science", "title": "HIV today", "text": "There is no cure for HIV. Medicines called antiretroviral therapy keep the virus under control, and people who take them can live long, healthy lives. Ending treatment without a doctor's advice can be dangerous. ", "source": "CDC, Living with HIV"},
        {"id": "ph", "label": "The alkaline idea", "kind": "science", "title": "Does food change your blood?", "text": "Your blood stays at a tightly controlled level of acidity, about 7.35 to 7.45 on the pH scale, because your lungs and kidneys manage it. Food can change the pH of your urine, but not your blood. Where the alkaline diet seems to help, the reason is probably that it is full of whole plant foods.", "source": "Cleveland Clinic; MD Anderson Cancer Center"}],
     "done": "That is the whole record. Notice that you can respect a person's story, and also be clear about what the evidence does and does not show."})
add({"type": "phase", "phase": "explore", "title": "Which ideas can be checked?", "minutes": "10 min"})
add({"type": "sebiideas", "promptId": "agri-m6-sebi-ideas", "title": "Ideas that feel empowering", "intro": "Dr. Sebi's teachings include several ideas. Some feel empowering, and some can be tested. Let's look at both.",
     "ask": "Pick every idea that feels empowering to you:",
     "ideas": [
        {"id": "alk", "name": "Alkaline foods", "says": "Eat foods that make the body less acidic.", "level": "limited", "label": "Not shown as described",
         "check": "Food does not change blood pH, because the body controls it. But many foods on alkaline lists are fruits, vegetables and whole plants, and eating more of those is linked to better health."},
        {"id": "plant", "name": "Plant-based living", "says": "Build meals around plants.", "level": "supported", "label": "Supported",
         "check": "Strong research links eating more vegetables, fruits, beans and whole grains to better health. A plate with plenty of plants is a well-supported idea."},
        {"id": "cleanse", "name": "Herbal cleansing", "says": "Herbs can clear the body of toxins.", "level": "limited", "label": "Not shown",
         "check": "Your liver and kidneys already clear waste around the clock. Good studies do not show that herbal cleanses do more, and some herbs can harm the liver or interact with medicine."},
        {"id": "ancestral", "name": "Ancestral alignment", "says": "Eat the foods of your ancestors and honor where you come from.", "level": "cultural", "label": "Cultural meaning",
         "check": "Cooking the foods of your family and culture has real value for identity and community, and many traditional foods are nourishing. Research has not shown that a person's ancestry means they can only eat one kind of diet."}],
     "after": "Notice what happened. The ideas that feel empowering are not all the same kind. Some are supported by research, and some are about meaning and belonging. A careful scholar keeps those apart."})
add({"type": "phase", "phase": "explore", "title": "Evidence check", "minutes": "10 min"})
add({"type": "paragraph", "text": "Not every claim about food and herbs is the same. Some have strong evidence. Some are still being studied. Some are true to a culture's heart, but are not health claims at all. And some are not supported.\n\nUse the four labels below to sort six claims."})
add({"type": "evidencecheck", "promptId": "agri-m6-evidence-check", "title": "Sort the claims", "intro": "Pick a claim, then choose the label that fits the evidence.",
     "kinds": [
        {"id": "supported", "label": "Supported", "hint": "Many good studies agree."},
        {"id": "emerging", "label": "Emerging", "hint": "Early or mixed evidence. More research is needed."},
        {"id": "cultural", "label": "Cultural", "hint": "Matters for tradition and meaning. Not a health claim."},
        {"id": "unverified", "label": "Not shown", "hint": "No good evidence, or the evidence points the other way."}],
     "claims": [
        {"id": "c1", "text": "Eating more vegetables, beans and whole grains is good for health.", "answer": "supported", "why": "Many large studies agree, so this is one of the best-supported ideas in nutrition."},
        {"id": "c2", "text": "Hibiscus tea may lower blood pressure a little.", "answer": "emerging", "why": "Several trials found small drops, but the studies differ and one major review is unsure."},
        {"id": "c3", "text": "Eating black-eyed peas on New Year's Day brings good luck.", "answer": "cultural", "why": "This is a tradition about hope and community. It is not a health claim, and that is fine."},
        {"id": "c4", "text": "Herbs can cure every disease.", "answer": "unverified", "why": "No herb or group of herbs has been shown to cure all disease. Some serious illnesses need medicines proven in trials."},
        {"id": "c5", "text": "What you eat affects your health over time.", "answer": "supported", "why": "Diet is linked to heart health, energy, growth and many other things, and research on this is strong."},
        {"id": "c6", "text": "Eating alkaline foods changes the pH of your blood.", "answer": "unverified", "why": "Blood pH is held steady by the lungs and kidneys, so food does not change it."}],
     "done": "Using evidence does not mean ignoring tradition. It means giving each kind of claim the right kind of respect."})
add({"type": "phase", "phase": "explore", "title": "Build a nourishing plate", "minutes": "10 min"})
add({"type": "paragraph", "text": "Diet quality is about what is on the plate over time, not any one food. Here you can build a plate from foods of the diaspora and see what it offers.\n\nThe ratings are simple comparisons, not exact nutrition labels. Real amounts depend on how a food is grown and cooked."})
add({"type": "mealbuilder", "promptId": "agri-m6-meal-builder", "title": "Plate builder", "intro": "Tap foods to add them to your plate.",
     "goal": "Try adding greens, a grain or root, and a bean or fish.",
     "caveat": "Cassava must be processed and cooked before eating. Never eat it raw.",
     "done": "A plate like this uses plants, a steady energy food and a protein. Many traditional diaspora meals are built this way.",
     "foods": [
        {"id": "okra", "name": "Okra", "group": 0, "fiber": 2, "vitamins": ["vitamin C", "vitamin K", "folate"], "note": "A thickener for soups, with fiber."},
        {"id": "collards", "name": "Collard greens", "group": 0, "fiber": 2, "vitamins": ["vitamin A", "vitamin C", "vitamin K"], "note": "A slow-cooked leafy green."},
        {"id": "callaloo", "name": "Callaloo greens", "group": 0, "fiber": 2, "vitamins": ["vitamin A", "vitamin C", "iron"], "note": "Leafy greens used in Caribbean stews."},
        {"id": "sweetpotato", "name": "Sweet potato", "group": 1, "fiber": 2, "vitamins": ["vitamin A", "vitamin C"], "note": "A sweet root with fiber."},
        {"id": "plantain", "name": "Plantain", "group": 1, "fiber": 2, "vitamins": ["vitamin A", "vitamin C", "potassium"], "note": "A starchy fruit cooked like a vegetable."},
        {"id": "millet", "name": "Millet", "group": 1, "fiber": 2, "vitamins": ["magnesium", "B vitamins"], "note": "An old African grain."},
        {"id": "sorghum", "name": "Sorghum", "group": 1, "fiber": 2, "vitamins": ["B vitamins"], "note": "Another old African grain."},
        {"id": "fonio", "name": "Fonio", "group": 1, "fiber": 1, "vitamins": [], "note": "A small, quick-cooking West African grain."},
        {"id": "brownrice", "name": "Brown rice", "group": 1, "fiber": 1, "vitamins": ["magnesium", "B vitamins"], "note": "A whole grain with the bran kept."},
        {"id": "cassava", "name": "Cassava, processed", "group": 1, "fiber": 1, "vitamins": ["vitamin C"], "note": "A starchy root, safe only when prepared."},
        {"id": "bep", "name": "Black-eyed peas", "group": 2, "fiber": 3, "vitamins": ["folate", "iron"], "note": "A bean with plenty of fiber and protein."},
        {"id": "groundnuts", "name": "Groundnuts (peanuts)", "group": 2, "fiber": 2, "vitamins": ["vitamin E", "magnesium", "folate"], "note": "Protein and healthy fats. Some people are allergic."},
        {"id": "benne", "name": "Benne (sesame)", "group": 2, "fiber": 1, "vitamins": ["magnesium", "iron"], "note": "Tiny seeds with healthy fats."},
        {"id": "fish", "name": "Fish", "group": 3, "fiber": 0, "vitamins": ["vitamin D", "vitamin B12"], "note": "A protein used along every coast."},
        {"id": "ginger", "name": "Ginger", "group": 4, "fiber": 0, "vitamins": [], "note": "Adds flavor."},
        {"id": "pepper", "name": "Hot pepper", "group": 4, "fiber": 0, "vitamins": ["vitamin C"], "note": "Adds heat and flavor."},
        {"id": "moringa", "name": "Moringa leaf", "group": 4, "fiber": 1, "vitamins": ["vitamin A", "vitamin C", "iron"], "note": "A green used in cooking."}]})
add({"type": "phase", "phase": "explore", "title": "Wellness is bigger than food", "minutes": "8 min"})
add({"type": "paragraph", "text": "Many Afro-Indigenous traditions treat wellness as something wider than a diet. It includes **food, movement, rest, herbs and community care**. A person can eat well and still be worn out, alone, or unsafe, and a person can face hard times with good support around them.\n\nEach part of the wheel below supports the others. Tap a part, then choose what is already part of your own life."})
add({"type": "wellnesswheel", "promptId": "agri-m6-wellness", "title": "The wellness wheel", "intro": "Tap a part of the wheel.",
     "spokes": [
        {"id": "food", "name": "Food", "text": "Nourishing meals, shared tables and food you know the story of.", "examples": ["Meals with family", "Cooking from scratch", "Growing something", "Eating plenty of plants"]},
        {"id": "move", "name": "Movement", "text": "Moving the body in ways that feel good.", "examples": ["Dance", "Walking", "Sports", "Gardening"]},
        {"id": "rest", "name": "Rest", "text": "Sleep and quiet time are when the body and mind repair.", "examples": ["Regular sleep", "Quiet time", "Prayer or reflection", "Time in nature"]},
        {"id": "herbs", "name": "Herbs", "text": "Herbal knowledge used safely, with respect for what is known and what is not.", "examples": ["Herbs in cooking", "Tea with family", "Asking a doctor first"]},
        {"id": "care", "name": "Community", "text": "People who look after each other. Community care is also wellness.", "examples": ["Family and friends", "Sharing food", "Elders and mentors", "Helping a neighbor"]}],
     "after": "Which parts are strong for you? Which would you like to grow? Wellness is something people build together."})
add({"type": "reflection", "promptId": "agri-m6-wellness-think", "variant": "optional", "prompt": "What does wellness mean to you?", "placeholder": "Wellness means..."})
add({"type": "phase", "phase": "ledger", "title": "Your Systems Ledger", "minutes": "8 min"})
add({"type": "systemsledger", "promptId": "agri-m6-ledger", "moduleOrder": 6, "title": "Your Systems Ledger",
     "intro": "Update your system. What people grow and eat shapes health, and who holds power shapes what people can grow and eat.",
     "plotNote": "Your plot updates as you choose.",
     "levels": [{"key": "nutrients", "label": "Plant nutrient density", "options": ["low", "medium", "high"]},
                {"key": "diet", "label": "Human diet quality", "options": ["poor", "balanced", "nourishing"]},
                {"key": "power", "label": "Power and access", "options": ["limited", "moderate", "strong"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because people eat ____, it affects ____, which leads to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "Healthy communities → better food choices → healthier communities. Write a loop of your own: ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best way to improve wellness is ____ because ____."}]})
add({"type": "phase", "phase": "empower", "title": "Careers and community"})
add({"type": "career", "role": "Civil rights leader and food justice farmer", "text": "**Fannie Lou Hamer** (1917 to 1977) was born in Montgomery County, Mississippi, the youngest of 20 children of sharecroppers. She started picking cotton at age 6. In 1963 she was jailed and badly beaten in Winona, Mississippi, after trying to claim her rights. In 1964 she helped found the Mississippi Freedom Democratic Party and spoke at the Democratic National Convention.\n\nHamer also saw that freedom needed food and land. In 1967 she started the Freedom Farm Cooperative in the Mississippi Delta, with a pig bank, vegetable gardens, and land that families could farm. It helped feed hundreds of families. Today, food justice farmers, community gardeners, nutrition scientists, chefs and public health workers all carry that idea forward: **good food is a right, and growing it is a way to build power**."})
add({"type": "reflection", "promptId": "agri-m6-career-think", "variant": "optional", "prompt": "What did Fannie Lou Hamer understand about food and freedom?", "placeholder": "Hamer understood that..."})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Knowledge check", "promptId": "agri-m6-quick-check", "questions": [
    {"q": "Why is food political?", "options": ["Whoever controls food holds power over people's lives", "Food is the same everywhere", "Only governments eat food"], "answer": 0, "explain": "Everyone needs food, so control over land and food has shaped who is free and who is not."},
    {"q": "What is herbal knowledge?", "options": ["What a community has learned over time about using plants", "Only what a laboratory has tested", "A kind of medicine that is always safe"], "answer": 0, "explain": "It is real knowledge that people built over many generations. Some of it has been tested and some has not."},
    {"q": "What did the 1988 jury verdict decide?", "options": ["Whether he practiced medicine without a license, not whether his treatments cured disease", "That his treatments cured disease", "That he was a licensed doctor"], "answer": 0, "explain": "The charge was about licensing, so the verdict could not answer the question of whether his treatments worked."},
    {"q": "Why can't eating alkaline foods change your blood pH?", "options": ["Your lungs and kidneys keep blood pH tightly controlled", "Alkaline foods do not exist", "Blood has no pH"], "answer": 0, "explain": "Blood stays at about 7.35 to 7.45. Food can change urine pH, but not blood."},
    {"q": "Why is evidence important?", "options": ["It helps us tell what is true, even when something feels right", "It replaces everything a community knows", "It is only for scientists"], "answer": 0, "explain": "Lived experience matters, and evidence from many people lets us check whether something works for others too."}]})
add({"type": "reflection", "variant": "exit_ticket", "promptId": "agri-m6-exit", "prompt": "How can food and plant knowledge support liberation without spreading misinformation?", "placeholder": "Food and plant knowledge can support liberation by..."})
add({"type": "sources", "items": [
    {"label": "NPR, Following the flavors from Africa to America", "url": "https://www.npr.org/2011/02/13/133733965/following-the-flavors-from-africa-to-america"},
    {"label": "New York Botanical Garden, Sea Island red peas", "url": "https://nybg.org/?p=90447"},
    {"label": "Judith Carney, Black Rice (Harvard University Press)", "url": "https://www.degruyterbrill.com/document/doi/10.4159/9780674262539/html"},
    {"label": "NC State Extension, Black-eyed peas and okra", "url": "https://richmond.ces.ncsu.edu/2022/02/black-eyed-peas-and-okra-foods-of-the-african-diaspora"},
    {"label": "National Geographic, What is Gullah Geechee food", "url": "https://www.nationalgeographic.com/travel/article/what-is-gullah-geechee-food-and-how-do-you-make-it"},
    {"label": "Smithsonian Magazine, Gullah Geechee women", "url": "https://www.smithsonianmag.com/travel/from-basket-weaving-to-oyster-reef-conservation-gullah-geechee-women-are-preserving-a-living-heritage-180988762/"},
    {"label": "Wilson Center, Acarajé in Afro-Brazilian culture", "url": "https://africaupclose.wilsoncenter.org/acaraje-is-a-central-element-of-afro-brazilian-culture/"},
    {"label": "Southern Cultures, Feijoada and Hoppin' John", "url": "https://southerncultures.org/article/feijoada-and-hoppin-john"},
    {"label": "History.com, The Greensboro sit-in", "url": "https://www.history.com/news/greensboro-four-sit-in-civil-rights"},
    {"label": "BlackPast, Free Breakfast for Children Program", "url": "https://new.blackpast.org/?p=34490"},
    {"label": "National Women's History Museum, Fannie Lou Hamer", "url": "https://www.womenshistory.org/education-resources/biographies/fannie-lou-hamer"},
    {"label": "Stanford King Institute, Hamer", "url": "https://kinginstitute.stanford.edu/hamer-fannie-lou"},
    {"label": "USDA ERS, Black farm operators", "url": "https://ers.usda.gov/data-products/charts-of-note/109325"},
    {"label": "NCCIH, Ginger", "url": "https://www.nccih.nih.gov/health/ginger"},
    {"label": "NCCIH, Garlic", "url": "https://nccih.nih.gov/health/garlic"},
    {"label": "Cochrane, Hibiscus and blood pressure", "url": "https://www.cochrane.org/evidence/CD007894"},
    {"label": "Memorial Sloan Kettering, Neem", "url": "https://www.mskcc.org/cancer-care/integrative-medicine/herbs/neem"},
    {"label": "PolitiFact, Dr. Sebi", "url": "https://www.politifact.com/factchecks/2023/may/25/facebook-posts/dr-sebi-promoter-of-controversial-diets-died-from"},
    {"label": "CDC, Treatment for HIV", "url": "https://www.cdc.gov/hiv/basics/livingwithhiv/treatment.html"},
    {"label": "CDC, Tuskegee timeline", "url": "https://www.cdc.gov/tuskegee/timeline.htm"},
    {"label": "Cleveland Clinic, The alkaline diet", "url": "https://health.clevelandclinic.org/alkaline-diet/"}]})
add({"type": "nextmodule", "text": "Food systems do not exist alone. Land, crops and science shape what communities can eat.", "button": "Enter Module 7"})

write(6, "Foodways, Wellness & Plant Knowledge", "/media/agriculture/m6/diaspora-kitchen.svg", B, "DRAFT 2026-12-13 (awaiting Hero approval)")
