# Lotus frontend evidence

The publication model resolves the grouped private Lotus key, style and artwork 2 at revision 6. The public reader resolves the same drawing from revision 6 and root. Older Lotus retains artwork 1 and the pinned reference tree. The design system projects one sample tree in the static and animated previews. Family motifs use published seed keys independently of UUID and language. The gallery and availability consumers pass the renderer and sample choice separately.

Targeted Vitest with jsdom passed 51 tests across publication, layout, appearance, gallery, availability and switching. The new current, locked and historical gallery stories are `organisms-style-gallery--lotus-on-tea-wheel`, `organisms-style-gallery--locked-lotus-on-tea-wheel` and `organisms-style-gallery--historical-lotus`. The catalog owner supplies standalone edition examples. Browser comparisons and integrated API runs are tracked separately.

Additional collection parity coverage passed nine tests, including the stable family key mapping after translated caption, installation ID and order changes. The grouped Lotus story presented 136 targets and the historical one 142 in desktop Chromium. The printed Spring Mist wheel also passed the 136-leaf check in all three languages. `frontend/src/design-system/Components.md` records the shared projection and preview contracts.
