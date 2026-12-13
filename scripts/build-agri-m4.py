"""Builds the Roots and Resilience Module 4 draft, Plant Nutrition: Soil
Chemistry and Balance, from Hero's outline. Writes
src/content/drafts/roots-and-resilience-m4.json. All copy is NEW and awaits
Hero's approval before it goes live."""
import json
import re

SLUG = "roots-and-resilience"
LAYERS = {"foundations": "Foundations", "explorer": "Deep Dive", "foundationsHint": "Clear language, lots of visuals", "explorerHint": "More detail, more chemistry"}


def write(order, title, cover, blocks, status):
    d = {"_status": status, "classSlug": SLUG, "moduleOrder": order, "title": title, "whiteboard": None, "coverArt": cover,
         "body": {"showLayerToggle": True, "layerLabels": LAYERS, "blocks": blocks}}
    s = json.dumps(d, ensure_ascii=False, indent=2)
    for bad in ["—", "–", "--"]:
        assert bad not in s, (order, bad)
    assert not re.search(r"\bstudent", s, re.I), "student"
    assert "food pyramid" not in s.lower() and "myplate" not in s.lower() and "dairy" not in s.lower()
    open(f"src/content/drafts/{SLUG}-m{order}.json", "w").write(s)
    print(f"m{order}:", len(blocks), "blocks")






# ---------------------------------------------------------------- Module 4
B = []
add = B.append
add({"type": "meta", "identity": "In this module you think like a **soil chemist**: someone who studies what is dissolved in soil, what plants can reach, and how that shapes the food we eat.",
     "minutes": "About 70 minutes. The hands-on lab and the Deep Dive each add about 15 minutes.",
     "realWorld": "Why can the same seed grow tall and green in one field, and small and pale in another?", "softSkills": ["Reading data", "Cause and effect", "Systems thinking"], "career": "Soil scientist"})
add({"type": "image", "src": "/media/agriculture/m4/weaver-root-systems.webp", "alt": "A black and white drawing of the root systems of seven prairie plants, shown side by side below the soil line. Some roots are short and dense, and some reach more than six feet down.", "caption": "Root systems of prairie plants, drawn to the same scale. The roots of one plant can reach more than six feet into the soil, exploring it for water and nutrients.", "credit": {"text": "J. E. Weaver, 1919. Public domain.", "sourceUrl": "https://www.usgs.gov/media/images/weaver-1919-schematic-prairie-plant-root-system-patterns-world-underneath-ecological", "sourceLabel": "USGS image page"}})
add({"type": "callout", "variant": "ritual", "title": "What you will do", "text": "By the end of this module you will **identify** the nutrients plants need, **explain** the difference between macronutrients and micronutrients, **explain** soil pH, **read** a basic soil test, and **connect** soil to the quality of our food."})
add({"type": "phase", "phase": "engage", "title": "The plant's ingredient list", "minutes": "12 min"})
add({"type": "paragraph", "text": "In Module 3 you saw that leaves make food from light, water and air. But a plant is not made of air and water alone. To build leaves, roots, flowers and seeds, it also needs **nutrients** from the soil.\n\nA **nutrient** is a chemical element a living thing needs to grow. A plant is called short of an **essential** nutrient when it cannot finish its life cycle without it. Scientists count about 17 essential elements. (Sources count 16, 17 or 18, depending on how they treat a few trace elements.) Carbon, hydrogen and oxygen come from air and water. The rest come mostly from the soil.\n\nNutrients are sorted by how much a plant needs. **Macronutrients** are needed in large amounts. **Micronutrients**, also called trace nutrients, are needed in tiny amounts. Tiny does not mean unimportant: a plant that is missing one micronutrient can struggle just as much as one missing a macronutrient."})
add({"type": "vocab", "terms": [
    {"term": "Nutrient", "meaning": "A chemical element a living thing needs in order to grow and stay healthy."},
    {"term": "Deficiency", "meaning": "Not having enough of a nutrient. A plant with a deficiency often shows it in its leaves."},
    {"term": "Ion", "meaning": "A tiny particle of an element that carries an electric charge. Plants take up most nutrients as dissolved ions."},
    {"term": "Soil solution", "meaning": "The water in soil, with nutrients dissolved in it."},
    {"term": "pH", "meaning": "A number from 0 to 14 that tells how acidic or alkaline something is. Below 7 is acidic, 7 is neutral and above 7 is alkaline."},
    {"term": "Fertilizer", "meaning": "Anything added to soil to supply nutrients. Compost, manure and bagged products are all fertilizers."}]})
