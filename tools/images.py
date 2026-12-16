"""Turns the originals in research/ into the site's pictures. Local only: originals are not in the repository.

Every picture gets AVIF and WebP in the widths the layout needs; sizes land in data/images.json.
usage: python tools/images.py [id-prefix]   (no prefix = everything missing; --force = all)
"""
import sys, json, glob, os, re
from PIL import Image, ImageFilter, ImageEnhance, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = os.path.join(ROOT, 'research') + os.sep
OUT = os.path.join(ROOT, 'static', 'img') + os.sep
MAN = os.path.join(ROOT, 'data', 'images.json')
force = '--force' in sys.argv
only = next((a for a in sys.argv[1:] if not a.startswith('-')), '')
man = json.load(open(MAN, encoding='utf8')) if os.path.exists(MAN) else {}

P = [480, 900, 1400]          # portraits
L = [640, 1100, 1800]         # full-width pictures

# id: (file, widths, options). crop is (left, top, right, bottom) as shares of the original.
JOBS = {
    'saint': ('cut/cross-rgba.png', [420, 620, 820, 1024], {}),
    'logo': ('shop/brand/logo-orange.png', [1000, 1600], {'mask': (0, 0, 0)}),
    'logo-orange': ('shop/brand/logo-orange.png', [1000], {'mask': (232, 69, 28)}),
    'emblem': ('shop/brand/banner.png', [700, 1000, 1400], {'crop': (0, .19, 1, .81)}),
    'eden': ('press/adam-steve-promo-vatanen.jpg', [480, 900, 1400, 2000], {}),
    'father-face': ('yt/thumbs/xnQRjqXzubo.jpg', [720, 1280], {}),
    'father-press': ('web/optimized-1774861882-erikavikmanpromojan26felixbardyaaronsirainen013.jpg', [480, 900], {}),
    'poster': ('ig/DYXDXm8sYhK-1.jpg', [480, 900, 1440], {}),
    'live-arm': ('ig/Dg2H3m3lZC0-1.jpg', [480, 900, 1400, 2000], {}),
    'live-back': ('ig/Dg2H3m3lZC0-4.jpg', [480, 900, 1400, 2000], {}),
    'live-sit': ('ig/Dg2H3m3lZC0-5.jpg', [480, 900, 1400, 2000], {}),
    'live-band': ('ig/Dg2H3m3lZC0-6.jpg', P, {}),
    'live-blur': ('ig/Dg2H3m3lZC0-3.jpg', P, {}),
    'tiger': ('ig/DgsFtptFT_Z-4.jpg', P, {}),
    'tiger-bw': ('ig/DgsFtptFT_Z-3.jpg', P, {}),
    'cross-photo': ('ig/DgXdINwDrxt-1.jpg', [480, 1024], {}),
    'elevator': ('ig/DgXdINwDrxt-4.jpg', [480, 1024], {}),
    'corset': ('ig/DfueeT4jEF8-3.jpg', [480, 1024], {}),
    'ink-arm': ('ig/DgXdINwDrxt-3.jpg', [480, 1024], {}),
    'kaarija': ('ig/DfueeT4jEF8-9.jpg', [480, 1024], {}),
    'kaarija-orange': ('ig/DfzEfLTjCPq-1.jpg', [480, 1024], {}),
    'ziggo-jets': ('ig/DfueeT4jEF8-8.jpg', [480, 1024], {}),
    'ziggo-small': ('ig/DfueeT4jEF8-2.jpg', [480, 1024], {}),
    'paris': ('ig/DfmWTwyjoaO-3.jpg', [480, 900, 1365], {}),
    'mic-ride': ('old-site/assets/img/flying-mic-2.jpg', [480, 1024], {}),
    'mic-name': ('old-site/assets/img/erika-wordmark-stage.jpg', [480, 1024], {}),
    'umk-win': ('old-site/assets/img/award-trophy.jpg', [480, 1024], {}),
    'basel-team': ('old-site/assets/img/eurovision-team.jpg', [480, 1024], {}),
    'fans': ('old-site/assets/img/fans-selfie.jpg', [480, 1024], {}),
    'band': ('old-site/assets/img/duo-band.jpg', [480, 1024], {}),
    'arena': ('old-site/assets/img/erika-crowd-screen.jpg', [480, 1024], {}),
    'tango': ('frames/tango.png', [640, 1200], {'up': 1.0}),
    'kaija': ('frames/kaija.png', [480, 720], {}),
    'whip': ('frames/whip.png', [480, 712], {}),
    'whip-back': ('frames/whip-back.png', [480, 712], {}),
    'loop-ilosaarirock': ('frames/loop-ilosaarirock.png', [360, 540], {}),
    'loop-ruisrock': ('frames/loop-ruisrock.png', [360, 540], {}),
    'loop-ziggo': ('frames/loop-ziggo.png', [360, 540], {}),
    'card-en': ('frames/card-en.png', [480, 960], {}),
    'card-fi': ('frames/card-fi.png', [480, 960], {}),
}

