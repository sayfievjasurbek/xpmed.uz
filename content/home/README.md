# Homepage media

The hero uses the four 7-second clips in `hero/`, listed in `hero/clips.json`.
See [sources, licenses and render details](hero/CREDITS.md). Each is silent
1080p H.264, below 3 MB, with a matching JPEG poster and a common navy/teal LUT.
The browser crossfades over 1.2 seconds and loops the sequence continuously.
Only the current and next clip load. Mobile (768px and below), reduced-motion
users and visitors without JavaScript receive only `hero/poster.jpg`.
Desktop visitors have a pause/play control; hidden tabs pause playback.

Replace individual clips and posters in `hero/`, update `hero/clips.json`, then
run `node build.mjs`. Each new clip must remain 5–8 seconds and under 3 MB.
The original single-clip `scripts/prepare-home-video.py` utility is retained
for older workflows but does not prepare this four-shot sequence.

The homepage About image is `content/home/about.jpg`, currently an unchanged
copy of the XPmed Academy group photograph (`content/academy/course-2.jpg`).
The responsive CSS crops excess ceiling while keeping the doctors and their
certificates in view. Replace `content/home/about.jpg` and rebuild to change
the photograph later.

Map outlines: Natural Earth public-domain 1:110m country geometry:
https://www.naturalearthdata.com/about/terms-of-use/
https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson
BNS uses the supplied BNS Neo Science logo from Academy assets.