add({"type": "nutrientexplorer", "title": "Meet the twelve", "intro": "Tap a nutrient to see what it does, and what a leaf can look like when a plant does not get enough.",
     "note": "Careful: similar leaf symptoms can also come from disease, insects, herbicides, compacted soil or big swings in soil moisture. A soil test is the way to be sure. Chlorine and nickel are also essential in tiny amounts, but this list covers the twelve you will meet most.",
     "groups": [
         {"id": "macro", "name": "Macronutrients", "text": "Needed in large amounts.", "items": [
             {"sym": "N", "name": "Nitrogen", "job": "Builds proteins and chlorophyll, the green pigment. It is what makes leaves lush and green.", "symptom": "Leaves turn pale green to yellow, starting with the older, lower leaves.", "where": "Nitrogen moves around inside the plant, so a short plant takes it from old leaves to feed new growth.", "look": "pale"},
             {"sym": "P", "name": "Phosphorus", "job": "Part of the molecules cells use to carry energy, and of proteins. It supports strong roots, flowers and seeds.", "symptom": "Growth is stunted, and older leaves can turn purple.", "where": "", "look": "purple"},
             {"sym": "K", "name": "Potassium", "job": "Helps with photosynthesis, moving sugar around the plant and managing water. It supports strong stems.", "symptom": "Leaf edges turn yellow and then brown, growth slows and stems can fall over.", "where": "It shows first on older leaves.", "look": "margin"},
             {"sym": "Ca", "name": "Calcium", "job": "Builds cell walls and supports the growth of new roots and shoots.", "symptom": "Roots grow poorly and the growing tips can die.", "where": "Calcium does not move easily inside the plant, so new growth shows it first.", "look": "tipdie"},
             {"sym": "Mg", "name": "Magnesium", "job": "The center atom of every chlorophyll molecule. No magnesium, no green.", "symptom": "Older leaves turn yellow, reddish or bronze between the veins, while the veins stay green.", "where": "", "look": "interveinal"},
             {"sym": "S", "name": "Sulfur", "job": "Part of some amino acids, the building blocks of proteins. It also gives onions, garlic and mustard their sharp smell and taste.", "symptom": "Young leaves turn yellow. That is the opposite of nitrogen, where old leaves go first.", "where": "", "look": "pale"}]},
         {"id": "micro", "name": "Micronutrients", "text": "Needed in tiny amounts, but still essential.", "items": [
             {"sym": "Fe", "name": "Iron", "job": "Needed to make chlorophyll and to move energy around inside cells.", "symptom": "The newest leaves turn yellow between the veins.", "where": "Iron does not move easily inside the plant, so new leaves show it first. Soil that is too alkaline is a common cause.", "look": "interveinal"},
             {"sym": "Zn", "name": "Zinc", "job": "Helps the plant make growth hormones.", "symptom": "Growth is stunted and new leaves show green and yellow stripes.", "where": "", "look": "stripes"},
             {"sym": "Mn", "name": "Manganese", "job": "Helps leaves capture light for photosynthesis and helps enzymes, the plant's chemical workers, do their jobs.", "symptom": "Young leaves turn yellow between the veins while the veins stay green.", "where": "Too much manganese in very acidic soil can harm plants too.", "look": "interveinal"},
             {"sym": "Cu", "name": "Copper", "job": "Helps enzymes work.", "symptom": "Leaves turn light green to yellow, growth is stunted, and leaf tips can wither or show blotches.", "where": "", "look": "blotch"},
             {"sym": "B", "name": "Boron", "job": "Helps build cell walls and move sugar, and matters for flowers, fruit and seeds.", "symptom": "Growing tips and flower buds can die or grow deformed, and young leaves can turn yellow.", "where": "Boron does not move easily inside the plant, so new growth shows it first.", "look": "tipdie"},
             {"sym": "Mo", "name": "Molybdenum", "job": "Needed for plants to use nitrogen, and for legumes and their root nodule partners to fix it from the air.", "symptom": "The plant looks short of nitrogen. This is mostly seen in legumes growing in very acidic soil.", "where": "", "look": "pale"}]}]})
