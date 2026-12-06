# Pokémon hover animation specification

Status: implemented and released to production (duckin.dev) on December 6, 2026.

## Goal

Give every Pokémon currently displayed on the portfolio a real, looping sprite
animation when its slot is hovered. Preserve the Emerald-inspired trainer card,
existing navigation, responsive layout, and static appearance at rest.

## Current site and scope

The site is a static Astro application. `src/pages/index.astro` defines three
navigation links, each containing two Pokémon slots:

| Link | Pokémon | National Pokédex IDs |
| --- | --- | --- |
| About me | Sceptile, Altaria | 254, 334 |
| Experience | Gardevoir, Aggron | 282, 306 |
| Projects | Torkoal, Manectric | 324, 310 |

All six assets in `public/sprites` are 64×64 PNGs. CSS renders them at 104×104
on desktop and 80×80 at the existing mobile breakpoint, with pixelated rendering.
The current hover effect translates the image upward by four pixels; it does not
animate the sprite's pose. Keyboard focus highlights both slots in a link.

Scope includes these six front-facing Pokémon only. Trainer art, gym badges,
additional species, back sprites, sound, and page transitions are excluded.

## Research and asset decision

**Selected source:** use the complete Emerald animation set from the
[PokeAPI sprites repository](https://github.com/PokeAPI/sprites/tree/d7b009d97244ac1454f6ef44ed808ad5b9f8edab/sprites/pokemon/versions/generation-iii/emerald/animated),
the same repository/game version used for the site's existing idle sprites.
Use the original Generation 3 Emerald pixel-art animations for all six Pokémon.
Do not substitute modern 3D renders, HOME artwork, or Showdown/B&W-style sprites. The upstream README describes the Emerald animated
variants: [source documentation](https://github.com/PokeAPI/sprites/blob/d7b009d97244ac1454f6ef44ed808ad5b9f8edab/README.md).

All six files were downloaded in memory and their PNG animation chunks inspected
at revision `d7b009d97244ac1454f6ef44ed808ad5b9f8edab`:

| Pokémon | File | Canvas | Encoded frames | Loop duration | Bytes |
| --- | --- | --- | --- | --- | --- |
| Sceptile | `254.png` | 69×69 | 38 | 1.804 s | 55,205 |
| Altaria | `334.png` | 77×77 | 40 | 2.457 s | 44,679 |
| Gardevoir | `282.png` | 78×78 | 50 | 1.854 s | 50,229 |
| Aggron | `306.png` | 73×73 | 45 | 2.339 s | 66,532 |
| Torkoal | `324.png` | 70×70 | 41 | 2.289 s | 50,933 |
| Manectric | `310.png` | 70×70 | 52 | 2.356 s | 45,454 |

These are APNGs despite their `.png` extension; all declare infinite looping.
Durations above are calculated from frame delay fractions, rounded to milliseconds.
The six source files total 313,032 bytes. Encoded frame counts establish animation
data exists; visual quality, distinct decoded frames, transparency, and alignment
still need review during export. Source availability does not establish artwork
ownership or a new license grant: preserve credits and inspect applicable upstream
terms before distributing the chosen assets.

Convert source APNGs into locally hosted PNG sheets during development, preserving
composited frames, disposal/blend behavior, order, and individual frame delays.
Ship no emulator, Lua runtime, ROM, or conversion package to visitors. The APNG
canvases exceed 64×64: preserve their motion bounds with a common transparent
canvas and aligned anchors, rather than clipping them to 64×64. Keep the current
slot dimensions and match perceived Pokémon scale to the idle images.

Keep the existing PNGs as idle images and fallbacks. Align exported frames to
the same canvas and a stable visual anchor so entering/leaving animation does
not shift the slot or make the Pokémon jump in scale. Check pose changes between
the existing Emerald idle art and exported animation frames during visual review.

## Interaction requirements

| Input or state | Required result |
| --- | --- |
| Page load / idle | All six original PNGs are visible; no sprite animation runs until the intro or an interaction starts it. |
| First launch / mobile refresh | After the page and all six sheets have loaded, every Pokémon plays one full loop at the same moment, then each returns to its idle image. Desktop (`(hover: hover)` above `700px`) plays once per browser session (`sessionStorage` key `pokemon-intro-played`), not on reload, with the flag set only when playback actually starts so a failed load retries next visit. Mobile and touch-primary sessions (`(hover: none)` or `max-width: 700px`) replay the intro on every page load, refresh, and `pageshow` restore. |
| Hover a Pokémon slot with a hover-capable pointer | That Pokémon starts at frame one and loops while hovered. |
| Move between slots | The old slot returns to its static image; the new slot starts from frame one. |
| Hover the label or gap between slots | No Pokémon animation starts. |
| Keyboard focus on a navigation link | Both Pokémon in that link animate; preserve the visible focus outline. |
| Pointer leaves while the link has keyboard-visible focus | Focus keeps both animations active. |
| No remaining hover or keyboard-visible focus | Restore the static image immediately and reset playback. |
| Touch / non-hover pointer | No hover animation; the first tap follows the existing anchor link. Touch devices see the animation through the intro on every page load and refresh. |
| Reduced motion enabled, including a live preference change | Keep static sprites, skip the intro without consuming its session flag, stop a running intro, and disable the existing image lift. |
| Animation unavailable, not loaded, or JavaScript disabled | Keep the original PNG and working navigation; the intro never hides an image whose sheet has not decoded. |
| Hover or keyboard focus begins during the intro | The hover/focus loop takes over and continues after that Pokémon's intro loop ends. |

Hover animation must not capture clicks, change link destinations, add tab stops,
or introduce controls nested inside the navigation links. Preserve image alt
text. Any duplicate animation layer is decorative and hidden from assistive
technology. Animation conveys no information required to use the site.

## Proposed implementation

Use transparent PNG sprite sheets with generated CSS keyframes. Unlike an
always-playing animated image, this allows deterministic starts, resets, and
reduced-motion behavior. Generate discrete frame changes using source timing;
use a simple `steps()` animation only when the verified frame durations are equal.

1. Introduce a small typed manifest in `src/data/pokemon.ts` containing each
   species' name, ID, idle path, sheet path, frame dimensions/count, and duration.
   Keep detailed frame timings in conversion metadata/generated CSS as needed.
2. Create `src/components/PokemonSprite.astro` to render the existing semantic
   image plus a decorative animation layer inside the existing slot. Reuse it
   for all six instances in `src/pages/index.astro`.
3. Add a small client script to verify each sheet has loaded and decoded before
   marking that instance ready. Until then, keep the idle image visible. A failed
   request must never hide the fallback. Do not require a framework or animation
   package. Start loading eligible sheets after the initial idle images; skip
   animation loading on reduced-motion sessions.
4. Drive playback through CSS selectors for pointer-tracked slot hover and parent
   `:focus-visible`, gated by readiness and `prefers-reduced-motion: no-preference`.
   Track mouse/stylus hover with pointer events so touch cannot leave a sticky
   animation on hybrid devices; keyboard focus remains eligible independently.
   Removing the active state removes the animation and resets it.
   An intro (`data-intro` on each slot) plays one loop per Pokémon once every
   sheet has settled. On desktop (`(hover: hover)` above `700px`) it plays once
   per session; on mobile and touch-primary sessions (`(hover: none)` or
   `max-width: 700px`) it replays on every page load, refresh, and `pageshow`
   restore. It is declared before the hover/focus rule so an active hover or
   focus takes over, and `animationend` returns each slot to its idle image.
   Hover, focus and the intro share one load per sheet. On touch-only sessions
   the intro loads all six sheets (about 178 KiB), cached on refreshes via
   `_headers`.
5. Match the current image box dimensions at each breakpoint. Scale sheet frame
   positioning with the rendered box, preserve transparency and
   `image-rendering: pixelated`, and prevent clipping of any valid animation frame.
   Replace the existing hover lift for these sprites to avoid compounding motion.

Expected files, subject to confirmed source format:

- `public/sprites/animated/<species>.png`: six generated transparent sheets.
- `scripts/export-pokemon-sprites.*`: reproducible, development-only converter.
- A source manifest recording upstream SHA, paths, frame timing, transformations,
  output checksums, and required credits/notices.
- `src/data/pokemon.ts`, `src/components/PokemonSprite.astro`, generated animation
  CSS, and focused changes to `index.astro` / `global.css`.
- Updated `README.md` asset credits and export instructions; retain applicable
  upstream notices alongside distributed assets.

Do not fetch animation assets from third-party hosts in production. Keep generated
assets checked in so normal Astro builds do not depend on upstream availability
or conversion tools. Proposed initial budget: at most 500 KiB combined for all six
sheets and 5 KiB gzip for added client JavaScript. Measure the actual exports;
revisit sheet packing if this budget cannot be met without changing the artwork.

## Implementation plan

1. **Confirm sources.** Pin an upstream revision, inspect the six source assets,
   their license/credits, and the export code. Produce a coverage table. Resolve
   missing or unsuitable art before committing to a source for the feature.
2. **Export and review.** Build the conversion path, export transparent frames
   with their timing, and compare all six against current idle art. Check complete
   loops, canvas bounds, palettes, alignment, output size, and reproducibility.
3. **Prove one interaction.** Integrate one representative Pokémon into the real
   trainer card. Verify start/reset, source timing, loaded/error states, responsive
   scale, keyboard focus, touch behavior, and reduced motion before expanding.
4. **Complete the team.** Populate all six manifest entries and replace repeated
   image markup with the shared component. Add credits and converter documentation.
5. **Verify the complete flow.** Run the repository checks and production build;
   test the built site in a browser using the acceptance criteria below. Record
   any remaining source/style issues before handing back the UI change.

## Acceptance criteria and verification

- All six named Pokémon have a verified source animation with at least two
  distinct frames. No species silently remains static in the completed feature.
- All six animate individually on pointer hover and restart consistently after
  leaving/re-entering. No animation runs at rest.
- Each of the three focused navigation links animates its pair, retains its
  accessible name/focus ring, and navigates to the original section on activation.
- At desktop, 700px, 440px, and narrow mobile widths, sprites preserve the current
  layout and have no clipped motion, background rectangles, sheet bleed, or
  layout shifts. Inspect the largest extents of each animation, not just frame one.
- Touch navigation works on the first tap without a persistent hover state.
- On first launch of a session on desktop (`(hover: hover)` above `700px`), all six
  Pokémon animate simultaneously, return to idle after one loop, and do not replay
  on reload. On mobile and touch-primary sessions (`(hover: none)` or
  `max-width: 700px`), all six Pokémon replay one simultaneous loop on every page
  load, refresh, and `pageshow` restore, then return to idle. Reduced motion and
  failed sheets skip the intro without hiding any image.
- With reduced motion enabled before load or toggled while active, every Pokémon
  remains static; with JavaScript disabled or a sheet request blocked, idle images
  remain visible and the navigation still works.
- Timing metadata matches the source. Repeated exports from the pinned inputs
  produce the same frame data and output assets.
- `bun run check` and `bun run build` pass. Add focused automated coverage for
  conversion correctness and readiness/fallback behavior if executable logic is
  introduced; browser verification covers the actual motion and layout.
- Browser network inspection confirms local assets, no emulator/runtime downloads,
  and compliance with the measured asset/client-script budgets above.

## Decisions for implementation

This spec defaults to individual slot hover, paired keyboard-focus animation,
static touch behavior, and retaining existing idle artwork.
Use the full PokeAPI Emerald set as the selected source, subject to
the export, visual, and reuse-term checks above. Do not mix sources or broaden
the feature to other Pokémon.


## Implementation notes

- The shared canvas is 80×80. Original 64×64 idle PNGs are aligned to the first
  animation frame at the same scale. Desktop frame boxes remain 104×104; mobile
  frame boxes are 79×79 to fit within the 85px slots including their borders.
  Artwork is slightly smaller than the previous static-only rendering to reserve
  room for the full animation without clipping or a size jump on hover.
- `src/data/pokemon.generated.json` records source URLs, hashes, frame timings,
  and offsets; `src/data/pokemon.ts` exposes the typed species mapping.
- Six generated sheets total 182,076 bytes. Production builds use checked-in
  assets and need no Python or PokeAPI connection.
- See `assets/pokemon/README.md` for conversion and source notices, and
  `docs/CLOUDFLARE.md` for local verification and the production release gate.