def products():
    for f in sorted(glob.glob(R + 'shop/img/*')):
        n = re.sub(r'\.\w+$', '', os.path.basename(f))
        yield 'p-' + n, (os.path.relpath(f, R), [420, 760, 1200], {'thing': f.endswith('.png'), 'fit': (4, 5)})

def covers():
    for f in sorted(glob.glob(R + 'covers/20*.jpg')):
        yield 'c-' + os.path.basename(f)[:-4], (os.path.relpath(f, R), [320, 640, 1200], {'up': 2.0 if 'erikavision' in f else 1.0})

def videos():
    for f in sorted(glob.glob(R + 'yt/thumbs/*.jpg')):
        n = os.path.basename(f)[:-4]
        im = Image.open(f)
        yield 'v-' + n, (os.path.relpath(f, R), [480, 960, 1280], {'crop': (0, .125, 1, .875) if im.height == 480 else None, 'up': 1.5 if im.height == 480 else 1.0})

for gen in (products, covers, videos):
    JOBS.update(dict(gen()))

def place_thing(im):
    """Cut-out product: drop stray pixels, centre the thing in a square so every card sits the same."""
    im = im.convert('RGBA'); a = im.getchannel('A').point(lambda v: 0 if v < 22 else v); im.putalpha(a)
    box = a.point(lambda v: 255 if v > 40 else 0).getbbox(); t = im.crop(box)
    small = t.width * t.height < im.width * im.height * .33 and t.width < im.width * .62
    side = round(max(t.width, t.height) / (.74 if small else .94))
    c = Image.new('RGBA', (side, side)); c.alpha_composite(t, ((side - t.width) // 2, (side - t.height) // 2)); return c

def average(im):
    s = im.convert('RGBA').resize((1, 1), Image.BOX).getpixel((0, 0)); return '#%02x%02x%02x' % s[:3]

done = 0
for id, (src, widths, o) in JOBS.items():
    if only and not id.startswith(only): continue
    if not os.path.exists(R + src): print('missing source', id, src); continue
    if not force and id in man and all(os.path.exists(f'{OUT}{id}-{w}.webp') for w in man[id]['widths']): continue
    im = ImageOps.exif_transpose(Image.open(R + src))
    alpha = im.mode in ('RGBA', 'LA', 'PA') and im.convert('RGBA').getchannel('A').getextrema()[0] < 250
    im = im.convert('RGBA' if alpha else 'RGB')
    if o.get('crop'): l, t, r, b = o['crop']; im = im.crop((round(l*im.width), round(t*im.height), round(r*im.width), round(b*im.height)))
    if o.get('thing'): im = place_thing(im)
    elif o.get('fit'): im = ImageOps.fit(im, (im.width, round(im.width * o['fit'][1] / o['fit'][0])) if im.width / im.height < o['fit'][0] / o['fit'][1] else (round(im.height * o['fit'][0] / o['fit'][1]), im.height), Image.LANCZOS)
    up = o.get('up', 1.0)
    if up > 1: im = im.resize((round(im.width * up), round(im.height * up)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    ws = sorted({min(w, im.width) for w in widths})
    for w in ws:
        s = im if w == im.width else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        if w < im.width * .7 and not alpha: s = s.filter(ImageFilter.UnsharpMask(.5, 45, 2))
        if o.get('mask'):                                          # one colour, eight steps of edge: a third of the weight
            a = s.getchannel('A').point(lambda v: round(v / 255 * 7) * 36 if v < 250 else 255); s = Image.new('RGBA', s.size, o['mask'] + (255,)); s.putalpha(a)
            s.save(f'{OUT}{id}-{w}.webp', lossless=True, quality=100, method=6); continue
        s.save(f'{OUT}{id}-{w}.webp', quality=80 if alpha else 76, method=6)
        s.save(f'{OUT}{id}-{w}.avif', quality=56 if alpha else 52, speed=5)
    man[id] = {'w': im.width, 'h': im.height, 'widths': ws, **({'alpha': True} if alpha else {'avg': average(im)})}
    json.dump(dict(sorted(man.items())), open(MAN, 'w', encoding='utf8'), indent=1); done += 1
    print(id, im.size, ws, flush=True)
print('done', done, 'of', len(JOBS))
