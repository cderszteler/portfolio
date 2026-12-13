"""
Cuts the textures for the brook out of the two riverside paintings, so the
brook in the page margins is painted in the same hand as the scenes.

    python3 scripts/brook-textures.py

Writes public/scene/brook/*.webp and src/components/river/atlas.ts.

* water, shallows, meadow: seamless strips stitched from patches of the
  paintings (image quilting), running along x so they can flow.
* sprites: mossy rocks, flower clumps and the paper boat, for day and night.
  The night painting is the same scene by moonlight, so each sprite is cut
  from both at the same place and shares one alpha mask.
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/scene/brook'
ATLAS_TS = ROOT / 'src/components/river/atlas.ts'
rng = np.random.default_rng(7)


def load(path):
  return np.asarray(Image.open(ROOT / path).convert('RGB'), dtype=np.float32) / 255


DAY = load('public/scene/river@2x.webp')
NIGHT_FULL = load('public/scene/river-sky-night@2x.webp')
# The night painting has more sky above; this lines its riverside up with the day one.
NY, NX = 2325, -1
NIGHT = np.zeros_like(DAY)
NIGHT[:, 1:] = NIGHT_FULL[NY:NY + DAY.shape[0], 0:DAY.shape[1] - 1]
HERO_DAY = load('public/scene/day.webp')
HERO_NIGHT = load('public/scene/night.webp')


def crop(img, box):
  x0, y0, x1, y1 = box
  return img[y0:y1, x0:x1]


# --- Seamless tiles --------------------------------------------------------

def seam(err):
  """Cheapest top-to-bottom path through an error map (h x w); returns x per row."""
  h, w = err.shape
  cost = err.copy()
  for y in range(1, h):
    left = np.r_[np.inf, cost[y - 1, :-1]]
    right = np.r_[cost[y - 1, 1:], np.inf]
    cost[y] += np.minimum(np.minimum(left, cost[y - 1]), right)
  path = np.zeros(h, dtype=int)
  path[-1] = int(np.argmin(cost[-1]))
  for y in range(h - 2, -1, -1):
    x = path[y + 1]
    lo, hi = max(0, x - 1), min(w, x + 2)
    path[y] = lo + int(np.argmin(cost[y, lo:hi]))
  return path


def cut(old, new, soft=2.5):
  """How much of `new` to take across a vertical overlap (h x o): 0 left of the cheapest seam, 1 right of it."""
  err = ((old - new) ** 2).sum(axis=2)
  # A light blur, so the seam slips between whole brush strokes rather than single pixels.
  err = (err + np.roll(err, 1, 0) + np.roll(err, -1, 0) + np.roll(err, 1, 1) + np.roll(err, -1, 1)) / 5
  path = seam(err)
  xs = np.arange(old.shape[1])[None, :]
  return np.clip((xs - path[:, None] + soft) / (2 * soft), 0, 1)


def quilt(samples, width, height, patch=96, overlap=28, tol=.1, step=4):
  """
  A tile that repeats seamlessly both ways, stitched from square patches of the
  samples along their least visible seams (image quilting). Each sample is a
  list of aligned layers (say day and night); every layer gets the same patches
  and seams, so they stay in register.
  """
  layers = len(samples[0])
  candidates = [(i, x, y) for i, sample in enumerate(samples)
                for y in range(0, sample[0].shape[0] - patch + 1, step)
                for x in range(0, sample[0].shape[1] - patch + 1, step)]
  def piece(c, layer):
    i, x, y = c
    return samples[i][layer][y:y + patch, x:x + patch]
  # Match on a half-size copy; it picks the same patches for a fraction of the work.
  small = lambda a: a[::2, ::2]
  o2 = overlap // 2
  left = np.stack([small(piece(c, 0))[:, :o2] for c in candidates])
  top = np.stack([small(piece(c, 0))[:o2, :] for c in candidates])
  stride = patch - overlap
  nx, ny = math.ceil(width / stride) + 1, math.ceil(height / stride) + 1
  W, H = nx * stride + overlap, ny * stride + overlap
  out = np.zeros((layers, H, W, 3), np.float32)
  for j in range(ny):
    for i in range(nx):
      x, y = i * stride, j * stride
      err = np.zeros(len(candidates), np.float32)
      if i:
        err += ((left - small(out[0, y:y + patch, x:x + overlap])[None]) ** 2).mean(axis=(1, 2, 3))
      if j:
        err += ((top - small(out[0, y:y + overlap, x:x + patch])[None]) ** 2).mean(axis=(1, 2, 3))
      pool = np.flatnonzero(err <= err.min() * (1 + tol) + 1e-7)
      pick = candidates[pool[rng.integers(len(pool))]]
      take = np.ones((patch, patch), np.float32)
      new0 = piece(pick, 0)
      if i:
        take[:, :overlap] = np.minimum(take[:, :overlap], cut(out[0, y:y + patch, x:x + overlap], new0[:, :overlap]))
      if j:
        t = cut(out[0, y:y + overlap, x:x + patch].transpose(1, 0, 2), new0[:overlap].transpose(1, 0, 2)).T
        take[:overlap] = np.minimum(take[:overlap], t)
      for layer in range(layers):
        region = out[layer, y:y + patch, x:x + patch]
        region[:] = region * (1 - take[..., None]) + piece(pick, layer) * take[..., None]
  # Fold the spare edge back over the start, along a seam, so the tile wraps both ways.
  tile = out[:, :height + overlap, :width + overlap]
  t = cut(tile[0, :, width:width + overlap], tile[0, :, :overlap])
  tile[:, :, :overlap] = tile[:, :, width:width + overlap] * (1 - t[..., None]) + tile[:, :, :overlap] * t[..., None]
  t = cut(tile[0, height:height + overlap, :].transpose(1, 0, 2), tile[0, :overlap, :].transpose(1, 0, 2)).T
  tile[:, :overlap] = tile[:, height:height + overlap] * (1 - t[..., None]) + tile[:, :overlap] * t[..., None]
  return [tile[layer, :height, :width] for layer in range(layers)]


def blur(a, r):
  """A soft box blur (three passes), along both axes, edges clamped."""
  for _ in range(3):
    for axis in (0, 1):
      pad = [(0, 0)] * a.ndim
      pad[axis] = (r + 1, r)
      c = np.cumsum(np.pad(a, pad, mode='edge'), axis=axis, dtype=np.float64)
      a = ((np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis) - np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)) / (2 * r + 1)).astype(np.float32)
  return a


def flatten(a, r=28, keep=.25):
  """Even out the light across a sample (the far water is paler than the near), keeping its brushwork."""
  low = blur(a, r)
  return np.clip(a - low * (1 - keep) + low.mean(axis=(0, 1)) * (1 - keep), 0, 1)


def moonlit(day):
  """The day water by moonlight: same brushwork, mapped onto the night painting's blues."""
  lum = day @ np.array([.3, .55, .15], np.float32)
  lo, hi = np.percentile(lum, 2), np.percentile(lum, 99.5)
  t = np.clip((lum - lo) / (hi - lo), 0, 1) ** 1.25
  stops = np.array([[.012, .035, .11], [.025, .075, .21], [.05, .14, .33], [.11, .23, .45], [.46, .56, .76]], np.float32)
  at = np.array([0, .32, .62, .9, 1], np.float32)
  out = np.stack([np.interp(t, at, stops[:, c]) for c in range(3)], axis=-1)
  # Keep a trace of the warm reflections as faint silver.
  warm = np.clip((day[..., 0] - day[..., 2]) * .8, 0, 1)[..., None]
  return out + warm * np.array([.1, .11, .14], np.float32)


