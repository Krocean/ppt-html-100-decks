# Page 8: one dot = one person. 23,081 places on the sea, all inside the picture and clear of the words.
# Dots are written in the order in which they stay lit: the first 2,371 are the people of 2025, the first 2,623 those of 2024, ...
# A dot keeps clear of the big number of every year in which it is lit.   python3 bake/crowd.py <Title.ttf> -> src/crowd.bin
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from fontTools.ttLib import TTFont
SZ, X0, TOP, LH, LS = 206, 92, 176, .9, .055
f = ImageFont.truetype(sys.argv[1], SZ); t = TTFont(sys.argv[1]); hh = t['hhea']; em = t['head'].unitsPerEm; asc, desc = hh.ascent / em * SZ, -hh.descent / em * SZ
BASE = TOP + (SZ * LH - (asc + desc)) / 2 + asc
def number(s):
    im = Image.new('L', (1280, 720), 0); d = ImageDraw.Draw(im); x = X0
    for c in s: d.text((x, BASE), c, font=f, fill=255, anchor='ls'); x += f.getlength(c) + LS * SZ
    return im
def dist(m, r):                                                                     # blurred distance: > 0 inside or within r px
    return np.asarray(m.filter(ImageFilter.MaxFilter(2 * r + 1)), float) > 127
rng = np.random.default_rng(8)
n1 = rng.random((46, 81)); wob = np.asarray(Image.fromarray((n1 * 255).astype('uint8')).resize((1280, 720), Image.BICUBIC), float) / 255
yy, xx = np.mgrid[0:720, 0:1280]
words = np.zeros((720, 1280), bool); keep = np.ones((720, 1280))
for x0, y0, x1, y1, soft in [(798, 218, 1150, 316, 44), (100, 380, 498, 414, 34), (80, 586, 1200, 646, 44), (92, 640, 796, 730, 36)]:
    d = np.hypot(np.maximum(np.maximum(x0 - xx, xx - x1), 0), np.maximum(np.maximum(y0 - yy, yy - y1), 0)); words |= d < 4; u = np.clip((d - 4) / (soft * (.5 + wob)), 0, 1); keep = np.minimum(keep, u * u * (3 - 2 * u))      # the crowd thins out towards the words
YEARS = [2371, 2623, 3614, 4377, 5789, 7804, 14143, 23081]
top = np.clip((yy - 146 - 26 * wob) / 62, 0, 1); keep = np.minimum(keep, .10 + .90 * top * top * (3 - 2 * top))                      # and towards the horizon
free = []
for i in range(len(YEARS)):
    m = words.copy()
    for v in YEARS[i:]: m |= dist(number(f'{v:,}'), 6)
    free.append(~m)
if len(sys.argv) > 2: Image.fromarray((np.asarray(number('23,081')) // 2 + (~free[0]).astype('uint8') * 100).astype('uint8')).save(sys.argv[2])
L, R, T, B, C = 6, 1274, 150, 712, 8
grid = {}; pts = []
def ok(x, y, d2):
    a, b = int(x // C), int(y // C); r = int(np.sqrt(d2) // C) + 1
    for i in range(a - r, a + r + 1):
        for j in range(b - r, b + r + 1):
            for u, v in grid.get((i, j), ()):
                if (u - x) ** 2 + (v - y) ** 2 < d2: return False
    return True
for i, n in enumerate(YEARS):
    fr = free[i]; area = (fr * keep)[T:B, L:R].sum(); dmin = .74 * np.sqrt(area / n); fails = 0
    while len(pts) < n:
        x, y = rng.uniform(L, R), T + (B - T) * rng.random() ** 1.04
        s = .72 + .5 * (y - T) / (B - T)                                              # nearer dots are larger and need more room
        if fr[int(y), int(x)] and ok(x, y, (dmin * s) ** 2 / max(keep[int(y), int(x)], .03)): pts.append((x, y)); grid.setdefault((int(x // C), int(y // C)), []).append((x, y)); fails = 0
        else:
            fails += 1
            if fails > 400: dmin *= .97; fails = 0
    print(n, 'min distance', round(dmin, 2), 'px')
np.round(np.array(pts) * 32).astype('<u2').tofile('src/crowd.bin'); print('baseline', round(BASE, 1))
