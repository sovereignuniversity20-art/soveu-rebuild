"""Set the real Taharqa reliefs into the gate.

- Cornice: the AI's invented glyph bars are painted out with the cornice's own
  blue, then Taharqa's real cartouche (Anthony Huan, CC BY-SA 2.0) is set in
  gold at every other slot, the way temple cornices repeat the king's name.
- Lintel over the door: same treatment, three small cartouches.
- Door jambs: the invented gods are replaced with real scenes from the Kawa
  shrine (Anthony Huan, CC BY-SA 2.0): Taharqa offering on the left, the
  goddess Mut on the right, each over a column of real inscription, both
  facing the doorway. Colour is matched to the stone they replace.
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

A = '/home/claude/arrival-assets'
gate = Image.open(f'{A}/out/gate-pylon.png').convert('RGBA')
G = np.asarray(gate).astype(np.float32)
rgb, alpha = G[..., :3].copy(), G[..., 3:]
huan = Image.open(f'{A}/reliefs/huan.jpg').convert('RGB')
cart = Image.open(f'{A}/reliefs/cartouche.jpg').convert('RGB')


def paint_out(x0, x1, y0, y1, src_dx):
    """Replace a slot with the strip of plain cornice beside it."""
    w = x1 - x0
    rgb[y0:y1, x0:x1] = rgb[y0:y1, x0 + src_dx: x0 + src_dx + w]


def feather_mask(w, h, radius, blur=1.5):
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).rounded_rectangle([1, 1, w - 2, h - 2], radius=radius, fill=255)
    return np.asarray(m.filter(ImageFilter.GaussianBlur(blur))).astype(np.float32)[..., None] / 255.0


def gold_cartouche(h):
    """The real cartouche, recast as gilded relief on the blue cornice."""
    w = round(h * cart.width / cart.height)
    c = np.asarray(cart.resize((w, h), Image.LANCZOS)).astype(np.float32) / 255.0
    L = c @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    L = (L - np.percentile(L, 2)) / (np.percentile(L, 98) - np.percentile(L, 2))
    L = np.clip(L, 0, 1)[..., None]
    dark, light = np.array([70, 48, 18.0]), np.array([240, 206, 130.0])
    return dark + (light - dark) * L ** 0.9, feather_mask(w, h, w // 2)


def place(img, mask, cx, cy, light=None):
    h, w = img.shape[:2]
    x0, y0 = int(cx - w / 2), int(cy - h / 2)
    region = rgb[y0:y0 + h, x0:x0 + w]
    if light is not None:
        # the cornice's own light falls across the gilding
        L = region @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
        img = img * np.clip(L / light, 0.45, 1.25)[..., None] * 0.62
    rgb[y0:y0 + h, x0:x0 + w] = region * (1 - mask) + img * mask


def match_stats(src, ref):
    """Reinhard colour transfer: the relief takes on the lit stone it replaces."""
    s = src.reshape(-1, 3)
    r = ref.reshape(-1, 3)
    out = (src - s.mean(0)) / (s.std(0) + 1e-6) * r.std(0) * 0.9 + r.mean(0)
    return np.clip(out, 0, 255)


# 1. Cornice: 13 invented glyph bars, about 24 px wide, y 236-374.
SLOTS = [668, 772, 877, 980, 1087, 1192, 1298, 1403, 1510, 1615, 1722, 1830, 1935]
for x in SLOTS:
    paint_out(x - 17, x + 17, 232, 380, 40)
gc, gm = gold_cartouche(126)
band_L = (rgb[240:370, 600:2000] @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)).mean()
for x in SLOTS[::2]:
    place(gc, gm, x, 306, light=band_L)

# 2. Lintel over the door: 8 small bars across x 1160-1450, y 790-842.
for x in range(1160, 1452, 30):
    pass
band = rgb[790:842, 1132:1480].copy()
# rebuild the band from its own plainest columns so the bars disappear
cols = band.reshape(band.shape[0], band.shape[1], 3)
gold_cols = (cols[..., 0] - cols[..., 2] > 50).mean(0) > 0.25
plain = np.where(~gold_cols)[0]
for i in np.where(gold_cols)[0]:
    j = plain[np.argmin(np.abs(plain - i) + (np.abs(plain - i) < 6) * 999)]
    cols[:, i] = cols[:, j]
rgb[790:842, 1132:1480] = cols
sc, sm = gold_cartouche(46)
lint_L = (rgb[792:840, 1140:1470] @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)).mean()
for x in (1200, 1305, 1410):
    place(sc, sm, x, 816, light=lint_L)


# 3. Door jambs: figure over an inscription column, sized to each panel.
def jamb(x0, x1, y0, y1, fig_box, col_box):
    w, h = x1 - x0, y1 - y0
    ref = rgb[y0:y1, x0:x1].copy()
    fig = huan.crop(fig_box)
    fh = round(w * fig.height / fig.width)
    fig = np.asarray(fig.resize((w, fh), Image.LANCZOS)).astype(np.float32)
    col = huan.crop(col_box)
    ch = h - fh
    cw = round(ch * col.width / col.height)
    col = np.asarray(col.resize((min(cw, w), ch), Image.LANCZOS)).astype(np.float32)
    stone = np.asarray(huan.crop((560, 640, 700, 760)).resize((w, ch), Image.LANCZOS)).astype(np.float32)
    lower = stone.copy()
    cx = (w - col.shape[1]) // 2
    lower[:, cx:cx + col.shape[1]] = col
    panel = np.concatenate([fig, lower], 0)[:h]
    panel = match_stats(panel, ref)
    m = feather_mask(w, h, 2, 1.0)
    rgb[y0:y1, x0:x1] = ref * (1 - m) + panel * m


jamb(1138, 1205, 932, 1256, (0, 440, 540, 1480), (420, 780, 545, 1250))  # Taharqa, facing the door
jamb(1402, 1469, 932, 1256, (1385, 430, 1765, 1265), (1880, 250, 1995, 470))  # Mut, facing the door

# open the doorway so the courtyard shows through when the doors swing
alpha[930:1332, 1213:1397] = 0
out = Image.fromarray(np.dstack([rgb, alpha]).clip(0, 255).astype(np.uint8), 'RGBA')
out.save(f'{A}/out/gate-pylon-reliefs.png')
out.save(f'{A}/out/gate-pylon-reliefs.webp', quality=88, method=6)
out.convert('RGB').crop((450, 200, 2150, 1364)).save('/tmp/reliefs_check.png')
out.convert('RGB').crop((1080, 740, 1520, 1300)).resize((660, 840)).save('/tmp/reliefs_door.png')
print('ok')
