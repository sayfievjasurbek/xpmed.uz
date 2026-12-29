# Homepage media

The hero uses `hero/hero-xpmed.mp4` (1920×1080) on desktop and
`hero/hero-xpmed-mobile.mp4` (720×1280) below 768px. Only the selected video
loads. Both autoplay muted, loop, play inline and fill the hero with cover cropping.
`hero/hero-xpmed-poster.jpg` remains visible while loading or if playback fails.
Reduced-motion users and visitors without JavaScript receive only the poster.
The pause/play control works on desktop and mobile; hidden tabs pause playback.

Replace these files and run `node build.mjs` to update the hero. The current
poster was extracted from the user-supplied desktop video at one second.
See [media provenance](hero/CREDITS.md). The scripts in `scripts/hero-render/`
and the LUT are retained for the previous procedural-video workflow.

The homepage About image is `content/home/about.jpg`, currently an unchanged
copy of the XPmed Academy group photograph (`content/academy/course-2.jpg`).
The responsive CSS crops excess ceiling while keeping the doctors and their
certificates in view. Replace `content/home/about.jpg` and rebuild to change
the photograph later.

Map outlines: Natural Earth public-domain 1:110m country geometry:
https://www.naturalearthdata.com/about/terms-of-use/
https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson
BNS uses the supplied BNS Neo Science logo from Academy assets.