add({"type": "deepdive", "title": "Deep Dive: the barrel", "text": "In the 1800s a chemist named Justus von Liebig described a simple rule: **growth is limited by the nutrient in shortest supply**. Picture a barrel made of wooden staves of different heights. It only holds water up to the shortest stave. If phosphorus is the short stave, adding more nitrogen will not help the plant grow bigger. This is why testing matters: it shows you which stave is short."})
add({"type": "phase", "phase": "explain", "title": "How plants drink their nutrients", "minutes": "8 min"})
add({"type": "paragraph", "text": "A plant cannot chew soil. It takes in nutrients as **ions** dissolved in the **soil solution**, the water that fills the spaces between soil particles. Tiny extensions of the root called **root hairs** reach into those spaces and greatly increase the surface that can take things in.\n\nOnce inside the root, water and dissolved nutrients enter the **xylem**, the tubes that carry water up the plant. Much of the movement happens because water is being pulled up through the plant, the same transpiration you met in Module 3. Some nutrients also drift through the soil water on their own, and some are reached by roots growing toward them.\n\nThe big idea: **nutrients must be dissolved in water for plants to use them.** Dry soil can be full of nutrients and still leave a plant hungry."})
add({"type": "uptake", "title": "Add water, move nutrients", "intro": "Add water a little at a time. Watch what happens to the nutrients in the soil.",
     "steps": ["none", "a little", "more", "plenty"],
     "levels": ["No water. The nutrients are stuck to soil particles or sitting in dry soil. Nothing is moving into the root.",
                "A little water. Some nutrients dissolve and drift toward the root hairs. Movement is slow.",
                "More water. More nutrients dissolve, enter the root and travel up the xylem faster.",
                "Plenty of water. Nutrients flow steadily up to the leaves."],
     "done": "Nutrients must be dissolved in water for plants to use them. There is a limit, though. Soaked soil starves roots of air, as you saw in Module 3, and heavy water can wash nutrients away."})
add({"type": "quiz", "title": "Quick check", "promptId": "agri-m4-uptake-check", "questions": [
    {"q": "In what form do plants take up most nutrients?", "options": ["Dissolved in soil water", "As solid grains of soil", "Straight from sunlight"], "answer": 0, "explain": "Roots take up nutrients as dissolved ions in the soil solution."}]})
add({"type": "phase", "phase": "explain", "title": "Soil pH: the gatekeeper", "minutes": "10 min"})
add({"type": "paragraph", "text": "Soil has a **pH**, a number that tells how acidic or alkaline it is. Pure water is neutral, at 7. Below 7 is acidic and above 7 is alkaline. The scale is not evenly spaced: each whole number is a tenfold change, so a soil at pH 5 is ten times more acidic than a soil at pH 6.\n\nMost crops grow best at a pH of roughly 6 to 7. Why? Because pH changes the chemistry of the soil solution. In some soils a nutrient can become **locked**: it is still in the soil, but it is stuck to other particles and cannot dissolve. In other soils a nutrient can become **available**: dissolved and reachable by roots. And at the extremes some elements, like aluminum in very acidic soil, can dissolve so much they harm roots.\n\nDrag the slider and watch what happens."})
add({"type": "phslider", "title": "Soil pH slider", "intro": "Move from acidic to alkaline. Which nutrients can the plant reach?",
     "nutrients": [
         {"sym": "N", "name": "Nitrogen", "range": [5.5, 8.0]},
         {"sym": "P", "name": "Phosphorus", "range": [6.0, 7.3]},
         {"sym": "K", "name": "Potassium", "range": [5.5, 10]},
         {"sym": "S", "name": "Sulfur", "range": [5.0, 10]},
         {"sym": "Ca", "name": "Calcium", "range": [6.0, 10]},
         {"sym": "Mg", "name": "Magnesium", "range": [6.0, 10]},
         {"sym": "Fe", "name": "Iron", "range": [4.0, 6.5]},
         {"sym": "Mn", "name": "Manganese", "range": [4.0, 6.5]},
         {"sym": "Zn", "name": "Zinc", "range": [4.0, 7.0]},
         {"sym": "Cu", "name": "Copper", "range": [4.0, 7.0]},
         {"sym": "B", "name": "Boron", "range": [4.5, 7.0]},
         {"sym": "Mo", "name": "Molybdenum", "range": [6.0, 10]},
         {"sym": "Al", "name": "Aluminum (can harm roots)", "range": [0, 5.0], "toxic": True}],
     "notes": [
         {"upTo": 4.5, "text": "Very acidic. Aluminum and manganese can dissolve to levels that harm roots, phosphorus gets tied up by iron and aluminum, and calcium, magnesium and molybdenum run short."},
         {"upTo": 5.5, "text": "Acidic. Phosphorus starts to get tied up, and aluminum can still be a problem. Many crops struggle here, though some plants, like blueberries, prefer acidic soil."},
         {"upTo": 7.5, "text": "The sweet spot for most crops. Most nutrients are within reach. This is why pH controls what plants can access."},
         {"upTo": 8.5, "text": "Alkaline. Iron, zinc, manganese and copper get harder to reach, and phosphorus gets tied up by calcium. New leaves that turn yellow between the veins are a common sign."},
         {"upTo": 10, "text": "Very alkaline. Many nutrients are locked, and soils this alkaline can also be salty, which is harsh for most plants."}],
     "scaleNote": "University charts draw these bands a little differently, so treat the slider as a guide, not exact numbers. And pH does not work the same way for every element. Later in this module you will meet an element people need that becomes easier for plants to take up in less acidic soil."})
