# Partner logos on dark backgrounds

The homepage keeps transparent manufacturer artwork directly on the dark
section. The detailed partner cards and About page retain their color marks.

- `public/images/partners/conmed-official.png`: original white CONMED mark from
  `https://www.conmed.com/-/media/conmed/images/conmed-logo---squarewhite.png?rev=2068686cc73e4072bccbc10ba8d94a04`.
- `public/images/partners/boneunion-official.png`: original white Boneunion mark from
  `https://www.boneunionmedical.com/wp-content/uploads/2023/12/Boneunion-Medical-Logo-1.png`.
- Double Medical and SPINENDOS use the negative rendering of their existing
  transparent marks. Their official sites use `brightness(0) invert(1)` for
  these same marks on dark headers/footers. Synimed uses the same negative
  rendering of `content/brands/synimed.png` (copied unchanged to
  `public/images/partners/synimed-transparent.png`); this original preserves
  the transparent S inside the emblem.
- BONSS and Xishan retain their existing full-color transparent marks.

`darkLogo` selects a supplied negative asset; `darkNegative` selects a white
rendering of the existing artwork. Neither changes product imagery or data.
