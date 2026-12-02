#!/usr/bin/env python3
"""Normalise XPMED Academy photographs and logos for the /academy/ page.

Sources live in content/academy/ (see the README there). Photographs are
resized and saved as WebP; partner logos are keyed to transparency. The
keying itself is shared with the ICOST script, in scripts/image_keying.py. Everything is
optional: whatever is present is converted, whatever is absent falls back in
src/academy-media.mjs.

Usage: .venv-catalog/bin/python scripts/prepare-academy-assets.py
"""
from pathlib import Path

from image_keying import logo as keyed_logo, photograph as scaled_photograph

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/academy'
TARGET = ROOT / 'public/images/academy'
PHOTO_WIDTH = 1600            # wide enough for the hero on a 2x display
LOGO_BOX = (420, 200)         # partner marks are contained in this
SUFFIXES = ('.jpg', '.jpeg', '.png', '.webp')


def photograph(source: Path, target: Path) -> str:
    return scaled_photograph(source, target, PHOTO_WIDTH)


def logo(source: Path, target: Path) -> str:
    return keyed_logo(source, target, LOGO_BOX)


def convert(folder: Path, out: Path, handler) -> int:
    done = 0
    if not folder.is_dir():
        return 0
    for source in sorted(folder.iterdir()):
        if source.suffix.lower() not in SUFFIXES or not source.is_file():
            continue
        target = out / f'{source.stem}.webp'
        print(f'  {source.relative_to(SOURCE)!s:<36} {handler(source, target)}')
        done += 1
    return done


def main() -> int:
    if not SOURCE.is_dir():
        print(f'Nothing to do: {SOURCE} does not exist')
        return 0
    print('Photographs:')
    total = convert(SOURCE, TARGET, photograph)
    print('Partner logos:')
    total += convert(SOURCE / 'partners', TARGET / 'partners', logo)
    print(f'\n{total} file(s) written to {TARGET.relative_to(ROOT)}' if total else '\nNo sources found yet.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