def save(arr, name, quality=88):
  img = Image.fromarray((np.clip(arr, 0, 1) * 255 + .5).astype(np.uint8))
  img.save(OUT / name, 'WEBP', quality=quality, method=6)
  return img


# --- Sprites ---------------------------------------------------------------

def noise2(h, w, scale, seed):
  """Smooth value noise in [0, 1]."""
  r = np.random.default_rng(seed)
  gh, gw = int(h / scale) + 3, int(w / scale) + 3
  grid = Image.fromarray((r.random((gh, gw)) * 255).astype(np.uint8))
  big = grid.resize((int(gw * scale), int(gh * scale)), Image.BICUBIC)
  return np.asarray(big, np.float32)[:h, :w] / 255


def blob(h, w, seed, feather=.28, cx=.5, cy=.55, rx=.48, ry=.46):
  """A soft, ragged patch, for flower clumps cut from the meadow."""
  ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
  d = np.sqrt(((xs / w - cx) / rx) ** 2 + ((ys / h - cy) / ry) ** 2)
  n = noise2(h, w, max(h, w) / 7, seed) * .55 + noise2(h, w, max(h, w) / 19, seed + 1) * .45
  d = d + (n - .5) * .5
  return np.clip((1 - d) / feather, 0, 1) ** 1.4


def stone(h, w, seed, p=2.6, inset=.03, feather=5):
  """A rounded, slightly lumpy outline for a boulder, flatter at the waterline."""
  ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
  u = (xs + .5) / w * 2 - 1
  v = (ys + .5) / h * 2 - 1
  v = np.where(v > 0, v * 1.12, v)
  n = noise2(h, w, max(h, w) / 6, seed)
  r = (np.abs(u) ** p + np.abs(v) ** p) ** (1 / p) + (n - .5) * .08
  edge = (1 - inset - r) * min(h, w) / 2
  return np.clip(edge / feather + .5, 0, 1)


