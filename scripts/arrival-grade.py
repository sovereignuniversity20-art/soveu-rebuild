"""Colour-correct and cut out the five Arrival layers so they read as one set.

Anchor: the pylon (warm sandstone, deep indigo cornice). Every other layer is
balanced to the pylon's mid-tone colour, black is set to true black, and
shadows get a faint indigo lift so the night light matches.
"""
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

SRC, OUT = sys.argv[1], sys.argv[2]

# Pylon subject mean, measured: the warm sand every layer is matched to.
ANCHOR = np.array([115.4, 83.3, 53.8])
ANCHOR_CHROMA = ANCHOR / ANCHOR.mean()
INDIGO = np.array([30, 27, 75]) / 255.0  # #1e1b4b
GOLD = np.array([232, 200, 121]) / 255.0  # #e8c879


def load(name):
    return np.asarray(Image.open(f'{SRC}/{name}').convert('RGB')).astype(np.float32) / 255.0


def lum(a):
    return a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)


def balance_to_anchor(a, mask, strength=1.0):
    """Per-channel gain so the subject's mid-tone colour matches the pylon."""
    m = a[mask].mean(0)
    chroma = m / m.mean()
    gain = (ANCHOR_CHROMA / chroma) ** strength
    return np.clip(a * gain, 0, 1)


def levels(a, black=0.02, white=0.98, gamma=1.0):
    a = np.clip((a - black) / (white - black), 0, 1)
    return a ** (1 / gamma)


def night_grade(a, shadow=0.10, glow=0.06):
    """Indigo in the shadows, a touch of lamp gold in the highlights."""
    L = lum(a)[..., None]
    sh = (1 - L) ** 3 * shadow
    hi = np.clip((L - 0.6) / 0.4, 0, 1) ** 2 * glow
    a = a * (1 - sh) + INDIGO * sh * (L > 0.03)
    a = a * (1 - hi) + GOLD * hi
    return np.clip(a, 0, 1)


def edge_background(a, thresh):
    """Flood fill near-black (or near-white) from the image border."""
    h, w = a.shape[:2]
    cand = thresh(a)
    bg = np.zeros((h, w), bool)
    q = deque()
    for x in range(w):
        for y in (0, h - 1):
            if cand[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if cand[y, x] and not bg[y, x]:
                bg[y, x] = True
                q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and cand[ny, nx] and not bg[ny, nx]:
                bg[ny, nx] = True
                q.append((ny, nx))
    return bg


def soft_alpha(bg, feather=1.2):
    m = Image.fromarray(((~bg) * 255).astype(np.uint8))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(feather))).astype(np.float32) / 255.0


def save_rgba(rgb, alpha, name, width):
    im = Image.fromarray((np.dstack([rgb, alpha]) * 255).astype(np.uint8), 'RGBA')
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=88, method=6)
    im.save(f'{OUT}/{name}.png')
    return im


def save_rgb(rgb, name, width):
    im = Image.fromarray((rgb * 255).astype(np.uint8), 'RGB')
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(f'{OUT}/{name}.webp', quality=88, method=6)
    im.save(f'{OUT}/{name}.png')
    return im


def shrink(a, width):
    im = Image.fromarray((a * 255).astype(np.uint8))
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    return np.asarray(im).astype(np.float32) / 255.0


# 1. Pylon (the anchor): crop off the floor strip, true black, gentle night grade.
a = shrink(load('pylon.png'), 2600)
h = a.shape[0]
a = a[: int(h * (1352 / 1444))]  # cut just below the steps, removes the floor strip
a = levels(a, black=0.015, white=0.97)
a = night_grade(a, shadow=0.08, glow=0.04)
bg = edge_background(a, lambda x: lum(x) < 0.045)
save_rgba(a, soft_alpha(bg), 'gate-pylon', 2600)

# 2. Courtyard glow: crop the lit opening only, balance to the anchor, keep it warmest.
a = load('courtyard.jpg')
H, W = a.shape[:2]
a = a[int(H * 335 / 1444): int(H * 1330 / 1444), int(W * 838 / 2576): int(W * 1748 / 2576)]
a = balance_to_anchor(a, lum(a) > 0.15, strength=0.6)
a = levels(a, black=0.03, white=0.99, gamma=0.95)
a = night_grade(a, shadow=0.12, glow=0.05)
save_rgb(a, 'courtyard-glow', 1600)

# 3. Cloud bank: denoise, balance, indigo underside of the moonlit tops, gold from below.
im = Image.open(f'{SRC}/cloud.png').convert('RGB').filter(ImageFilter.MedianFilter(3))
a = np.asarray(im).astype(np.float32) / 255.0
L0 = lum(a)[..., None]
a = a * 0.35 + L0 * 0.65  # pull saturation down to a neutral cloud
a = levels(a, black=0.05, white=0.97, gamma=0.9)
L = lum(a)[..., None]
cool = np.array([0.86, 0.86, 0.96])  # moonlit tops, faint indigo
warm = np.array([1.05, 0.80, 0.45])   # lamp gold from below
rows = np.where((lum(a) > 0.15).any(1))[0]  # the cloud's own top and bottom
top, bot = rows.min(), rows.max()
yy = ((np.arange(a.shape[0]) - top) / max(bot - top, 1))[:, None, None]
under = np.clip((yy - 0.35) / 0.45, 0, 1) ** 1.2  # lower half of the frame takes the gold
a = a * (cool * (1 - under) + warm * under)
a = night_grade(a, shadow=0.2, glow=0.0)
save_rgb(a, 'cloud-bank', 1456)  # black background: placed with screen blend
alpha = np.clip(lum(a) / 0.35, 0, 1) ** 0.8  # alpha copy for normal blending
save_rgba(np.clip(a / np.maximum(alpha[..., None], 1e-3), 0, 1), alpha, 'cloud-bank-alpha', 1456)

# 4. Palm frond: key out the pale background, push the frond to deep brown silhouette.
a = shrink(load('palm.png'), 2400)
bgc = np.median(a[:40, :40].reshape(-1, 3), 0)
dist = np.linalg.norm(a - bgc, axis=2)
bg = edge_background(a, lambda x: np.linalg.norm(x - bgc, axis=2) < 0.16)
alpha = soft_alpha(bg, 0.8) * np.clip((dist - 0.08) / 0.12, 0, 1)
BROWN = np.array([61, 41, 20]) / 255.0  # #3d2914
L = lum(a)[..., None]
t = np.clip(L / 0.55, 0, 1)  # keep the frond's own light and dark
rgb = BROWN * (0.25 + 0.75 * t) * 0.8
rim = np.clip((L - 0.45) / 0.3, 0, 1) * 0.5  # bronze edge where it caught light
rgb = rgb * (1 - rim) + np.array([0.62, 0.47, 0.26]) * rim
save_rgba(np.clip(rgb, 0, 1), alpha, 'palm-frond', 2400)

# 5. Door leaf: crop the banded centre leaf, balance cedar to the anchor, a touch darker.
a = load('door.png')
H, W = a.shape[:2]
a = a[int(H * 592 / 1444): int(H * 1424 / 1444), int(W * 1088 / 2576): int(W * 1414 / 2576)]
a = balance_to_anchor(a, lum(a) > 0.15, strength=0.9)
a = levels(a, black=0.03, white=1.0, gamma=1.0)
studs = np.clip((lum(a) - 0.55) / 0.3, 0, 1)[..., None]  # keep bronze studs bright
a = a * (0.42 + 0.58 * studs)
a = night_grade(a, shadow=0.15, glow=0.03)
save_rgb(a, 'door-leaf', 900)
print('done')
