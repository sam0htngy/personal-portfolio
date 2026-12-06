# Pokémon hover animation verification

Verified locally and on production on December 6, 2026. Released to `main` after
Thomas's approval and deployed by Cloudflare Workers Builds.

## Implementation

All six team Pokémon use the pinned PokeAPI Emerald 2D artwork. Lossless PNG
atlases preserve every composited source frame and its variable timing. Pointer
hover animates one sprite; keyboard focus animates its pair. Reduced motion,
touch, failed loads, and disabled JavaScript preserve the original static PNGs.

Each slot keeps its existing dimensions. Idle and animation artwork share an
80×80 coordinate space, leaving room for movement without clipping or jumping
in scale. Consequently idle artwork is slightly smaller than the former image.
Six sheets total 182,076 bytes, below the proposed 500 KiB budget.

## Verification performed

- Converter: two tests passed, including comparison of every frame of all six
  exports, distinct-frame checks, variable durations, transparency, and repeatable
  byte-identical output.
- Browser: 11 Playwright tests passed against local Wrangler. Coverage includes
  individual hover/reset, paired keyboard focus/navigation, reduced motion at load
  and during playback, failed/delayed sheets, disabled JavaScript, touch, both
  hybrid input scenarios, and slot bounds at 1280, 700, 440, 390, and 320px widths.
- Inspected desktop and mobile screenshots. Browser inspection found no page
  errors and no third-party resource requests.
- `bun run build:cloudflare` passed; final Astro check and build also passed
  after the review correction, with zero errors, warnings, or hints.
- `wrangler deploy --dry-run` passed on the final build. This packaged the static
  assets locally and did not publish them.
- Tests confirmed HTTP 200 and image/png responses for all six sheets using a
  `duckin.dev` Host header against local Wrangler, plus experience navigation
  and the custom 404 response.
- `bun audit` reported no vulnerabilities. Playwright and Wrangler are pinned
  development dependencies; Python/Pillow are needed only for intentional exports.
- `git diff --check` passed.

## Code review

An independent reviewer examined tests, runtime behavior, export correctness,
architecture, security, and performance. One required finding was raised:
primary-pointer CSS hover queries mishandled devices with both mouse and touch.

Resolved by tracking mouse/stylus hover through pointer events and clearing it
on touch, cancellation, or pointer leave. The reproduction test failed before
the fix and passed afterward. An additional test verifies secondary mouse hover
on a touch-primary device across a reduced-motion preference change. The main
agent reviewed the correction and final suite; no required findings remain open.

Mutation verification also inverted the reduced-motion loading guard temporarily.
The hover test correctly failed. The original guard was restored before the
final successful build and test run.

## Production verification

After the push to `main` (`27f77fb`), https://duckin.dev began serving the new
build within about a minute. Results on the live site:

- All 11 Playwright tests passed with `BASE_URL=https://duckin.dev`.
- All six sprite sheets returned HTTP 200 with `image/png` on both
  `duckin.dev` and the `personal-portfolio.thomas-nguyen1701.workers.dev`
  address, and unknown URLs returned the custom 404 page.

Re-run the live check with `BASE_URL=https://duckin.dev bunx playwright test`.

## Revision 2: first-launch intro (local verification only)

Touch devices have no hover, so they never saw the animations. Revision 2 plays
every Pokémon together for one loop on the first page load of a browser session,
on all input types. Added tests (17 total, all passing on local Wrangler) cover the
simultaneous start and return to idle, once-per-session behavior across reload,
touch-only devices, reduced motion (flag not consumed), blocked sheets (flag not
consumed, idle art visible), and hover taking over mid-intro. Existing tests start
as a returning visitor through a session flag. Inline script size is 1,811 bytes
(776 gzip). This revision has not been pushed or deployed.