add({"type": "phase", "phase": "explain", "title": "NPK: reading the bag", "minutes": "8 min"})
add({"type": "paragraph", "text": "Walk into a garden store and you will see bags with three numbers, like **10-10-10**. These tell you how much **nitrogen (N)**, **phosphorus (P)** and **potassium (K)** the bag contains, always in that order, as a percent of the bag's weight. In a 50-pound bag of 10-10-10, 10 percent of the weight is nitrogen, so there are 5 pounds of nitrogen. The rest of the bag is other materials. (Phosphorus and potassium are measured in the forms called phosphate and potash, so the numbers are a standard label, not the weight of the pure element.)\n\nNitrogen, phosphorus and potassium are the three nutrients plants use in the largest amounts, so they are the three named on the bag. Compost and manure are fertilizers too, though their numbers are usually lower and they usually release nutrients more slowly."})
add({"type": "npkmatch", "title": "Match the nutrient to the job", "intro": "Pick a nutrient, then pick what it helps the plant most. Each bag number matches one job.", "bag": "10-10-10",
     "first": "Pick a nutrient first.",
     "nutrients": [{"id": "n", "sym": "N", "name": "Nitrogen", "part": "leaves"}, {"id": "p", "sym": "P", "name": "Phosphorus", "part": "roots"}, {"id": "k", "sym": "K", "name": "Potassium", "part": "strength"}],
     "parts": [{"id": "leaves", "name": "Leaves and green growth", "text": "The part that makes food."},
               {"id": "roots", "name": "Roots, flowers and fruit", "text": "The anchors and the seed makers."},
               {"id": "strength", "name": "Strength and resilience", "text": "Strong stems and a plant that handles stress."}],
     "right": {"n": "Nitrogen builds chlorophyll and proteins, so it drives leafy green growth.", "p": "Phosphorus supports roots, flowers and seeds.", "k": "Potassium helps strong stems and helps plants handle stress."},
     "wrong": "Not quite.",
     "done": "All three matched. The bag is a list of three jobs, and a plant needs all of them in balance."})
add({"type": "phase", "phase": "explain", "title": "Read a soil test", "minutes": "8 min"})
add({"type": "paragraph", "text": "How do you know what a field needs? You test the soil. A grower sends a small sample to a lab, often through a university or an agricultural extension office, and gets back a report. The report gives the soil pH and sorts nutrients into levels like **low**, **medium** and **high**. When a nutrient tests low, plants usually respond to adding it. When it tests high, adding more usually does nothing for the plant.\n\nHere is a pretend report for a new vegetable garden. Read it, then choose what to do."})
add({"type": "soiltest", "title": "Soil test: your move", "reportTitle": "Soil test report: new vegetable garden",
     "report": [{"label": "Soil pH", "value": "7.8", "meaning": "Alkaline. Higher than most vegetables like."},
                {"label": "Nitrogen", "value": "Low", "meaning": "Plants are likely to run short."},
                {"label": "Phosphorus", "value": "Medium", "meaning": "Enough for now, though high pH can tie some up."},
                {"label": "Potassium", "value": "High", "meaning": "Plenty. No need to add more."}],
     "ask": "What would you do first?",
     "choices": [
         {"id": "compost", "label": "Add compost", "title": "Add compost: a strong first move", "text": "Compost feeds the soil life from Module 2 and adds organic matter that holds water and nutrients. It also releases some nitrogen slowly as it breaks down, which helps with the low nitrogen. It will not change the pH quickly, and some compost is alkaline too, so you would test again after a season."},
         {"id": "sulfur", "label": "Add sulfur", "title": "Add sulfur: possible, but slow", "text": "Elemental sulfur lowers pH because soil microbes turn it into acid. But it works over months, not days, and the soil pushes back. Some alkaline soils, especially ones with free lime in them, resist change, and large amounts can be needed for even a small shift. Extension offices advise testing again before adding more. Sulfur does nothing for the low nitrogen."},
         {"id": "nitrogen", "label": "Add nitrogen fertilizer", "title": "Add nitrogen: fixes one problem fast", "text": "This matches the low nitrogen, and the plants would green up quickly. But it does nothing about the high pH. Nitrogen the plants cannot use can also wash away into streams, so add the amount the lab recommends, not more."},
         {"id": "nothing", "label": "Do nothing", "title": "Do nothing: risky", "text": "The plants would probably look pale and small from low nitrogen, and the high pH could make iron and zinc hard to reach, so new leaves may turn yellow. Some plants cope with alkaline soil, but many vegetables would not do their best. Doing nothing is a choice with a result too."}],
     "after": "No single move solves everything. Good growers read every line of the report together, fix the biggest limit first, and then test again. Notice what nobody chose: adding potassium. The test says it is already high."})
