# XPmed homepage hero — sources and license

## Route used

No AI video generator was connected. Route 2 supplied the surgical stock shots.
Suitable free footage was not found for the original studio shots,
so route 3 supplied those two shots as original Three.js motion renders. The second shot was subsequently re-rendered without the implant/plate for the editorial hero layout.

| File | Source / author | Treatment |
|---|---|---|
| `01-operating-team.mp4` | [Inside the Operating Room — cottonbro studio](https://www.pexels.com/video/inside-the-operating-room-7584627/) | 7s excerpt from 00:02, slowed to 80%, cropped to 16:9. Close-up surgical-team framing without faces. |
| `02-or-lights.mp4` | Original Three.js scene in `scripts/hero-render/scene.html` | Generic surgical-light canopy and a slow camera move. The previous plate geometry has been removed. No manufacturer asset or real branded product. |
| `03-gloved-instruments.mp4` | [Medical Tools in Operating Room — cottonbro studio](https://www.pexels.com/video/medical-tools-in-operating-room-7585005/) | 7s excerpt from 00:05, slowed to 80%. Gloved hands preparing generic instruments; this is not a verified arthroscope/monitor shot. |
| `04-spine-model.mp4` | Original Three.js scene in `scripts/hero-render/scene.html` | Stylized illustrative spine model, slow camera push and moving studio light. |

## Stock license

The two stock clips are used under the [Pexels License](https://www.pexels.com/license/).
Pexels permits commercial use and modification without mandatory attribution.
This source record is retained voluntarily. The people and studio footage are
illustrative and are not represented as XPmed staff or XPmed facilities.
No endorsement is implied. Source files were obtained using these downloads:

- https://www.pexels.com/download/video/7584627/
- https://www.pexels.com/download/video/7585005/

Original 3D geometry and animation were authored for this project. Three.js is
MIT-licensed: https://github.com/mrdoob/three.js/blob/dev/LICENSE
No external models, manufacturer CAD, catalog images, or product data were used.
The spine is an illustrative model, not an anatomically validated teaching asset.

## Finishing

Every MP4 is 1920×1080, 25fps, H.264 / yuv420p, 7 seconds, and has no audio track.
All four receive the same `navy-teal.cube` LUT through FFmpeg's `lut3d` filter,
then the same gentle contrast, brightness and vignette treatment. Each is under
3,000,000 bytes. Posters are JPEG frames from the finished clips. `poster.jpg`
is the first clip's poster. The browser dissolves between clips for 1.2 seconds,
including the last-to-first transition, loading only current and next shots.

Reproduction: install temporary `three` and `playwright-core` tooling outside the
project, set `HERO_RENDER_TOOLS` and `FFMPEG`, run `scripts/hero-render/render.mjs`,
then `scripts/hero-render/prepare.py --ffmpeg /path/to/ffmpeg`. Stock inputs are
expected at the temporary filenames specified in `prepare.py`.
