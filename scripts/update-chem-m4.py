"""Chemistry Module 4 fixes (Hero, 2026-12-12): full clips (no start or end
cut), descriptions that match what the clips show, a real hydrogen balloon
clip, and more images. Images are added only once their files exist."""
import json, os, re
P = "src/content/drafts/systems-of-change-m4.json"
d = json.load(open(P))
B = d["body"]["blocks"]
ss = next(b for b in B if b["type"] == "speedsort")
for s in ss["scenes"]:
    s["youtube"].pop("start", None); s["youtube"].pop("end", None)
by = {s["id"]: s for s in ss["scenes"]}
(by.get("rust") or by["plant"]).update({"id": "plant", "label": "Plant growing"})
by["cooking"].update({"label": "Burgers cooking"})
# Periodic Videos (University of Nottingham), "Hydrogen Explosions"
by["balloon"]["youtube"]["id"] = "qOTgeeTB_kA"
ss["labels"]["playNote"] = "The full clip plays from YouTube, muted. Tap the sound icon to hear it."
ss["labels"]["watchAgain"] = "Watch again"
ss["labels"]["next"] = "Next clip"
ss["labels"]["back"] = "Back"
ss["labels"]["seeSort"] = "See my sort"

ex = next(b for b in B if b["type"] == "paragraph" and b["text"].startswith("All four clips"))
ex["text"] = ("All four clips showed **chemical changes**: new substances were made. But they ran at very different speeds.\n\n"
    "**Rocket launch.** Fuel and oxygen react in a roaring rush, releasing a huge amount of energy in seconds.\n"
    "**Plant growing.** A plant uses the energy in light to turn water and carbon dioxide from the air into sugar, the material it builds itself from. That change runs slowly, over days and weeks.\n"
    "**Burgers cooking.** Heat speeds up changes in food. As meat cooks, its proteins and sugars react to make a brown crust and new flavors in minutes.\n"
    "**Hydrogen balloon.** Hydrogen and the oxygen in the air can sit side by side and nothing happens. Then a flame touches it, and it reacts in a flash.\n\n"
    "Scientists call the speed of a chemical change its **reaction rate**.")

def has(src): return os.path.exists("public" + src)
def insert_after(pred, block):
    if any(b.get("src") == block["src"] for b in B): return
    i = next(i for i, b in enumerate(B) if pred(b)); B.insert(i + 1, block)
chain = {"type": "image", "src": "/media/chemistry/m4/rusty-chain.webp", "alt": "Thick links of an old iron chain, covered in orange and brown rust.",
    "caption": "Rust is a slow chemical change: iron, oxygen and water make a new substance. On a chain left outside, it builds up over months and years.",
    "credit": {"text": "Very rusty chain. W.carter, CC0.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Very_rusty_chain.jpg", "sourceLabel": "From Wikimedia Commons"}}
hind = {"type": "image", "src": "/media/chemistry/m4/hindenburg.webp", "alt": "Black and white photo of a huge airship bursting into flames above a landing field at night.",
    "caption": "The airship Hindenburg was filled with hydrogen. For days the hydrogen sat inside the ship, surrounded by the oxygen in the air, without reacting. On May 6, 1937, at Lakehurst, New Jersey, a spark set it off, and the ship burned in less than a minute. Thirty six people died. Most airships after it used helium, which does not burn.",
    "credit": {"text": "Hindenburg burning, 1937. Gus Pasquerella, U.S. Navy, public domain.", "sourceUrl": "https://commons.wikimedia.org/wiki/File:Hindenburg_burning.jpg", "sourceLabel": "From Wikimedia Commons"}}
if has(chain["src"]): insert_after(lambda b: b is ex, chain)
if has(hind["src"]): insert_after(lambda b: b["type"] == "paragraph" and b["text"].startswith("In Module 2 you learned"), hind)

s = json.dumps(d, ensure_ascii=False, indent=2)
for bad in ["—", "–", "--"]: assert bad not in s, bad
assert not re.search(r"\bstudent", s, re.I)
open(P, "w").write(s)
print("images:", has(chain["src"]), has(hind["src"]))
