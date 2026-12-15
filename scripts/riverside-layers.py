"""
Cuts the near banks out of the riverside painting as two masks, so the page
can move them as planes of their own (like the hero's meadow) while the far
shore and the water stay behind.

    python3 scripts/riverside-layers.py [--preview out.png]

Writes public/scene/river-near-left.webp and river-near-right.webp: white with
the bank in the alpha channel, in the day painting's frame (river.webp). The
night painting is the same scene, lower in a square frame; the CSS places the
same masks there.

A bank is whatever inside a loose outline is neither sky nor open water. The
page only ever scales a bank up from its outer corner, so it always covers its
own copy in the painting behind and no clean plate is needed.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public/scene'

# Outlines in river.webp pixels (1983 x 793), loose: the colours inside decide the edge.
LEFT = [(0, 150), (120, 150), (270, 230), (335, 330), (350, 420), (335, 470), (310, 520), (345, 600),
        (420, 636), (560, 645), (720, 680), (760, 740), (740, 793), (0, 793)]
RIGHT = [(1983, 0), (1615, 0), (1585, 110), (1615, 250), (1660, 330), (1700, 400), (1700, 470),
         (1610, 560), (1540, 640), (1420, 655), (1300, 690), (1240, 730), (1225, 793), (1983, 793)]
# Where the river meets the far shore; above it are the town, the hills and the sky.
SHORE = 458


def load(name):
  return np.asarray(Image.open(ROOT / 'public/scene' / name).convert('RGB'), np.float32) / 255


def polygon(points, size):
  img = Image.new('L', size, 0)
  ImageDraw.Draw(img).polygon(points, fill=255)
  return np.asarray(img, np.float32) / 255


def features(rgb):
  r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
  mx, mn = rgb.max(axis=2), rgb.min(axis=2)
  sat = (mx - mn) / (mx + 1e-4)
  lum = r * .3 + g * .55 + b * .15
  h, w = lum.shape
  y, x = np.mgrid[0:h, 0:w]
  f = dict(x=x, y=y, lum=lum, sat=sat)
  f['green'] = (g > b + .06) & (g > r * .78) & (sat > .28)
  # Ears of grass and young leaves; the peach clouds behind them are paler.
  f['golden'] = (r > g) & (g > b) & (r - b > .28) & (sat > .5) & (lum < .8)
  f['poppy'] = (r > .55) & (r > g * 1.5) & (r > b * 1.5)
  f['corn'] = (b > r + .18) & (b > g + .1) & (sat > .55)
  f['pink'] = (r > .7) & (b > g + .03) & (r > g + .12)
  f['branch'] = (lum < .4) & (r >= b)
  f['white'] = (lum > .8) & (sat < .2)
  # Open water: blue, gilded by the low sun, or the pale reflection of a cloud.
  f['water'] = (b > np.maximum(r, g) + .02) | ((r > .75) & (r - b > .3) & (g < r * .92) & (g > b + .1)) | ((lum > .7) & (sat < .32))
  return f


def left_bank(f):
  above = f['y'] < SHORE
  # The far shore's trees show between the blades on the right of the bank.
  town = (f['x'] > 160) & (f['y'] > 368)
  upper = ((f['green'] | f['golden'] | f['branch']) & ~town) | f['poppy']
  # Where blades reach out over the water, only the blades and flowers themselves.
  reach = (f['x'] > 290) & (f['y'] < 640)
  bold = f['poppy'] | (f['green'] & (f['sat'] > .45)) | f['golden']
  lower = np.where(reach, bold, ~f['water'] | f['white'] & (f['x'] < 300))
  return np.where(above, upper, lower)


def right_bank(f):
  above = f['y'] < 470
  # Left of the trunk the blossoms hang in front of the far woods: keep them, not the woods.
  woods = f['x'] < 1830
  upper = np.where(woods, f['pink'] | f['branch'] | f['golden'],
                   f['green'] | f['golden'] | f['pink'] | f['branch'] | f['poppy'])
  reach = (f['x'] < 1760) & (f['y'] < 560)
  bold = f['poppy'] | f['pink'] | (f['green'] & (f['sat'] > .45)) | f['golden']
  lower = np.where(reach, bold, ~f['water'] | f['white'] & (f['x'] > 1640))
  return np.where(above, upper, lower)


def morph(mask, size, grow):
  img = Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8))
  img = img.filter(ImageFilter.MaxFilter(size) if grow else ImageFilter.MinFilter(size))
  return np.asarray(img, np.float32) / 255


def bank(rgb, outline, rule):
  h, w, _ = rgb.shape
  zone = polygon(outline, (w, h))
  solid = rule(features(rgb)).astype(np.float32) * zone
  # Close the gaps between blades and blossoms, then drop specks of glitter.
  solid = morph(morph(solid, 5, True), 5, False)
  solid = morph(morph(solid, 3, False), 3, True) * zone
  soft = Image.fromarray((solid * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
  return np.asarray(soft, np.float32) / 255


def save(alpha, name):
  h, w = alpha.shape
  rgba = np.dstack([np.full((h, w, 3), 255, np.uint8), (alpha * 255 + .5).astype(np.uint8)])
  Image.fromarray(rgba, 'RGBA').save(OUT / name, 'WEBP', quality=90, alpha_quality=80, method=6)


def main():
  day = load('river.webp')
  left = bank(day, LEFT, left_bank)
  right = bank(day, RIGHT, right_bank)
  save(left, 'river-near-left.webp')
  save(right, 'river-near-right.webp')
  if '--preview' in sys.argv:
    preview = Path(sys.argv[sys.argv.index('--preview') + 1])
    night = load('river-sky-night.webp')[1162:1162 + day.shape[0]]
    rows = []
    for rgb in (day, night):
      both = np.maximum(left, right)[..., None]
      tint = rgb * (1 - both * .55) + np.array([1, .1, .3]) * both * .55
      rows.append(tint)
    img = Image.fromarray((np.clip(np.vstack(rows), 0, 1) * 255).astype(np.uint8))
    img.save(preview)
    print('preview', preview)
  for name in ('river-near-left.webp', 'river-near-right.webp'):
    print(name, (OUT / name).stat().st_size // 1024, 'KiB')


if __name__ == '__main__':
  main()
