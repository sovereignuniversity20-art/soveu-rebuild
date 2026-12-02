# Servier Medical Art figures

How the Module 2 figures were made from Hero's SMART decks (CC BY 4.0, credit required).

1. Unzip a deck (for example `SMART-Nervous-system.pptx`) to a folder.
2. In `strip_slides.py`, set `KEEP` to the slide numbers and the art group names to keep
   (list them with any OOXML viewer; labels and leader lines are separate shapes).
3. `render.sh NAME "27:FEF6F2=91603B,..." "29/0:FEF6F2=91603B"` copies the deck, removes
   titles, labels and slide backgrounds, recolors skin, and renders a PDF with LibreOffice.
   `N/G:` limits a recolor to kept group G on slide N.
4. `pdftoppm -r 400 -png NAME.pdf f`, trim the white border, resize to 1200 px wide, save as WebP.

Skin brown is `#91603B` with `#7E5232` / `#7A4E2F` for shading, matching the brown body color in the apps.
Credit every figure as "Adapted from Servier Medical Art, licensed under CC BY 4.0" and note the change.