add({"type": "phase", "phase": "explain", "title": "When balance is lost", "minutes": "8 min"})
add({"type": "paragraph", "text": "Nutrients are good for plants, but only in balance. When more fertilizer goes on a field, lawn or garden than the plants can use, the extra does not disappear. Rain can wash dissolved nitrogen and phosphorus off the land. This is **runoff**. Nutrients can also reach water from sewage, animal waste and other sources, so this is a problem shared by farms, towns and cities, not one villain.\n\nWhen too many nutrients reach a pond, lake or coast, the water becomes overfed. This is called **eutrophication**. Step through what happens."})
add({"type": "runoff", "title": "From field to fish kill", "intro": "Go one step at a time and watch the system change.",
     "stages": [
         {"title": "Extra nutrients on the land", "text": "More fertilizer is spread than the plants can use. The extra nutrients sit in the soil."},
         {"title": "Rain falls", "text": "Heavy rain moves water across and through the soil. Dissolved nutrients ride along. This is runoff."},
         {"title": "Nutrients reach the water", "text": "Streams carry nitrogen and phosphorus into a pond, lake or coastal water."},
         {"title": "An algae bloom", "text": "Algae are plants that live in water. With extra nutrients they grow fast and cover the surface. Some blooms make toxins that can harm animals and people."},
         {"title": "The bloom dies and rots", "text": "Dead algae sink, and bacteria that break them down use up the oxygen in the water."},
         {"title": "Low oxygen, fish struggle", "text": "Water with very little oxygen is called hypoxic. Fish, crabs and other animals cannot breathe, and may leave or die. In bigger bodies of water this can form a dead zone. More than 165 dead zones have been documented in the United States."}],
     "fix": "Balance is the fix. Soil tests, the right amount at the right time, and healthy soil full of organic matter that holds nutrients in place all keep nutrients where plants can use them."})
