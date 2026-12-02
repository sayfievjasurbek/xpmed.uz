#!/usr/bin/env python3
"""Normalise manufacturer-partner logos for the partner cards.

Sources are in content/partners/ - one PNG or JPG per partner, named after
its key in content/partners.json. The marks the site already had (Double
Medical, CONMED, Synimed, SPINENDOS) are not here: those come from
src/assets/home and partners.json points at them directly.

Output: public/images/partners/<key>.webp, copied into the site by build.mjs.
The keying is shared with the Academy and ICOST scripts, in
scripts/image_keying.py.

Usage: .venv-catalog/bin/python scripts/prepare-partner-assets.py
"""
from pathlib import Path

from image_keying import logo

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'content/partners'
TARGET = ROOT / 'public/images/partners'
LOGO_BOX = (420, 150)
SUFFIXES = ('.jpg', '.jpeg', '.png', '.webp')


def main() -> int:
    if not SOURCE.is_dir():
        print(f'Nothing to do: {SOURCE} does not exist')
        return 0
    done = 0
    for source in sorted(SOURCE.iterdir()):
        if source.suffix.lower() not in SUFFIXES or not source.is_file():
            continue
        print(f'  {source.name:<22} {logo(source, TARGET / f"{source.stem}.webp", LOGO_BOX)}')
        done += 1
    print(f'\n{done} logo(s) written to {TARGET.relative_to(ROOT)}' if done else '\nNo sources found yet.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