def not_water(rgb):
  """1 where a pixel is rock or moss, 0 where it is the blue (or sun-gilded) water around it."""
  r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
  mx, mn = rgb.max(axis=2), rgb.min(axis=2)
  sat = (mx - mn) / (mx + 1e-4)
  blue = np.clip((b - np.maximum(r, g * .96) - .02) / .08, 0, 1)
  gilded = np.clip((r - b - .3) / .1, 0, 1) * np.clip((sat - .55) / .1, 0, 1) * (g < r * .85)
  return 1 - np.maximum(blue, gilded)


def paper(rgb):
  """1 on the paper of the boat."""
  mx, mn = rgb.max(axis=2), rgb.min(axis=2)
  sat = (mx - mn) / (mx + 1e-4)
  return np.clip((mn - .55) / .12, 0, 1) * np.clip((.32 - sat) / .1, 0, 1)


def refine(alpha, grow=0, blur=1.2):
  img = Image.fromarray((alpha * 255).astype(np.uint8))
  if grow > 0:
    img = img.filter(ImageFilter.MaxFilter(grow * 2 + 1))
  elif grow < 0:
    img = img.filter(ImageFilter.MinFilter(-grow * 2 + 1))
  if blur:
    img = img.filter(ImageFilter.GaussianBlur(blur))
  return np.asarray(img, np.float32) / 255


def connected(alpha, seed, threshold=.5):
  """Only the part of the mask joined to the seed pixel (drops stray highlights on the water)."""
  solid = alpha > threshold
  region = np.zeros_like(solid)
  region[seed] = True
  while True:
    grown = region.copy()
    grown[1:] |= region[:-1]; grown[:-1] |= region[1:]
    grown[:, 1:] |= region[:, :-1]; grown[:, :-1] |= region[:, 1:]
    grown &= solid
    if (grown == region).all():
      return alpha * region
    region = grown


def fill_rows(alpha, threshold=.5):
  """Fill each row between its outermost solid pixels (closes the heart on the boat)."""
  out = alpha.copy()
  for y in range(alpha.shape[0]):
    xs = np.flatnonzero(alpha[y] > threshold)
    if len(xs) > 1:
      out[y, xs[0]:xs[-1] + 1] = np.maximum(out[y, xs[0]:xs[-1] + 1], 1)
  return out


# Boxes are in river@2x pixels: (x0, y0, x1, y1). Anchor is where the sprite meets the ground (0..1).
ROCKS = [
  ('rock-a', (790, 1340, 1134, 1448), 11),
  ('rock-b', (1056, 1454, 1388, 1558), 12),
  ('rock-c', (678, 1294, 840, 1373), 13),
  ('rock-e', (2954, 1234, 3270, 1368), 14),
  ('rock-f', (2531, 1388, 2722, 1453), 15),
  ('rock-g', (2794, 1342, 2886, 1381), 16),
  ('rock-h', (2876, 1306, 2968, 1362), 17),
]
CLUMPS = [
  # river@2x foreground, left and right
  ('clump-a', DAY, NIGHT, (0, 900, 500, 1330), dict(cy=.5, ry=.47)),
  ('clump-b', DAY, NIGHT, (190, 1220, 720, 1586), dict(cy=.52)),
  ('clump-c', DAY, NIGHT, (3480, 1140, 3800, 1400), dict(rx=.5, ry=.5)),
  ('clump-d', DAY, NIGHT, (3650, 990, 3966, 1250), dict(cx=.55)),
  ('clump-e', DAY, NIGHT, (3230, 1350, 3660, 1586), dict(cy=.5)),
  ('clump-f', DAY, NIGHT, (3690, 1300, 3966, 1530), dict(cx=.55)),
  # the hero meadow, which is a little finer
  ('clump-g', HERO_DAY, HERO_NIGHT, (0, 712, 300, 941), dict(cy=.5)),
  ('clump-h', HERO_DAY, HERO_NIGHT, (1380, 760, 1672, 941), dict(cx=.52, cy=.5)),
  ('clump-i', HERO_DAY, HERO_NIGHT, (150, 820, 420, 941), dict(cy=.55, ry=.5)),
]
BOAT = ('boat', (1388, 1136, 1700, 1300))


