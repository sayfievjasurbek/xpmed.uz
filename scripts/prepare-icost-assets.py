#!/usr/bin/env python3
"""Normalise the XPMED ICOST artwork for the /icost/ page.

Sources are in content/icost/, downloaded from the congress site
(xpmed-icost.com): the Tashkent skyline behind the hero, the three symposium
track backgrounds, the venue photograph, and the partner logos. Everything is
written to public/images/icost/ as WebP, which build.mjs copies into the site.

The keying is shared with the Academy script; see scripts/image_keying.py.

Usage: .venv-catalog/bin/python scripts/prepare-icost-assets.py
"""
from pathlib import Path

from image_keying import logo, photograph

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/icost'
TARGET = ROOT / 'public/images/icost'
PHOTO_WIDTH = 1600        # the hero is the widest thing on the page
LOGO_BOX = (420, 190)
SUFFIXES = ('.jpg', '.jpeg', '.png', '.webp')


def convert(folder: Path, out: Path, handler) -> int:
    done = 0
    if not folder.is_dir():
        return 0
    for source in sorted(folder.iterdir()):
        if source.suffix.lower() not in SUFFIXES or not source.is_file():
            continue
        print(f'  {str(source.relative_to(SOURCE)):<34} {handler(source, out / f"{source.stem}.webp")}')
        done += 1
    return done


def main() -> int:
    if not SOURCE.is_dir():
        print(f'Nothing to do: {SOURCE} does not exist')
        return 0
    print('Photographs:')
    total = convert(SOURCE, TARGET, lambda s, t: photograph(s, t, PHOTO_WIDTH))
    print('Partner logos:')
    total += convert(SOURCE / 'partners', TARGET / 'partners', lambda s, t: logo(s, t, LOGO_BOX))
    print(f'\n{total} file(s) written to {TARGET.relative_to(ROOT)}' if total else '\nNo sources found yet.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
