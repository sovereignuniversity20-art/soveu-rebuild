"""Magazine skin for a module's blocks (2027-01-01): the first picture becomes the cover, every picture goes edge to edge,
phase heads become section openers and lone bold lines become pull quotes. DRAFT copy for Hero's approval."""
import re


def magazine(blocks, issue, title):
    out, first = [], True
    meta = next((b for b in blocks if b["type"] == "meta"), {})
    for b in blocks:
        b = dict(b)
        if b["type"] == "parallaxcover":
            if first:
                first = False
                b.update({"cover": True, "masthead": "Sovereign University", "issue": issue, "title": title,
                          "tagline": meta.get("realWorld", ""),
                          "coverLines": [meta.get("minutes", "").split(".")[0]] + list(meta.get("softSkills", []))[:2]})
            else:
                b["bleed"] = True
        elif b["type"] == "phase":
            b["mag"] = True
        elif b["type"] == "paragraph":
            m = re.fullmatch(r"\*\*(.+?)\*\*", b["text"].strip())
            if m:
                b = {"type": "pullquote", "text": m.group(1)}
        out.append(b)
    return out