add({"type": "reflection", "promptId": "agri-m4-balance", "variant": "optional", "prompt": "What happens when balance is lost?", "placeholder": "When balance is lost, ..."})
add({"type": "phase", "phase": "lens", "title": "Reading the land", "minutes": "10 min"})
add({"type": "callout", "variant": "ritual", "title": "Knowing the soil without a lab", "text": "Farmers in many places have long read natural signs in the land. Many farming traditions have also used compost, manure and mixed crops to keep soil fertile, long before bagged fertilizer or lab reports existed."})
add({"type": "paragraph", "text": "Here is one example researchers wrote down. In western Rwanda, scientists asked 150 farmers around the Gishwati forest how they judge their soil. The farmers described 12 different signs. The most common were **soil color** (96 percent of farmers), **indicator plants** (90 percent), **how well crops grow** (71 percent) and **soil texture** (67 percent). Farmers knew 51 indicator plants. For example, they read the weed *ibaraza* (Galinsoga) as a sign of fertile soil and the grass *umucaca* (Bermuda grass) as a sign of poor soil.\n\nFarmer knowledge and lab tests are different tools. In a study of villages in South Africa, farmers' own fertility classes did not line up closely with lab numbers, yet the farmers understood well how soils and crops go together. Researchers in Kenya and elsewhere argue that the strongest approach uses both: the farmer's eye over many seasons, and the lab's numbers for what the eye cannot see."})
add({"type": "reflection", "promptId": "agri-m4-signs", "variant": "optional", "prompt": "What natural signs do farmers watch for?", "placeholder": "Farmers might watch for..."})
add({"type": "phase", "phase": "lens", "title": "Soil, plants and people", "minutes": "6 min"})
add({"type": "paragraph", "text": "Soil chemistry does not stop at the plant. What a plant can reach is what ends up in the food.\n\nSelenium is an element people need in small amounts. In Malawi, researchers measured selenium in maize grain and in the soil at 88 sites across the country. Maize supplies about half of the calories people eat there. They found that grain grown on naturally less acidic soils (pH above 6.5) held up to ten times more selenium than grain from the more acidic soils. Most of the country's soils cannot supply enough selenium for good nutrition, and the researchers concluded that low selenium intake is widespread. Solutions they suggested include selenium-enriched fertilizer.\n\nNotice two things. First, **the soil sets the limit** on what the plant can pass to us. Second, pH does not push every element the same way: here, higher pH meant more selenium for the plant, while for iron and zinc it means less. That is why nutrient density, how much goodness a food holds, depends on the whole soil system."})
add({"type": "phase", "phase": "explore", "title": "Hands-on lab: test your soil's pH", "minutes": "15 min"})
add({"type": "cabbagelab", "title": "Red cabbage soil test", "promptId": "agri-m4-cabbage",
     "intro": "Red cabbage has a purple pigment called anthocyanin that changes color with pH. You can turn it into a home indicator and test real soil. You will need red cabbage, hot water, a strainer, clear cups, vinegar, baking soda, a spoon of garden soil, and distilled water if you can get it.",
     "safety": "Ask an adult to help with the chopping and the hot water. Test only the liquids on this page. Do not taste anything, and never mix cleaning products. Red cabbage juice stains clothes and counters. Wash your hands when you finish. Pour the liquids down the drain with plenty of water, and put the cabbage and soil in the compost or trash.",
     "make": ["Ask an adult to chop a few red cabbage leaves into small pieces and put them in a bowl.", "Ask an adult to pour hot water over the cabbage, just enough to cover it. Let it sit until it cools, about 20 to 30 minutes. The water turns purple.", "Strain out the cabbage and keep the purple liquid. This is your indicator. Pour a little into a clear cup of plain water to see its starting color."],
     "liquids": [
         {"id": "lemon", "label": "Lemon juice", "color": "#d6406a", "text": "Lemon juice is an acid. The indicator turns red or pink."},
         {"id": "vinegar", "label": "Vinegar", "color": "#df5a82", "text": "Vinegar is an acid too. The indicator turns pink to red."},
         {"id": "water", "label": "Plain water", "color": "#7a5fc8", "text": "Plain water is close to neutral. The indicator stays purple or blue-violet. Keep this cup as your comparison."},
         {"id": "soda", "label": "Baking soda in water", "color": "#2f9f8f", "text": "Baking soda in water is a base, also called alkaline. The indicator turns blue-green to green."}],
     "soilSteps": ["Put a spoonful of garden soil in a clear cup.", "Add about the same amount of distilled water, or clean rainwater if you have it. Stir and let the soil settle for about 15 minutes.", "Pour a little of the clear liquid on top into a second cup, and add a spoonful of your indicator. Compare it with your cup of indicator in plain water."],
     "guessPrompt": "Before you look, make a guess. Is your soil acidic, close to neutral, or alkaline?",
     "guesses": ["Acidic", "Close to neutral", "Alkaline"],
     "colors": [
         {"id": "red", "label": "Red or pink", "hex": "#d6406a", "short": "acidic", "read": "Red or pink means acidic soil. Go back to the pH slider: at low pH phosphorus, calcium and magnesium can run short, and in very acidic soil aluminum can harm roots."},
         {"id": "purple", "label": "Purple", "hex": "#8a4fa0", "short": "a little acidic to near neutral", "read": "Purple sits in the middle, from a little acidic to near neutral. Colors differ from one cabbage to another, so compare with your cup of indicator in plain water."},
         {"id": "violet", "label": "Blue-violet", "hex": "#6a5acd", "short": "near neutral", "read": "Blue-violet means close to neutral. Most nutrients are within reach for many crops."},
         {"id": "blue", "label": "Blue", "hex": "#3f6fd0", "short": "a little alkaline", "read": "Blue points to a little alkaline soil. Check the slider for iron, zinc and phosphorus as pH rises."},
         {"id": "green", "label": "Green or blue-green", "hex": "#2f9f8f", "short": "alkaline", "read": "Green or blue-green means alkaline soil. Iron, zinc and manganese can be hard for plants to reach, and new leaves may turn yellow between the veins."},
         {"id": "yellow", "label": "Yellow-green", "hex": "#c5cf4a", "short": "strongly alkaline", "read": "Yellow-green means very alkaline. Repeat the test with distilled water to be sure, and ask a soil lab if you get the same result."}],
     "caveat": "This test shows direction, acidic or alkaline, not an exact number. Tap water and different cabbages can change the colors, so a lab test is more reliable when a real crop depends on it."})
