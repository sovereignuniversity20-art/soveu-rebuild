"""Magazine skin for a module's blocks (2027-01-01): the first picture becomes the cover, every picture goes edge to edge,
phase heads become section openers and lone bold lines become pull quotes. DRAFT copy for Hero's approval."""
import re


def magazine(blocks, issue, title):
    out, first = [], True
    blocks = list(blocks)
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
        elif b["type"] in ("flipcards", "orderreveal", "quiz", "choicepoll"):
            b["mag"] = True
        elif b["type"] == "phase":
            b["mag"] = True
        elif b["type"] == "paragraph":
            m = re.fullmatch(r"\*\*(.+?)\*\*", b["text"].strip())
            if m:
                b = {"type": "pullquote", "text": m.group(1)}
        out.append(b)
    # a paragraph right after a picture moves onto the picture's lower edge
    merged, i = [], 0
    while i < len(out):
        b = out[i]
        nxt = out[i + 1] if i + 1 < len(out) else None
        if b["type"] == "parallaxcover" and b.get("bleed") and nxt and nxt["type"] == "paragraph":
            b = dict(b, overlay=nxt["text"])
            i += 1
        merged.append(b)
        i += 1
    return merged