def build_sprites():
  sprites = []  # (name, day_rgba, night_rgba, anchor_y)
  for name, box, seed in ROCKS:
    day = crop(DAY, box)
    night = crop(NIGHT, box)
    h, w, _ = day.shape
    alpha = stone(h, w, seed) * refine(not_water(day), grow=-1, blur=1.5)
    alpha = refine(alpha, blur=1)
    sprites.append((name, day, night, alpha, .8))
  for name, src_day, src_night, box, shape in CLUMPS:
    day = crop(src_day, box)
    night = crop(src_night, box)
    h, w, _ = day.shape
    alpha = blob(h, w, sum(map(ord, name)), **shape)
    sprites.append((name, day, night, alpha, .78))
  name, box = BOAT
  day = crop(DAY, box)
  night = crop(NIGHT, box)
  alpha = paper(day)
  # The hull ends at the waterline; below it is only the reflection.
  h = alpha.shape[0]
  rows = np.flatnonzero(alpha.max(axis=1) > .5)
  bottom = rows[-1]
  alpha = fill_rows(connected(refine(alpha, grow=1, blur=0), (h * 2 // 3, alpha.shape[1] // 2)))
  alpha[bottom + 2:] = 0
  alpha = refine(alpha, grow=-1, blur=1)
  sprites.append((name, day, night, alpha, (bottom - rows[0]) / h * .5 + rows[0] / h))
  return sprites


def pack(sprites, scales, size=1024, pad=6):
  """Shelf-pack the sprites (scaled) into one square sheet."""
  placed = []
  x = y = shelf = 0
  order = sorted(range(len(sprites)), key=lambda i: -sprites[i][1].shape[0] * scales[sprites[i][0]])
  for i in order:
    name, day, night, alpha, anchor = sprites[i]
    k = scales[name]
    h, w = int(day.shape[0] * k), int(day.shape[1] * k)
    if x + w + pad > size:
      x, y, shelf = 0, y + shelf + pad, 0
    placed.append((i, x, y, w, h))
    x += w + pad
    shelf = max(shelf, h)
  height = y + shelf
  height = 1 << int(math.ceil(math.log2(height)))
  sheets = [np.zeros((height, size, 4), np.float32) for _ in range(2)]
  rects = {}
  for i, x, y, w, h in placed:
    name, day, night, alpha, anchor = sprites[i]
    for sheet, rgb in zip(sheets, (day, night)):
      rgba = np.dstack([rgb, alpha])
      img = Image.fromarray((np.clip(rgba, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA').resize((w, h), Image.LANCZOS)
      sheet[y:y + h, x:x + w] = np.asarray(img, np.float32) / 255
    rects[name] = dict(x=x, y=y, w=w, h=h, anchor=round(float(anchor), 3))
  return sheets, rects, (size, height)


def main():
  OUT.mkdir(parents=True, exist_ok=True)

  # Open water: the calm reach right of the boat, above the sparkles (they are drawn live instead).
  water = [[flatten(crop(DAY, (1990, 1056, 2510, 1250)))], [flatten(crop(DAY, (2060, 1250, 2520, 1400)))]]
  (wd,) = quilt(water, 768, 768, patch=112, overlap=32)
  save(wd, 'water-day.webp')
  save(moonlit(wd), 'water-night.webp')

  # Shallows: clear water over pebbles, right at the bottom of the painting.
  shallows = [[crop(DAY, b), crop(NIGHT, b)] for b in [(1400, 1462, 2520, 1586)]]
  sd, sn = quilt(shallows, 512, 512, patch=110, overlap=30)
  save(sd, 'shallows-day.webp')
  save(sn, 'shallows-night.webp')

  # Meadow: the hillside grass with its small flowers, either side of the path.
  meadow = [[flatten(crop(HERO_DAY, b), 20, .4), flatten(crop(HERO_NIGHT, b), 20, .4)] for b in [(430, 800, 900, 941), (1150, 772, 1520, 870)]]
  md, mn = quilt(meadow, 512, 512, patch=72, overlap=22)
  save(md, 'meadow-day.webp')
  save(mn, 'meadow-night.webp')

  sprites = build_sprites()
  scales = {s[0]: .34 for s in sprites}
  for name in ('clump-g', 'clump-h', 'clump-i'):
    scales[name] = .62
  scales['boat'] = .5
  sheets, rects, (w, h) = pack(sprites, scales)
  for sheet, theme in zip(sheets, ('day', 'night')):
    img = Image.fromarray((np.clip(sheet, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')
    img.save(OUT / f'sprites-{theme}.webp', 'WEBP', quality=90, method=6)

  ATLAS_TS.write_text(
    '// Generated by scripts/brook-textures.py; do not edit by hand.\n'
    'export type Sprite = { x: number, y: number, w: number, h: number, anchor: number }\n\n'
    f'export const SHEET = {{ w: {w}, h: {h} }}\n\n'
    f'export const SPRITES = {json.dumps(rects, indent=2)} as const satisfies Record<string, Sprite>\n\n'
    'export type SpriteName = keyof typeof SPRITES\n'
  )
  print('sheet', w, h)
  for name, r in rects.items():
    print(name, r)


if __name__ == '__main__':
  main()