add({"type": "phase", "phase": "explore", "title": "Lab: balance your plant", "minutes": "10 min"})
add({"type": "nutrientbalance", "title": "Nutrient simulator", "promptId": "agri-m4-sim", "intro": "Set nitrogen, phosphorus, potassium and pH. Can you find a healthy plant? Then find out what makes it stressed, stunted or overgrown.",
     "verdicts": ["Your plant has what it needs and is growing well.", "Your plant is under stress. The leaves look unhealthy.", "Your plant is stunted. It is small and pale because a key nutrient is missing or out of reach.", "Your plant is overgrown. It has lots of leaves and little else."],
     "reasons": {"n_low": "Low nitrogen: leaves stay small and pale.", "p_low": "Low phosphorus: growth is slow and roots and flowers suffer.", "p_locked": "At this pH, phosphorus gets tied up in the soil, so the plant cannot reach it even though it is there.",
                 "ph_p": "This pH is outside the range where phosphorus is easiest to reach.", "acid": "Very acidic soil: aluminum and manganese can dissolve to levels that harm roots.", "alk": "Very alkaline soil: iron, zinc and manganese get locked, and new leaves turn yellow.",
                 "k_low": "Low potassium: leaf edges yellow and brown, and stems are weak.", "n_high": "Lots of nitrogen without enough phosphorus: the plant grows leaves at the expense of flowers and fruit.",
                 "all_high": "Everything is high. The plant looks fine, but extra nutrients it cannot use can wash away and cause problems downstream.", "ph_edge": "The pH is a little outside the sweet spot, so some nutrients are harder to reach."}})
add({"type": "phase", "phase": "ledger", "title": "Systems Ledger: Module 4"})
add({"type": "systemsledger", "promptId": "agri-m4-ledger", "moduleOrder": 4, "title": "Your Systems Ledger",
     "intro": "Update your system. Your plot now shows how well your plants are fed.",
     "plotNote": "Your plot updates as you choose.",
     "levels": [{"key": "nutrients", "label": "Nutrient availability", "options": ["low", "medium", "high"]},
                {"key": "density", "label": "Plant nutrient density", "options": ["low", "medium", "high"]},
                {"key": "water", "label": "Water movement", "options": ["slow", "medium", "fast"]}],
     "writes": [{"key": "cause", "label": "Cause and effect.", "hint": "Because the soil pH is ____, it affects ____, which leads to ____."},
                {"key": "loop", "label": "A loop I see:", "hint": "Healthy plants → more organic matter → better soil → healthier plants. Write a loop of your own: ____ → ____ → ____ → ____."},
                {"key": "change", "label": "Where I would make a change:", "hint": "The best way to improve nutrition is ____ because ____."}]})
add({"type": "phase", "phase": "empower", "title": "Careers and community"})
add({"type": "career", "role": "Soil scientist", "text": "**Abigael Nekesa Otinga** is a soil scientist in Kenya. When she was profiled as a 2014 African Women in Agricultural Research and Development (AWARD) Fellow, she was a lecturer at the University of Eldoret. She studied agriculture, earned a master's degree, and then a PhD in bioscience engineering at KU Leuven in Belgium in 2012. Her master's research compared two ways to raise the pH of acidic soil, agricultural lime and a rock phosphate called Minjingu, and she found that many farmers did not know soil pH could be improved. For her PhD she studied smallholder farmers who cannot afford the recommended amounts of fertilizer. Putting fertilizer in small patches near the crops, instead of across the whole field, gave similar nutrient levels with about a quarter of the fertilizer, and mixing small amounts of mineral fertilizer with manure also helped. She now researches how to manage soil fertility for cereals and grain legumes in western Kenya. Soil scientists usually start with a college degree in agriculture, soil science or a related field."})
add({"type": "phase", "phase": "check", "title": "Check your thinking"})
add({"type": "quiz", "title": "Knowledge check", "promptId": "agri-m4-quick-check", "questions": [
    {"q": "What does nitrogen help plants grow?", "options": ["Leaves and green growth", "Only the roots", "The seed coat"], "answer": 0, "explain": "Nitrogen builds chlorophyll and proteins, so it drives leafy green growth."},
    {"q": "Why does soil pH matter?", "options": ["It changes which nutrients are locked or available to the plant", "It only changes the color of the soil", "It decides how much sun a plant gets"], "answer": 0, "explain": "pH changes the chemistry of the soil solution, so some nutrients dissolve and others get stuck."},
    {"q": "What does NPK stand for?", "options": ["Nitrogen, phosphorus and potassium", "Nutrients, plants and kernels", "Natural plant keepers"], "answer": 0, "explain": "N, P and K are the symbols for nitrogen, phosphorus and potassium, the three nutrients named on a fertilizer bag."},
    {"q": "A soil test shows pH 7.8, low nitrogen and high potassium. Which is a sensible first step?", "options": ["Add compost, then test again", "Add lots of potassium", "Pour on as much fertilizer as possible"], "answer": 0, "explain": "Compost adds organic matter and some slow nitrogen. Potassium is already high, and extra fertilizer can wash away."},
    {"q": "What can happen when too much fertilizer washes into a lake?", "options": ["Algae overgrow, then die and use up the oxygen fish need", "The lake gets clearer", "Fish grow faster"], "answer": 0, "explain": "Extra nitrogen and phosphorus feed algae blooms. When the algae die, bacteria use up oxygen in the water."}]})
