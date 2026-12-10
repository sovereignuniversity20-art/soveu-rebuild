# Parallax layer template (version 1, 2026-12-10)

Hero's decision: for this version, every parallax layer comes from **one locked prompt and camera template**. Hero generates each layer; Claude cuts it out and assembles the scene. **Next version:** render the layers from 3D models (ties into the 3D campus plan), so camera and light match exactly.

## Why one template

A parallax scene only works when every layer looks like it was photographed by the same camera, at the same time of night, in the same light. If one layer has a different angle or light, the illusion breaks. So nothing in the template below changes between layers except the **subject line**.

## The camera (never changes)

- **View:** straight-on front elevation, camera level with the subject's middle, no tilt, no three-quarter angle. Parallax layers slide sideways and up and down, so straight-on views stack cleanly.
- **Lens:** 50 mm equivalent, no wide-angle distortion, no fisheye.
- **Framing:** the whole subject in frame with a margin on every side. Nothing cropped.
- **Aspect ratio:** 16:9, the largest size available.

## The light (never changes)

- **Key light:** cool moonlight from the **upper left**, about 45 degrees.
- **Fill:** warm lamp glow from below and inside doorways, gold (#e8c879).
- **Time:** night under a clear starry sky, the SoveU Campus mood.
- **Shadows:** soft, falling down and to the right.

## The look (never changes)

- Cyber-cosmic imaginative realism: photographic, like **architectural model photography**, with real materials. Not painterly, not illustrated, no glossy AI sheen.
- Materials: sun-dried mud brick, sandstone, cedar, bronze studs, palm wood, woven cloth.
- Palette: deep indigo #1e1b4b, gold #d4a574, warm sand #f5e6d3, deep brown #3d2914.
- **No** text, letters, logos, people, signatures or watermarks (we add those in code).

## Background (for cutting out)

Every subject is alone on a **flat pure black background**, nothing behind it, no floor and no horizon, so it can be cut out cleanly. Glowing things (light, haze, fire) also go on black, because black drops out cleanly with the screen blend.

## The prompt

Replace only the words in [brackets].

```
[SUBJECT], straight-on front elevation, camera level with the middle of the subject, 50mm lens, no perspective distortion, entire subject in frame with margin, isolated on a flat pure black background, no floor, no horizon, night, cool moonlight from upper left at 45 degrees, warm gold lamp glow from below and from doorways, soft shadows falling down and right, architectural model photography, photographic real materials, sun-dried mud brick, sandstone, cedar, bronze, palm wood, deep indigo, gold, warm sand and deep brown palette, cyber-cosmic imaginative realism, no text, no letters, no logos, no people
```

**Midjourney settings for every layer:** `--ar 16:9 --style raw --stylize 50 --no text, letters, people, floor, horizon, painting`. Once the first layer looks right, use it as the style reference for every other layer (`--sref` with that image) and keep the same `--seed`, so the set stays consistent.

## Layers needed for the Arrival scene

Already have: stars and planets (NASA), the campus (drawn in code from photos), the SoveU seal.

1. **Gate pylon** (one; Claude mirrors it for the other side). Subject: `a single tall Kemetic temple pylon tower of sandstone with sloping walls, a cavetto cornice, torus moulding on the edges, and two recessed flagpole niches, inspired by the pylons of Ancient Kemet`.
2. **Gate door leaf** (one; mirrored). Subject: `a single tall cedar temple door leaf with horizontal bronze bands and rows of round bronze studs`.
3. **Cloud bank** for the descent. Subject: `a long soft bank of night clouds lit gold from below`.
4. **Foreground wipe**, passing close to the camera. Subject: `a single large palm frond silhouette`.
5. **Inner courtyard glow**, seen through the open doors. Subject: `a warm glowing courtyard of mud brick columns seen through a doorway, lamp light, dust in the air`.

Send them as PNG or JPG. Claude cuts each one out, matches its scale, and places it on its layer.
