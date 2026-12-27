#!/usr/bin/env python3
"""Prepare a silent 1080p hero (~5 MB) and its poster; see content/home/README.md."""
import argparse
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('source', nargs='?', type=Path, default=ROOT / 'content/home/hero.mp4')
parser.add_argument('--ffmpeg', default=os.environ.get('FFMPEG') or shutil.which('ffmpeg'))
args = parser.parse_args()
if not args.ffmpeg:
    parser.error('FFmpeg is required; install it or pass --ffmpeg /path/to/ffmpeg')
source = args.source.resolve()
probe = subprocess.run([args.ffmpeg, '-i', str(source)], capture_output=True, text=True)
match = re.search(r'Duration: (\d+):(\d+):([\d.]+)', probe.stderr)
if not match:
    parser.error('Cannot read the source video duration')
duration = min(20, int(match[1]) * 3600 + int(match[2]) * 60 + float(match[3]))
bitrate = int(4_800_000 * 8 / duration)
target = ROOT / 'content/home'
target.mkdir(exist_ok=True, parents=True)
with tempfile.TemporaryDirectory(prefix='xpmed-hero-') as tmp:
    encoded = Path(tmp) / 'hero.mp4'
    options = ['-i', str(source), '-t', str(duration), '-an', '-vf',
               'scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,fps=25',
               '-c:v', 'libx264', '-preset', 'medium', '-b:v', str(bitrate),
               '-pix_fmt', 'yuv420p', '-passlogfile', str(Path(tmp) / 'encode')]
    subprocess.run([args.ffmpeg, '-y', *options, '-pass', '1', '-f', 'null', os.devnull], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run([args.ffmpeg, '-y', *options, '-pass', '2', '-movflags', '+faststart', str(encoded)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run([args.ffmpeg, '-y', '-ss', '0', '-i', str(encoded), '-frames:v', '1', '-q:v', '2', str(target / 'hero-poster.jpg')], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    shutil.copyfile(encoded, target / 'hero.mp4')
print(f'Hero: 1920×1080, silent, {duration:.1f}s, {(target / "hero.mp4").stat().st_size / 1_000_000:.2f} MB')