add({"type": "reflection", "variant": "exit_ticket", "promptId": "agri-m4-exit", "prompt": "How does soil chemistry shape the food we eat?", "placeholder": "Soil chemistry shapes the food we eat by..."})
add({"type": "callout", "variant": "remember", "title": "Remember this", "text": "Plants take in nutrients dissolved in water, and soil pH decides which ones they can reach. Too little of a nutrient stunts a plant, and too much runs off and harms the water. Balance is the goal."})
add({"type": "sources", "items": [
    {"label": "University of Florida IFAS, Plant essential nutrients and their role", "url": "https://ask.ifas.ufl.edu/publication/AG462"},
    {"label": "Texas A&M AgriLife Extension, Essential nutrients for plants", "url": "https://agrilifeextension.tamu.edu/library/gardening/essential-nutrients-for-plants"},
    {"label": "Cornell, Basic concepts of plant nutrition", "url": "https://nrcca.cals.cornell.edu/nutrient/CA1/summary.php"},
    {"label": "Purdue Extension, Soil pH and plant nutrient availability", "url": "https://ag.purdue.edu/department/hla/extension/extension-publications-library/ext-pubs/ho-240-w.html"},
    {"label": "University of Maryland Extension, Understanding your soil test report", "url": "https://www.extension.umd.edu/resource/understanding-your-soil-test-report"},
    {"label": "University of Massachusetts, Adjusting soil pH", "url": "https://www.umass.edu/agriculture-food-environment/soil-plant-nutrient-testing-laboratory/fact-sheets/adjusting-soil-ph"},
    {"label": "University of Nebraska Extension, Soil testing and amending", "url": "https://lancaster.unl.edu/soil-testing-and-amending/"},
    {"label": "Clemson Extension, Reading a fertilizer label", "url": "https://hgic.clemson.edu/factsheet/reading-a-fertilizer-label/"},
    {"label": "University of Georgia, Understand the numbers on a fertilizer bag", "url": "https://fieldreport.caes.uga.edu/news/understand-the-numbers-on-a-fertilizer-bag/"},
    {"label": "NOAA, What is eutrophication?", "url": "https://oceanservice.noaa.gov/facts/eutrophication.html"},
    {"label": "US EPA, The effects: dead zones and harmful algal blooms", "url": "https://epa.gov/nutrientpollution/effects-dead-zones-and-harmful-algal-blooms"},
    {"label": "Science Buddies, Cabbage pH indicator", "url": "https://www.sciencebuddies.org/stem-activities/cabbage-pH-indicator"},
    {"label": "American Chemical Society, Red cabbage indicator", "url": "https://acs.org/education/activities/red-cabbage-indicator.html"},
    {"label": "FAO, Soil pH with red cabbage water", "url": "https://www.fao.org/fileadmin/user_upload/GSP/GSDP/Field_exercises/New_format_EN/C01d-red-cabbage-EN.pdf"},
    {"label": "Kuria et al., Farmers' knowledge of soil quality indicators along a land degradation gradient in Rwanda", "url": "https://core.ac.uk/download/266980415.pdf"},
    {"label": "Buthelezi, Application of soil indigenous knowledge in rural communities of eastern South Africa", "url": "https://core.ac.uk/download/304374488.pdf"},
    {"label": "Chilimba et al., Maize grain and soil surveys reveal suboptimal dietary selenium intake in Malawi", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3216559"},
    {"label": "Hurst et al., Soil type influences human selenium status in Malawi", "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC3594796"},
    {"label": "AWARD Fellowships, Abigael Nekesa Otinga profile", "url": "https://awardfellowships.org/wp-content/uploads/2020/06/Otinga-Abigael-Nekesa-AWARD-Profile.pdf"}]})
add({"type": "nextmodule", "text": "Plants don't grow alone. Water, pests and compost also shape crop success.", "button": "Enter Module 5"})
write(4, "Plant Nutrition: Soil Chemistry and Balance", "/media/agriculture/m1/soil-profile.webp", B, "DRAFT 2026-12-13 (awaiting Hero approval)")
