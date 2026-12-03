#!/usr/bin/env python3
"""The symbols font: the signs the lessons use that Inter and Literata do
not have, cut from the Noto fonts the books repository prints with
(content/books/print/fonts/, SIL Open Font License), into one small font,
src/app/Symbols.woff2. The layout sets it behind both families
(src/app/[locale]/layout.tsx), so a sign the reading font lacks comes from
it and not from whatever the reader's system has: there, the planets and
the zodiac could be coloured emoji on Apple devices, and the elements'
alchemical signs (🜁 🜂 🜃 🜄) an empty box on most.

Every symbol (Unicode So and Sm) in the lesson texts that Literata lacks
and a Noto font has is included, so rerunning this after a text gains a
sign keeps the font complete. Letters are not: Greek and Hebrew come from
Inter and the reader's system, which have them.

    python3 scripts/gen-symbols-font.py      (needs fontTools and brotli)
"""
import glob, unicodedata
from pathlib import Path

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / 'content/books/print/fonts'
SOURCES = ['NotoSansSymbols-Regular.ttf', 'NotoSansSymbols2.woff2', 'NotoSansMath-Regular.woff2']
OUT = ROOT / 'src/app/Symbols.woff2'

texts = (glob.glob(str(ROOT / 'content/books/books/**/*.mdx'), recursive=True)
         + glob.glob(str(ROOT / 'content/lessons/**/*.mdx'), recursive=True)
         + glob.glob(str(ROOT / 'content/pages/**/*.mdx'), recursive=True))
used = set()
for f in texts:
    used |= set(Path(f).read_text(encoding='utf-8'))
literata = TTFont(ROOT / 'src/app/Literata.woff2').getBestCmap()
wanted = {ord(c) for c in used
          if unicodedata.category(c) in ('So', 'Sm') and ord(c) > 0x7f and ord(c) not in literata}

parts, left = [], set(wanted)
for i, name in enumerate(SOURCES):
    font = TTFont(FONTS / name)
    have = left & set(font.getBestCmap())
    if not have:
        continue
    opts = subset.Options()
    # Single signs: no layout features, no vertical or math tables (and
    # the three sources would not merge with them).
    opts.layout_features = []
    opts.drop_tables += ['MATH', 'vhea', 'vmtx', 'VORG', 'GSUB', 'GPOS', 'GDEF']
    opts.name_IDs = ['*']
    sub = subset.Subsetter(opts)
    sub.populate(unicodes=have)
    sub.subset(font)
    out = ROOT / f'.symbols-part-{i}.ttf'
    font.flavor = None
    font.save(out)
    parts.append(out)
    left -= have

merged = Merger().merge([str(p) for p in parts])
for p in parts:
    p.unlink()
merged['name'].setName('AW Symbols', 1, 3, 1, 0x409)
merged.flavor = 'woff2'
merged.save(OUT)
print(f'{OUT.relative_to(ROOT)}: {len(wanted) - len(left)} signs, {OUT.stat().st_size} bytes')
if left:
    print('not in any Noto font:', ' '.join(chr(c) for c in sorted(left)))
