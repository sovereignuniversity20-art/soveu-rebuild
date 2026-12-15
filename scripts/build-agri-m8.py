"""Builds the Roots and Resilience Module 8 draft, Weather Literacy: Reading the Sky,
from Hero's outline. Writes src/content/drafts/roots-and-resilience-m8.json.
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

add({"type": "meta", "identity": "In this module you think like a **sky reader**: someone who watches clouds, winds, animals, plants and stars to decide when to plant, protect and wait.",
     "minutes": "About 75 minutes. The Deep Dive adds about 15 minutes.",
     "realWorld": "How did farmers read the sky before weather apps, and how can that knowledge still protect a community today?", "softSkills": ["Observation", "Patience", "Making decisions with incomplete information"], "career": "Farmer, forecaster and community planner"})
add({"type": "image", "src": "/media/agriculture/m8/sky-over-the-farm.svg", "alt": "An original drawing of a farm under a changing sky: a sun on the left, white clouds in the middle and a dark rain cloud on the right, over green fields and a small house.",
     "caption": "The same farm under three skies. Reading the sky means noticing which one is coming.", "credit": {"text": "Original illustration made for SoveU"}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **sort** weather from climate, **name** the clouds that bring different kinds of rain, **read** signs in winds, animals, stars, plants and your own senses, **make** planting decisions from them, and **plan** for extreme weather."})
add({"type": "phase", "phase": "engage", "title": "The first weather forecasters", "minutes": "8 min"})
add({"type": "paragraph", "text": "Long before weather apps and satellites, farmers needed to know when the rains would come. A wrong guess could mean seed washed away, or seed that never sprouted. So people watched the sky, the animals, the plants and the stars, and they passed what they learned from parent to child.\n\nThis kind of knowledge is sometimes called **traditional forecasting**. It is built from careful watching over many years. Some of it has been tested by scientists and holds up well. Some of it only works in certain places. In this module you will learn the signs, and you will also practice the habit that makes them useful: checking a sign against what actually happens."})
add({"type": "vocab", "terms": [
    {"term": "Weather", "meaning": "What the air is doing in one place over a short time: today's temperature, this week's rain, tonight's wind."},
    {"term": "Climate", "meaning": "The pattern of weather in a place over many years, such as its usual rainy and dry seasons."},
    {"term": "Cumulonimbus", "meaning": "A very tall thunderstorm cloud that can bring heavy rain, lightning and hail."},
    {"term": "Nimbostratus", "meaning": "A thick, dark gray cloud layer that brings steady rain or snow."},
    {"term": "Monsoon", "meaning": "A wind that changes direction with the seasons and brings a wet season or a dry season."},
    {"term": "Frost", "meaning": "A thin coat of ice that forms on plants and the ground when the surface gets cold enough, which can damage young plants."},
    {"term": "El Niño", "meaning": "A warming of the Pacific Ocean every few years that changes the weather in many parts of the world, including the Andes."},
    {"term": "Petrichor", "meaning": "The earthy smell in the air when rain falls on dry ground."}]})
add({"type": "paragraph", "text": "Here is a farm over one day. Slide through it and watch the sky change. Look at how the layers move: the high thin clouds drift slowly, the low heavy clouds move faster, and the plants down in the field respond to what comes."})
add({"type": "skyscene", "title": "One day over the farm", "intro": "Slide the day forward and back.",
     "states": [
        {"id": "clear", "label": "Clear morning", "top": "#6fb2e0", "bottom": "#cfe6f2", "sun": 1, "cloud": 0.1, "tower": 0, "rain": 0, "plant": 0.35, "soil": "#7a5a3a", "see": "A clear, bright sky. The soil is dry on top and the young plants are small.", "do": "Water early, before the heat, and check the sky again at midday."},
        {"id": "fair", "label": "Cumulus building", "top": "#7db7e0", "bottom": "#d8e8f0", "sun": 1, "cloud": 0.8, "tower": 0.1, "rain": 0, "plant": 0.4, "soil": "#7a5a3a", "see": "Puffy white clouds begin to rise as the ground heats up. The air feels warm and a little sticky.", "do": "Keep working, but watch which clouds keep growing upward."},
        {"id": "tower", "label": "Tower rising", "top": "#6a8cb0", "bottom": "#b5c3d0", "sun": 0.5, "cloud": 0.8, "tower": 0.85, "rain": 0, "plant": 0.45, "soil": "#7a5a3a", "see": "One cloud has shot up into a dark tower. The wind turns cool and gusty, and swallows skim low over the field.", "do": "This is the moment to act: cover seed and tools, and check the drains."},
        {"id": "storm", "label": "Storm and rain", "top": "#4a566b", "bottom": "#7d8aa0", "sun": 0, "cloud": 0.7, "tower": 1, "rain": 1, "plant": 0.5, "soil": "#4e3a28", "see": "Heavy rain falls hard from the tower. The soil darkens and water runs along the rows.", "do": "Stay safe and let the rain do its work. Afterward, check for washed-out rows."},
        {"id": "after", "label": "Clearing after rain", "top": "#7fb6dc", "bottom": "#e4ecef", "sun": 0.9, "cloud": 0.4, "tower": 0.15, "rain": 0, "plant": 1, "soil": "#4e3a28", "see": "The sky clears. The soil is dark and moist, and the plants look taller and greener. Winged termites may swarm.", "do": "Now the soil is wet enough to sow. This is the signal many farmers wait for."}],
     "done": "Notice that the farmer's choices change at each stage: work, watch, protect, wait, sow. Reading the sky is about timing."})
add({"type": "phase", "phase": "explore", "title": "Weather or climate?", "minutes": "6 min"})
add({"type": "paragraph", "text": "These two words are easy to mix up. A simple way to remember: **weather is your mood today, climate is your personality**. Sort each statement below."})
add({"type": "weathersort", "promptId": "agri-m8-weather-climate", "title": "Sort it", "intro": "Is each statement about weather or about climate?",
     "items": [
        {"id": "temp", "text": "Today's high temperature is 31 degrees Celsius.", "answer": "weather", "why": "It describes one day in one place."},
        {"id": "week", "text": "It rained on three days this week.", "answer": "weather", "why": "A week is a short stretch of time."},
        {"id": "drought", "text": "This region has had a drought every few years for decades.", "answer": "climate", "why": "A pattern over many years is climate."},
        {"id": "season", "text": "The rains here usually start in June and end in September.", "answer": "climate", "why": "A usual seasonal pattern is climate, even if one year runs early or late."}],
     "done": "Farmers need both. Weather tells you what to do this week. Climate tells you what crops and calendar to plan around."})
add({"type": "phase", "phase": "explore", "title": "Reading the clouds", "minutes": "10 min"})
add({"type": "paragraph", "text": "Clouds are the sky's most visible signal. Meteorologists name them by height and shape. Two matter most for rain, and they bring very different kinds of rain."})
add({"type": "image", "src": "/media/agriculture/m8/cumulonimbus-tower.jpg", "alt": "A tall white cloud with a cauliflower-like top rising behind a low house with a tiled roof, in a blue sky.", "caption": "A cumulonimbus cloud without an anvil, still building upward. Photograph by Ralph F. Kresge.",
     "credit": {"text": "Ralph F. Kresge, NOAA Photo Library", "sourceUrl": NOAA + "wea02027jpg", "sourceLabel": "NOAA Digital Collections, wea02027", "licenseLabel": "NOAA photo library, U.S. government collection"}})
add({"type": "image", "src": "/media/agriculture/m8/ocean-rain-shower-clouds.jpg", "alt": "Dark gray cloud over a dark sea, with a pale curtain of rain falling from the cloud to the horizon on the right.", "caption": "Cumulonimbus clouds with an anvil top over the open sea. The pale streak on the right is rain falling from the cloud.",
     "credit": {"text": "NOAA Photo Library", "sourceUrl": NOAA + "wea00100jpg", "sourceLabel": "NOAA Digital Collections, wea00100", "licenseLabel": "NOAA photo library, U.S. government collection"}})
add({"type": "skychoice", "promptId": "agri-m8-clouds", "title": "Cloud gallery", "intro": "Open each cloud, then make a call.",
     "cards": [
        {"id": "cb", "title": "Cumulonimbus: the storm tower", "text": "A tall cloud that can grow far up into the sky, sometimes with a flat anvil-shaped top. NOAA describes it as a thunderstorm cloud. It can bring heavy rain, lightning and hail, and it can arrive quickly. In West Africa, farmers know these towers building on hot afternoons in the rainy season."},
        {"id": "ns", "title": "Nimbostratus: the steady rain cloud", "text": "A thick, dark gray layer that covers the whole sky and blots out the sun. It usually forms as thinner layers above it thicken and lower. It brings long, steady rain rather than a sudden burst. This kind of rain soaks into the soil gently."},
        {"id": "st", "title": "Stratus: the gray blanket", "text": "A flat, low, gray layer. NOAA notes that stratus usually does not bring much rain, though it may give drizzle. It tells you the air is stable, so conditions may stay the same for a few hours. In the Ethiopian highlands, the main rains (Kiremt) run roughly June to September, and a lighter season (Belg) comes in spring, so a gray sky means different things in different months."}],
     "question": "A tall, dark tower of cloud is building over your field on a hot afternoon. What does it most likely mean?",
     "options": [
        {"id": "cb", "label": "A sudden heavy storm is likely", "best": True, "result": "Yes. Cumulonimbus clouds are thunderstorm clouds. Check your drains, protect young seedlings and bring tools and harvested grain under cover."},
        {"id": "ns", "label": "Gentle all day rain is coming", "best": False, "result": "Not quite. Steady all day rain comes from thick, wide nimbostratus layers. A tall building tower is more likely to be a short, strong storm."},
        {"id": "st", "label": "Nothing will happen", "best": False, "result": "Not likely. A growing tower is one of the clearest signs of a storm to come."}],
     "done": "Notice the difference between the clouds: one gives heavy rain quickly, the other gives steady rain over hours. A farmer plans differently for each."})
add({"type": "callout", "variant": "ritual", "title": "Check it against the real chart", "text": "NOAA, the National Weather Service and NASA publish a Sky Watcher chart that shows 27 cloud types in photographs. If you can find a copy, look at the stratus and cumulonimbus pictures next to the ones in this lesson. Scientists use the same chart to record what they see."})
add({"type": "phase", "phase": "explore", "title": "Reading the winds", "minutes": "10 min"})
add({"type": "paragraph", "text": "Winds carry weather. Along the East African coast, two seasonal winds have shaped farming, fishing and trade for centuries. For about a thousand years, sailors on wooden dhows used them to cross the Indian Ocean between Zanzibar, Arabia and India."})
add({"type": "image", "src": "/media/agriculture/m8/dhow-zanzibar-sunset.jpg", "alt": "The dark shape of a wooden dhow with one large triangular sail on a calm sea at sunset, under an orange and purple sky.", "caption": "A dhow at sunset off Zanzibar. These boats sailed with the seasonal monsoon winds.",
     "credit": {"text": "Free to use images, SafariTravelPlus", "sourceUrl": "https://www.safaritravelplus.com/images/cities/dhow-zanzibar/", "sourceLabel": "SafariTravelPlus", "licenseLabel": "Listed as free to use (CC0 per the site, to be confirmed)"}})
add({"type": "skychoice", "promptId": "agri-m8-winds", "title": "Wind compass", "intro": "Open each wind, then decide what a farmer does.",
     "cards": [
        {"id": "kaskazi", "title": "Kaskazi: the north-east wind", "text": "Swahili for the northern wind. It blows roughly from December to March. It is gentler, and the air is hot and humid, with showers at times. Dhows rode it south to Zanzibar."},
        {"id": "kusi", "title": "Kusi: the southern wind", "text": "Swahili for the southern wind. It blows roughly from April or June to October, from the south-east to the south-west. It is stronger and cooler, and brings the long dry season to the Zanzibar coast. Dhows rode it home toward Arabia and India. The long rains, called Masika, come in the changeover between the two, around March to May. Sources give slightly different months and directions, because the winds shift from place to place and year to year."},
        {"id": "frost", "title": "A still, clear night in the high Andes", "text": "Not a named wind, but a sign about air. The National Weather Service explains that frost is most likely on clear nights with calm or light winds, because the ground loses its heat to the open sky and a cold layer forms at the surface. Clouds and breezes help keep it away."}],
     "question": "It is a clear, still evening high in the Andes, and your young potato plants are up. What do you do?",
     "options": [
        {"id": "plant", "label": "Plant more seed", "best": False, "result": "Risky. Young shoots are the part frost harms most, and new seed would be exposed too."},
        {"id": "protect", "label": "Protect the plants", "best": True, "result": "Yes. A clear, calm, cold night is the setting for frost. Covering plants with cloth or straw holds some heat in."},
        {"id": "wait", "label": "Wait and see", "best": False, "result": "Waiting costs nothing if the night turns cloudy or breezy, but if it stays clear and still you may lose plants. A sign like this is a reason to act early."}],
     "done": "Winds and the state of the sky work together: calm and clear, calm and cloudy, windy and cloudy each mean something different."})
add({"type": "paragraph", "text": "The coast is also a workplace. In Paje, on the southeast coast of Zanzibar, seaweed farmers wade out into shallow water at low tide to plant and tend lines of seaweed. The tide sets their working day, and the sky is part of the job too."})
add({"type": "image", "src": "/media/agriculture/m8/seaweed-farmers-two-women-paje.jpg", "alt": 'Two women stand waist deep in shallow, pale green water, tying and tending seaweed on lines strung between wooden stakes, with a tall white cloud building in the blue sky behind them.', "caption": 'Two seaweed farmers tend their lines in shallow water off Paje, on the southeast coast of Zanzibar. A tall cloud is building behind them. What would you watch for before staying out another hour?',
     "credit": {"text": "Rachel Clara Reed, Wiki Loves Africa 2017", "sourceUrl": "https://commons.wikimedia.org/wiki/File:WomenWorking_SeaweedZanzibar_2.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": False}})
add({"type": "image", "src": "/media/agriculture/m8/paje-low-tide-clouds.jpg", "alt": 'A seaweed farmer bends over rows of wooden stakes in a pale, shallow lagoon at low tide, with palm trees, thatched roofs and a heavy gray cloud bank behind the shore.', "caption": 'Low tide at Paje, with a dark cloud bank over the shore. Farmers here plan their work around both the tide and the sky.',
     "credit": {"text": "Rachel Clara Reed, Wiki Loves Africa 2017", "sourceUrl": "https://commons.wikimedia.org/wiki/File:WomenWorking_Seaweed_Zanzibar_1.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": False}})
add({"type": "phase", "phase": "explore", "title": "Animals and insects as signs", "minutes": "8 min"})
add({"type": "paragraph", "text": "Farmers and herders across East Africa, India and many other places watch animals, birds, insects and trees as part of how they forecast. Studies in East Africa describe indicators drawn from the sky, from living things and from the stars. Animals do notice things we miss. Changes in humidity and air pressure before a storm can change how insects and frogs behave.\n\nBut one sign by itself is weak. Match each sign below to what it may mean, and to what a careful farmer might do."})
add({"type": "signmatch", "promptId": "agri-m8-animal-signs", "title": "Match the signs", "intro": "For each sign, pick what it may mean and what to do.",
     "midLabel": "What it may mean:", "rightLabel": "What a farmer might do:",
     "means": [{"id": "soon", "label": "Rain is likely soon"}, {"id": "already", "label": "Rain has already soaked the ground"}, {"id": "unclear", "label": "Not enough to tell"}],
     "actions": [{"id": "cover", "label": "Cover seed and tools"}, {"id": "beds", "label": "Prepare beds and drains"}, {"id": "sow", "label": "Sow while the soil is moist"}, {"id": "watch", "label": "Keep watching for more signs"}],
     "signs": [
        {"id": "swallow", "sign": "Swallows are flying very low over the field.", "means": "soon", "action": "cover", "why": "When the air gets more humid, small flying insects tend to stay low, and the birds that hunt them follow. It is a traditional sign that rain may be near."},
        {"id": "frogs", "sign": "Frogs begin calling loudly in the evening after a humid day.", "means": "soon", "action": "beds", "why": "Many frogs call and breed when the air is humid and rain is near. It is a traditional sign that the rains are close, a good time to prepare beds and clear drains."},
        {"id": "termites", "sign": "Winged termites swarm out of the ground the evening after a good rain.", "means": "already", "action": "sow", "why": "Winged termites commonly leave their nests after rain has soaked the ground, which makes this a sign that the soil is wet enough. It tells you about rain that has fallen, not rain to come."},
        {"id": "onefrog", "sign": "One lone frog calls on a clear, dry afternoon.", "means": "unclear", "action": "watch", "why": "A single sign on its own does not tell you much. Farmers trust a pattern: several signs agreeing, and the sky and wind agreeing too."}],
     "caution": "These are traditional and observed signs, not guarantees. They work best in the places where people learned them, and they work best together.",
     "done": "Notice that two of the signs point to rain coming, one points to rain that has already come, and one says wait. Telling these apart is the skill."})
add({"type": "phase", "phase": "explore", "title": "Stars as a calendar", "minutes": "10 min"})
add({"type": "paragraph", "text": "Some cultures use the stars instead of months to time the farming year. In the Andes of Peru and Bolivia, farmers have watched a small cluster of stars called the **Pleiades** for more than 400 years. In June, just before dawn around the time of the San Juan festival, they look at how bright and clear the cluster appears."})
add({"type": "image", "src": "/media/agriculture/m8/pleiades-hubble.jpg", "alt": "A cluster of bright blue-white stars glowing against a deep blue sky, each wrapped in a soft blue haze of dust.", "caption": "The Pleiades star cluster. Andean farmers watch how clearly these stars appear in June.",
     "credit": {"text": "NASA, ESA, AURA/Caltech", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Pleiades_large.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "Public domain in the United States (NASA)"}})
add({"type": "image", "src": "/media/agriculture/m8/huamburque-andean-plots.jpg", "alt": "A steep green mountainside in the Peruvian Andes with small farming plots visible on the slopes, under a blue sky with white clouds.", "caption": "Small farming plots on a steep slope at Huamburque, southern Peru.",
     "credit": {"text": "Catherine Bravo, via EurekAlert", "sourceUrl": "https://www.eurekalert.org/multimedia/757293", "sourceLabel": "EurekAlert", "licenseLabel": "Usage restrictions: none. License listed as \"Licensed content\""}})
add({"type": "image", "src": "/media/agriculture/m8/andamarca-terrace-farmers.jpg", "alt": "A man in a straw hat guides a pair of black and white oxen pulling a plow across bare soil beside tall stone terrace walls, while a woman in a pink sweater and hat walks behind carrying a white sack.", "caption": "Farmers sow a terrace field in Andamarca, in the Sondondo Valley of Peru, working the soil with a team of oxen. In the Andes, choosing when to plant is the big decision, and the Pleiades are one of the signs farmers use.",
     "credit": {"text": "Goldengreenbird at English Wikipedia", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Peruvianterracefarmers.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/", "adapted": False}})
add({"type": "hazeslider", "title": "Fade the stars", "intro": "Slide in thin, high cloud and watch the Pleiades dim.", "src": "/media/agriculture/m8/pleiades-hubble.jpg",
     "alt": "The Pleiades star cluster, a group of bright blue-white stars in a blue haze, that dims and blurs as thin cloud is added.",
     "levels": [
        {"label": "Clear sky", "haze": 0, "read": "The stars are bright and sharp. Andean farmers who see this in June expect early, plentiful rains and a good potato harvest."},
        {"label": "A little thin cloud", "haze": 1, "read": "The stars are a little softer. Farmers may keep watching for several mornings before deciding."},
        {"label": "Thin cloud", "haze": 2, "read": "The smaller stars are fading. Farmers begin to expect less rain later in the season."},
        {"label": "Hazy", "haze": 3, "read": "The stars are dim and blurred. This is the kind of June sky that scientists link to El Niño, and farmers respond by adjusting or postponing their planting."}],
     "done": "The haze is very thin, high cirrus cloud, too thin to notice during the day. The stars reveal it."})
add({"type": "skychoice", "promptId": "agri-m8-stars", "title": "Read the stars", "intro": "Open each card, then decide how to plan.",
     "cards": [
        {"id": "watch", "title": "What the farmers see", "text": "When the Pleiades look bright and clear in June, farmers expect early and plentiful rains and a good potato harvest. When the stars look dim and hazy, they expect less rain later in the season."},
        {"id": "why", "title": "What scientists found", "text": "In a 2000 study in Nature, researchers checked this practice against satellite data. They found that a dim, hazy Pleiades in June is caused by very thin, high cirrus clouds, and that these clouds are more common in El Niño years, which usually bring less rain to the Andes several months later. The farmers had been reading a real signal."},
        {"id": "do", "title": "What farmers do with it", "text": "Notice that the farmers do not just plant less. When they expect poor rains, they adjust their planting dates, and the researchers say they postpone potato planting to reduce the damage."}],
     "question": "It is mid June. The Pleiades look dim and hazy before dawn. What do you do?",
     "options": [
        {"id": "usual", "label": "Plant on the usual date", "best": False, "result": "This ignores the sign. If less rain is coming, planting on the usual date risks seedlings that dry out."},
        {"id": "adjust", "label": "Adjust the planting date and spread the risk", "best": True, "result": "Yes. This is what the farmers do: they shift planting dates, and spreading plantings across different plots or dates is a way to hedge your bet."},
        {"id": "double", "label": "Plant extra seed to make up for it", "best": False, "result": "That puts more seed at risk in a dry year. A sign of less rain is a reason to adjust, not to plant more."}],
     "done": "This is a forecast used to make a decision, and a decision that lowers risk. That is the heart of reading the sky."})
add({"type": "phase", "phase": "explore", "title": "Plants and trees as clocks", "minutes": "6 min"})
add({"type": "paragraph", "text": "Plants also keep time. Many trees in dry regions drop their leaves in the dry season and put out new ones again as the season turns. The **baobab** of the African savanna is one of them. Researchers report that in parts of the Sahel it leafs out several months before the short rains arrive, so new leaves can signal that the season is turning, but not that rain has arrived yet. Flowering and fruiting cycles of local trees are used in a similar way."})
add({"type": "image", "narrow": True, "src": "/media/agriculture/m8/baobab-grandidier-madagascar.webp", "alt": "A single baobab tree with a thick, smooth, reddish-brown trunk that stays wide from bottom to top, and a flat crown of green branches and leaves, standing in a wet green field under a blue sky with clouds.", "caption": "A baobab in Madagascar, with its trunk full of stored water. This is Grandidier's baobab. The baobab of the African savanna in this lesson is a related species.", "credit": {"text": "Bernard Gagnon, via Wikimedia Commons.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Adansonia_grandidieri04.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 3.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/3.0/"}})
add({"type": "skychoice", "promptId": "agri-m8-plants", "title": "Plant signals", "intro": "A tree is a clue. Decide what to do with it.",
     "cards": [
        {"id": "baobab", "title": "Baobab leaf-out", "text": "A baobab that has been bare through the dry season begins to push out new leaves. The rains have not come yet. Researchers have recorded that this can happen months before the rains."},
        {"id": "flower", "title": "Flowering cycles", "text": "Many wild plants and trees flower at a regular point in the year, set by temperature and moisture. Farmers who know their local plants use them as markers, and compare them year to year."}],
     "question": "The baobab by your field has just pushed out new leaves, but there is still no rain. What do you do?",
     "options": [
        {"id": "prep", "label": "Prepare the soil", "best": True, "result": "Yes. The sign says the season is turning, so this is the time to clear weeds, repair beds and add compost. You are ready, but you do not sow until real rain arrives."},
        {"id": "harvest", "label": "Harvest", "best": False, "result": "There is nothing growing in the dry season to harvest in this picture. The sign is about what comes next, not what is finished."},
        {"id": "wait", "label": "Wait", "best": False, "result": "Waiting to sow is right, but doing nothing wastes the time. A turning season is the moment to get the soil ready."}],
     "done": "Notice the difference between getting ready and starting. Good sky readers do the first early and the second only when they are sure."})
add({"type": "callout", "variant": "remember", "title": "What farmers in Burkina Faso told researchers", "text": "In 2015 and 2016, researchers in north central Burkina Faso held group interviews with more than 200 experienced farmers, all aged 45 or older, in ten localities. The farmers named signs in the sky, the trees, the birds, the insects and the stars. Heat and dark clouds in April and May point to an early start of the rains. Heavy leafing, flowering and fruiting of shea, tamarind and baobab trees before the rains point to a wet season. Heavy fruiting of the marula tree points the other way, to a dry season with long dry spells. The farmers use these signs to choose when to sow and which crop varieties to plant. They also say the signs are becoming less reliable as the climate warms and the trees grow rarer."})
add({"type": "phase", "phase": "explore", "title": "Your own senses", "minutes": "6 min"})
add({"type": "paragraph", "text": "Many farmers say they can feel rain coming. Smell, touch, sight and sound each pick up something different. Open the cards, then answer."})
add({"type": "skychoice", "promptId": "agri-m8-senses", "title": "Which sense notices rain first?", "intro": "Each sense notices something different.", "noRank": True,
     "cards": [
        {"id": "smell", "title": "Smell", "text": "Before a storm arrives, people often notice a sharp, clean smell. That is ozone, a gas that downdrafts can carry down to nose level. When the first raindrops hit dry ground, you smell petrichor, the earthy scent that comes from a compound called geosmin, made by soil bacteria, and from plant oils."},
        {"id": "touch", "title": "Touch", "text": "Humid air feels heavy and sticky. A cool gust of wind often arrives just before a storm. Soil that has taken up moisture feels softer."},
        {"id": "sight", "title": "Sight", "text": "Towering clouds, a darkening sky and a pale curtain of rain in the distance can show a storm well before it reaches you."},
        {"id": "sound", "title": "Sound", "text": "Thunder can be heard from far away, and frogs and insects change their calls as the air gets humid."}],
     "question": "Which sense do you think will tell you first that rain may be near?",
     "options": [
        {"id": "smell", "label": "Smell", "best": True, "result": "Smell can come early. The ozone smell can arrive ahead of the storm, and petrichor tells you rain is hitting dry ground."},
        {"id": "sight", "label": "Sight", "best": True, "result": "For a distant storm, sight often comes first. You can see the tower and the rain curtain long before you smell or hear anything."},
        {"id": "sound", "label": "Sound", "best": True, "result": "Sound carries far. Thunder may be your first warning, though it only tells you a storm exists, not which way it is moving."},
        {"id": "touch", "label": "Touch", "best": True, "result": "A change in humidity or a cool gust may be the first thing you feel as the storm gets close."}],
     "done": "There is no single right sense. The best forecasters use all of them at once."})
add({"type": "phase", "phase": "explore", "title": "Forecaster challenge", "minutes": "10 min"})
add({"type": "paragraph", "text": "Time to be the forecaster. In each round you arrive at a different place and time. Look for clues, check at least two, then make your call. Sometimes the best call is that you are not sure yet."})
add({"type": "skywatch", "promptId": "agri-m8-skywatch", "title": "Sky Watch Challenge", "intro": "Four places, four skies.", "minClues": 2,
     "levels": [{"min": 0, "title": "Apprentice sky watcher"}, {"min": 4, "title": "Sky reader"}, {"min": 8, "title": "Elder forecaster"}],
     "rounds": [
        {"id": "r1", "place": "Round 1: A savanna farm in West Africa", "setup": "It is a hot afternoon in the rainy season.", "question": "What do you expect in the next hour?",
         "options": [{"id": "storm", "label": "A heavy storm"}, {"id": "dry", "label": "Staying dry"}, {"id": "unsure", "label": "Not sure yet"}], "truth": "storm",
         "clues": [{"id": "c1", "label": "Look at the clouds", "text": "One cloud has grown into a tall, dark tower with a flat top.", "lean": "rain"}, {"id": "c2", "label": "Feel the air", "text": "The air is heavy and sticky, and a cool gust has just blown across the field.", "lean": "rain"}, {"id": "c3", "label": "Watch the birds", "text": "Swallows are skimming low over the crops.", "lean": "rain"}],
         "explain": "Three signs agreed: a cumulonimbus tower, humid air with a cool gust, and low-flying swallows. A storm is very likely, so cover the seed and check the drains."},
        {"id": "r2", "place": "Round 2: A high Andean valley", "setup": "It is early evening. Your potato plants are up.", "question": "What do you expect tonight?",
         "options": [{"id": "frost", "label": "Frost is likely"}, {"id": "nofrost", "label": "No frost"}, {"id": "unsure", "label": "Not sure yet"}], "truth": "frost",
         "clues": [{"id": "c1", "label": "Look up", "text": "The sky is clear and there is not a cloud anywhere.", "lean": "dry"}, {"id": "c2", "label": "Feel the wind", "text": "The air is perfectly still.", "lean": "dry"}, {"id": "c3", "label": "Look at the land", "text": "Your plots are on the valley floor, where cold air settles at night.", "lean": "dry"}],
         "explain": "Clear skies let the ground lose its heat, still air lets a cold layer form at the surface, and cold air settles in valleys. Together these make frost likely. Covering the plants is worth the effort."},
        {"id": "r3", "place": "Round 3: The Zanzibar coast", "setup": "It is early March. The island has been hot for weeks.", "question": "What does the season look like?",
         "options": [{"id": "rains", "label": "The long rains are close"}, {"id": "dryseason", "label": "A long dry season is starting"}, {"id": "unsure", "label": "Not sure yet"}], "truth": "rains",
         "clues": [{"id": "c1", "label": "Feel the days", "text": "The days are at their hottest and most humid of the year.", "lean": "rain"}, {"id": "c2", "label": "Watch the wind", "text": "The steady north-east Kaskazi is fading and the southern Kusi is starting to take over.", "lean": "rain"}, {"id": "c3", "label": "Ask the calendar", "text": "The long rains, called Masika, usually arrive around March to May.", "lean": "rain"}],
         "explain": "On this coast, the changeover between the two monsoon winds comes with heat, humidity and then the long rains. The wind, the weather and the calendar agree."},
        {"id": "r4", "place": "Round 4: A highland farm", "setup": "It is a clear, dry afternoon.", "question": "Will it rain tonight?",
         "options": [{"id": "rain", "label": "Yes, rain is coming"}, {"id": "dry", "label": "No, it stays dry"}, {"id": "unsure", "label": "Not sure yet"}], "truth": "unsure",
         "clues": [{"id": "c1", "label": "Listen", "text": "One frog is calling from the ditch.", "lean": "rain"}, {"id": "c2", "label": "Look up", "text": "A few thin, high clouds drift across the blue.", "lean": "mixed"}, {"id": "c3", "label": "Feel the air", "text": "The air is dry and the dew this morning was light.", "lean": "dry"}],
         "explain": "These clues disagree: one frog, thin high cloud and dry air do not add up to a forecast. A careful forecaster says not sure yet, keeps watching and decides when more signs line up."}],
     "done": "Real forecasters, old and new, look for signs that agree, and they say so when signs do not."})
add({"type": "phase", "phase": "lens", "title": "Plan the season", "minutes": "8 min"})
add({"type": "image", "src": "/media/agriculture/m8/teff-harvest-ethiopia.jpg", "alt": "Men and women in headscarves and work clothes crouch in a golden field, cutting and gathering tall dry teff grass by hand, with stone piles and low hills behind them.", "caption": "Men and women harvest teff, the staple grain of Ethiopia, in a roadside field between Axum and Adwa in northern Ethiopia.",
     "credit": {"text": "A. Davey, The Teff Harvest, Northern Ethiopia", "sourceUrl": "https://commons.wikimedia.org/wiki/File:The_Teff_Harvest,_Northern_Ethiopia_(3131617016).jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY 2.0", "licenseUrl": "https://creativecommons.org/licenses/by/2.0/", "adapted": False}})
add({"type": "paragraph", "text": "Now put it together. Choose a season, a crop and a rain level, and see how well they fit. This is a simple model. It shows the idea, not exact outcomes."})
add({"type": "seasonsim", "promptId": "agri-m8-season-sim", "title": "Seasonal planting simulator",
     "seasons": [{"id": "start", "label": "Start of the rains"}, {"id": "middle", "label": "Middle of the rains"}, {"id": "dry", "label": "Dry season"}],
     "rains": [{"id": "light", "label": "Light rain"}, {"id": "moderate", "label": "Moderate rain"}, {"id": "heavy", "label": "Heavy rain"}],
     "crops": [
        {"id": "teff", "label": "Teff", "seasons": ["start", "middle"], "rains": ["moderate"], "note": "Teff is a staple grain of the Ethiopian highlands, grown in the main rainy season."},
        {"id": "sorghum", "label": "Sorghum", "seasons": ["start"], "rains": ["light", "moderate"], "note": "Sorghum is a hardy grain that copes with drier conditions than many crops."},
        {"id": "cowpea", "label": "Cowpeas", "seasons": ["start", "middle"], "rains": ["light", "moderate"], "note": "Cowpeas, which you met in Module 7, are a tough African legume that handles modest rain well."},
        {"id": "potato", "label": "Potatoes", "seasons": ["start"], "rains": ["moderate"], "note": "Potatoes are native to the Andes. Andean farmers time planting so seed has moisture but is not left waterlogged."},
        {"id": "rice", "label": "Rice", "seasons": ["middle"], "rains": ["heavy"], "note": "Rice grows well in flooded fields, so it likes plenty of water."}],
     "caution": "A simple teaching model. Real planting depends on soil, variety, local knowledge and much more."})
add({"type": "phase", "phase": "lens", "title": "When the weather turns extreme", "minutes": "6 min"})
add({"type": "paragraph", "text": "Sometimes the weather is not just a little off. A long drought, a flood, or a heat wave can threaten a whole season. Reading the sky early gives you time to respond. You met several of these tools in Modules 4 and 5."})
add({"type": "image", "src": "/media/agriculture/m8/seaweed-farmer-lifting-paje.jpg", "alt": 'A woman in a yellow headscarf and white shirt stands in shallow water holding up a long strand of brown seaweed, with wooden stakes and lines in the water around her.', "caption": 'A seaweed farmer in Paje lifts a length of seaweed. The photographer notes that about 450 seaweed farmers once worked here and only about 150 remain, a change she links to climate change.',
     "credit": {"text": "Rachel Clara Reed, Wiki Loves Africa 2017", "sourceUrl": "https://commons.wikimedia.org/wiki/File:WomenWorking_SeaweedZanzibar_4.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": False}})
add({"type": "paragraph", "text": "Communities also adapt. In Paje, farmers have learned new skills alongside the seaweed harvest."})
add({"type": "image", "src": "/media/agriculture/m8/seaweed-soap-paje.jpg", "alt": 'A hand held over a white bucket shows a pressed round cake of fine, pale powder, with more powder in the bucket below.', "caption": 'Seaweed farmers in Paje learned to make soap from their seaweed at the Zanzibar Seaweed Center, a business that began as an NGO, a nongovernmental organization, in 2009.',
     "credit": {"text": "Rachel Clara Reed, Wiki Loves Africa 2017", "sourceUrl": "https://commons.wikimedia.org/wiki/File:WomenWorking_SeaweedZanzibar_6.jpg", "sourceLabel": "Wikimedia Commons", "licenseLabel": "CC BY-SA 4.0", "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/", "adapted": False}})
add({"type": "skychoice", "promptId": "agri-m8-extreme", "title": "Extreme weather response", "intro": "Open each hazard, then choose.", "noRank": True,
     "cards": [
        {"id": "drought", "title": "Drought", "text": "Long dry spells dry out soil and stress plants. Mulch slows evaporation, and stored water helps you through. You learned how mulch protects soil in Module 5."},
        {"id": "flood", "title": "Flood or heavy rain", "text": "Too much water can wash away soil and seed and drown roots. Raised beds, drains and cover crops slow the water and keep soil in place."},
        {"id": "heat", "title": "Heat wave", "text": "Very high heat stresses leaves. Shade cloth, mulch and watering at the cooler end of the day can reduce stress."}],
     "question": "A long dry spell is wearing on and you have a little water. What do you do first?",
     "options": [
        {"id": "mulch", "label": "Mulch", "best": True, "result": "A strong choice. A thick layer of mulch slows evaporation, so the water you do have stays in the soil longer."},
        {"id": "shade", "label": "Shade cloth", "best": False, "result": "Useful for heat, and it lowers water loss from leaves a bit. But on its own it does not hold water in the soil."},
        {"id": "store", "label": "Water storage", "best": True, "result": "A strong choice, if you can build it before the dry spell. Tanks, ponds and swales catch rain for later. It helps most when planned ahead."},
        {"id": "nothing", "label": "Do nothing", "best": False, "result": "Doing nothing leaves the soil bare and the plants on their own. Even a small step, like mulch, makes a difference."}],
     "done": "Notice that the best answers are the ones you can prepare before the weather arrives. That is why watching the sky matters."})
add({"type": "deepdive", "title": "Go deeper: why do signs work?", "text": "Some signs work because they track real physical changes. The Pleiades sign works because thin high cirrus clouds in June are linked to El Niño. Swallows flying low and frogs calling follow humidity. Others may be local habits that were tested over generations. A scientist asks the same question about any sign: does it hold up when you compare it with records? A good sky reader keeps a notebook, writes down the sign and what happened next, and trusts the signs that keep proving right. The Burkina Faso researchers made the same point: they call for comparing the farmers' signs with scientific weather records, because warming and the loss of old trees are changing how well some signs work."})
add({"type": "phase", "phase": "ledger", "title": "Your Systems Ledger", "minutes": "8 min"})
add({"type": "systemsledger", "promptId": "agri-m8-ledger", "moduleOrder": 8, "noPlot": True, "title": "Your Systems Ledger",
     "intro": "Update your system. The weather, the water and the plants are all linked.",
     "levels": [{"key": "environmental_risk", "label": "Environmental risk", "options": ["low", "medium", "high"]},
                {"key": "water_movement", "label": "Water movement", "options": ["slow", "medium", "fast"]},
                {"key": "plant_health", "label": "Plant health", "options": ["weak", "healthy", "stressed"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because the weather sign showed ____, farmers ____, which led to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "Weather changes → farming decisions → food security → community stability. Write a loop of your own: ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best way to prepare for weather is ____ because ____."}]})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Knowledge check", "promptId": "agri-m8-quick-check", "questions": [
    {"q": "Which clouds bring a sudden, heavy storm?", "options": ["Cumulonimbus, the tall thunderstorm clouds", "Stratus, the low gray blanket", "Cirrus, the thin high wisps"], "answer": 0, "explain": "Cumulonimbus clouds are thunderstorm clouds. Nimbostratus gives steady rain, and stratus gives little."},
    {"q": "Why do farmers watch animals as weather signs?", "options": ["Animals respond to humidity and air pressure, so their behavior can hint at what is coming, especially when several signs agree", "Animals can control the weather", "Animal signs are always right"], "answer": 0, "explain": "One sign alone is weak, but several signs together, and checked against what happens, make a useful forecast."},
    {"q": "What does a dim, hazy Pleiades in June signal to Andean farmers?", "options": ["Less rain is likely, so they adjust and often delay planting", "Rain is certain, so plant extra", "Nothing about the weather"], "answer": 0, "explain": "Thin high cirrus clouds make the stars look dim, and they are linked to El Niño years with reduced rainfall."},
    {"q": "Which of these is climate, not weather?", "options": ["The rains here usually start in June", "It rained this morning", "Tonight will be cool"], "answer": 0, "explain": "Climate is the usual pattern over many years. The others describe a short time."}]})
add({"type": "reflection", "promptId": "agri-m8-reflection", "variant": "exit_ticket", "prompt": "How does traditional weather knowledge protect communities?", "placeholder": "Traditional weather knowledge protects communities by..."})
add({"type": "sources", "items": [
    {"label": "NOAA JetStream, Ten basic clouds", "url": "https://www.noaa.gov/jetstream/clouds/ten-basic-clouds"},
    {"label": "NOAA JetStream, NWS cloud chart", "url": "https://www.noaa.gov/jetstream/clouds/nws-cloud-chart"},
    {"label": "NOAA/NWS and NASA Sky Watcher Chart", "url": "https://www.weather.gov/media/arh/brochures/CloudChart.pdf"},
    {"label": "National Weather Service, Cloud classification and characteristics", "url": "https://www.weather.gov/lmk/cloud_classification"},
    {"label": "National Weather Service, Why does frost form?", "url": "https://www.weather.gov/arx/why_frost"},
    {"label": "Orlove, Chiang and Cane, Nature (2000), Pleiades visibility and El Niño", "url": "https://www.nature.com/articles/47456"},
    {"label": "NASA Earthdata, Stars, Clouds, Crops", "url": "https://www.earthdata.nasa.gov/learn/sensing-our-planet/stars-clouds-crops"},
    {"label": "UC Davis, Andean farmers accurately time rains and planting by the stars", "url": "https://ucdavis.edu/news/andean-farmers-accurately-time-rains-planting-stars"},
    {"label": "Columbia University, Science and folklore converge in Andean weather forecasts", "url": "https://www.columbia.edu/cu/pr/00/01/pleiades.html"},
    {"label": "Western Indian Ocean Journal of Marine Science, Tanzanian coastal winds", "url": "https://www.ajol.info/index.php/wiojms/article/view/85853"},
    {"label": "Science Notes, Petrichor and geosmin", "url": "https://sciencenotes.org/petrichor-and-geosmin-the-smell-of-rain/"},
    {"label": "Popular Science, The science behind the smell of rain", "url": "https://www.popsci.com/science/smell-of-rain-petrichor-science/"},
    {"label": "PreventionWeb, Indigenous knowledge in weather forecasting in East Africa", "url": "https://www.preventionweb.net/es/node/25672"},
    {"label": "Kaboré, Zon, Bambara, Koussoubé and Ouédraogo (2024), Farmers' Perception of Indigenous Seasonal Forecast Indicators in North Central Burkina Faso, Sustainable Agriculture Research 13(1), CC BY 4.0", "url": "https://doi.org/10.5539/sar.v13n1p28"},
    {"label": "National Geographic, Meet the Women Transforming Zanzibar's Seaweed Industry", "url": "https://www.nationalgeographic.com/travel/article/meet-the-women-transforming-zanzibars-seaweed-industry"},
    {"label": "Oxfam America, Teff farmers and the Ethiopian rainy seasons", "url": "https://www.oxfamamerica.org/explore/stories/selas-samson-biru-faces-uncertainty-with-the-seasons/"}]})
add({"type": "nextmodule", "text": "When weather patterns shift over the long term, it becomes climate change. Next, we look at what that means for farming.", "button": "Enter Module 9"})

write(8, "Weather Literacy: Reading the Sky", "/media/agriculture/covers/roots-08.jpg", B, "DRAFT 2026-12-13 (awaiting Hero approval)")
