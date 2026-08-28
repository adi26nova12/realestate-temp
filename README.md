# SOLARA Residence
A scroll-choreographed landing page for a luxury residential development —
built from scratch, modelled on the structure and motion language of
`era-residence.com`, with original copy and assets.
Plain HTML / CSS / vanilla JS. No build step, no framework, no `npm install`.
```
index.html            all markup + inline SVG line-art
assets/css/main.css   design tokens, layout, motion start-states
assets/js/main.js     GSAP / ScrollTrigger / Lenis choreography
assets/img/           26 placeholder images + PROMPTS.md
assets/video/         (empty — drop the ambient loop here)
.claude/launch.json   local preview server config
```
## Running it
Any static server works:
```bash
python -m http.server 5173
```
Then open `http://localhost:5173`. `file://` mostly works but caches
aggressively — use a server while developing.
> **Note on caching.** Python's `http.server` sends no cache headers, so
> browsers hold onto `main.css` and `main.js` hard. If an edit doesn't appear,
> that's why — hard-reload rather than assuming the change failed.
## Stack
All from CDN in `index.html` — self-host before going live:
| Library | Role |
|---|---|
| GSAP 3.12 + ScrollTrigger | every animation, all pinning and scrubbing |
| Lenis 1.1 | smooth scroll, driving ScrollTrigger's update loop |
| SplitType 0.3 | splits headings into lines/chars for masked reveals |
| Bodoni Moda | display serif, via Google Fonts |
| Pinyon Script | the script accents (`Estepona`, `Cookies`) |
| Inter | body sans |

## Design System & Layout

### Color Palette & Tone System
- **Paper / Linen (`--paper`)**: `#F4F3EF` / `#F2EFE9` — Warm Mediterranean cream canvas for light sections.
- **Plum (`--plum`)**: `#1C1820` — Deep luxury accent for hero & transition wipes.
- **Ink (`--ink`)**: `#1B1918` — High contrast body text and deep dark backgrounds.
- **Accent (`--accent`)**: `#C49A6C` — Muted terracotta / warm gold tone for highlights & indicators.

### Visual Accents & Component Specs
- **Section Dot Indicator (`.section-dot`)**: Solid `●` accent at top left of content columns.
- **Subtitle Kicker (`.kicker`)**: Uppercase subtitle with em-dash prefix (`— NEW GOLDEN MILE · ESTEPONA`), 0.18em letter spacing.
- **Body Copy Layout**: Dual-paragraph storytelling layout with relaxed 1.65 line height and high readability.
- **Interactive Underline Button (`.btn--line`)**: Uppercase link (`VIEW AVAILABLE RESIDENCES`) with animated CSS `::after` hover wipe.

## Page order
| # | Section | Tone | Notes |
|---|---|---|---|
| — | Preloader | plum | assembles, then hands off to the arch reveal |
| A | Hero | dark | arch reveal, day/night toggle, hotspots |
| B | Marquee | light | infinite horizontal strip |
| ↯ | **Arch wipe** → plum | | |
| C | Three reasons | dark | pinned 3 viewports, slide counter |
| ↯ | **Arch wipe** → cream | | |
| D | Concept | light | drifting statement type, bougainvillea |
| D2 | New Golden Mile | light | incoming mega title, ring CTA |
| E | Location map | light | animated route + measured pin labels |
| F | Residences | light | pinned, horizontal track |
| ↯ | **Arch wipe** → dark | | |
| G | Amenities | dark | pinned full-bleed, scroll-driven list |
| H | Living / interiors | light | collage grid |
| I | Architecture | light | drifting `ARCHITECTURE` title |
| ↯ | **Arch wipe** → plum | | |
| J | Final CTA | dark | parallax zoom |
| K | Footer | dark | form, contact |
---
## 1. Photography
**Every image is one CSS line**, all declared together at the top of
`main.css` under `0. IMAGE SLOTS`:
```css
[data-img="hero-day"] { --img: url('../img/hero-day.webp'); }
```
Cropping, parallax and reveal are handled by the layout, so any crop works.
### ⚠ The current images are AI placeholders — replace them
All 26 slots are filled with Higgsfield-generated imagery (`nano_banana_2`).
They exist so the page can be reviewed with real tonal weight instead of
gradients. **They depict a building that does not exist.** Property buyers read
AI-generated listing imagery as a red flag, and using it for a real development
is a misrepresentation problem, not just an aesthetic one.
The prompts are in [`assets/img/PROMPTS.md`](assets/img/PROMPTS.md) so the look
can be regenerated or extended consistently.
### The slots
| Slot | What it is |
|---|---|
| `hero-day` / `hero-night` | hero pair — **must share a crop** |
| `reason-1…3` | backgrounds behind the three pinned cards |
| `concept` | wide manifesto image |
| `plan-1…5` | masterplan / site strip |
| `type-1…3` | one per residence typology |
| `am-1…5` | gated community, pool, parking, spa & gym, landscaping |
| `int-1…6` | interiors collage |
| `final` | rooftop shot behind the closing CTA |
### Two constraints to preserve when you re-shoot
- **`hero-day` and `hero-night` must share a crop.** They crossfade under the
  day/night toggle; mismatched framing makes the hero jump. (The current pair
  holds because `hero-night` was generated with `hero-day` as an image
  reference.)
- **Keep the photography warm.** The plum is UI chrome. If the images go plum
  too, the arch wipes lose the colour contrast the entire transition depends on.
### Sizing — do not skip this
Generated sources were ~2700px / ~10 MB each: **257 MB for the set.** They ship
at **8.3 MB** after per-family longest-edge caps at WebP q82:
| Family | Cap |
|---|---|
| `hero` / `concept` / `final` | 2560 |
| `reason` / `am` | 2000 |
| `type` / `int` | 1400 |
| `plan` | 1200 |
These are `background-size:cover` layers — they never need to exceed the largest
box they fill. Apply similar caps to real photography.
### Ambient loop
Drop `assets/video/ambient-loop.webm` (and optionally `.mp4`). If neither
exists the `<figure>` removes itself rather than showing a black box.
---
## 2. Brand, copy and palette
- **Copy** lives in `index.html` as plain text. All original placeholder copy —
  replace freely.
- **Name**: "Solara Residence" appears in the preloader, hero lockup, nav seal
  (twice, on the rotating `textPath`), footer and `<title>`. Search `Solara` to
  catch them all.
- **Logo**: an eight-petal flower repeated as inline `<svg>` in the preloader,
  nav seal, arch wipes and footer. Same paths each time; swap all of them.
- **Palette**: `:root` in `main.css`, sampled from the reference —
  plum `#310622`, cream `#F2F3EB`, ink `#131D38`.
- **Fonts**: change the Google Fonts `<link>` and the three `--f-*` tokens.
### How `--accent` resolves
It is plum by default, which vanishes on the dark sections — so:
```css
[data-tone="dark"]{ --accent:#E5CFDC; }   /* light tint on dark fields */
body.is-night   { --accent:var(--plum-lt); }
```
Every section declares `data-tone="dark|light"`, which also drives the nav and
rail colour flip in `initProgress()`. **Set it on any section you add.**
## 3. Wiring the contact form
`initForm()` in `main.js` validates, then fakes the request with a
`setTimeout`. Replace that timeout with your `fetch` — the loading, success and
error states are already built and styled.
---
## 4. Motion reference
| Where | Behaviour |
|---|---|
| Preloader | plum field, ghost script, lockup assembles, line fills |
| Arch reveal | doorway (26% × 42%, semicircular crown) grows to the full viewport and flattens to `--round` |
| Global | Lenis smooth scroll, `1 - (1-t)³`, duration 1.1 |
| Headings | SplitType lines, `yPercent 120 → 0`, 0.07s stagger, once |
| Hero headline | SplitType **chars**, 0.035s stagger, script line trails |
| Images | clip-path wipe + inner `scale 1.15 → 1` over ~1.3s |
| Arch wipes | dome in the next section's colour swells from the bottom, label on a curved `textPath` |
| Drift type | display lines translate X against scroll (`data-drift`) |
| Three reasons | pinned 3 viewports, scrubbed crossfade, slide counter |
| Map | route reveals through an animated `clipPath`, pins pop in sequence |
| Residences | pinned, track translated horizontally against vertical scroll |
| Amenities | pinned full-bleed; scroll drives the list, list drives the photo |
| Final CTA | scrubbed `scale 1 → 1.06` parallax zoom |
### The arch reveal
The hero photo is `background-size:cover` **on the arch itself**, not on a
parent. So widening the arch pulls the scene back on its own — the zoom-out is
a consequence of the geometry, not a second tween. Keep it that way.
> **Naming gotcha:** the hero's arch is `.archway`, *not* `.arch` — the
> architecture section already owns `.arch`. They collided once and it
> absolutely-positioned that whole section over the hero.
### Reusable primitives
**Arch wipe** — the signature transition. Colour is data-driven:
```html
<div class="wipe" data-wipe style="--wipe-to:var(--plum); --wipe-ink:#fff">
  <div class="wipe__dome">…curved label + ornament…</div>
</div>
```
**Drift** — `data-drift="-22"` travels the element −22% of its own width across
its section's scroll range. Positive drifts right (enters from the left). Give
the element a width over 100% so there is always something to reveal, and wrap
it in `.drift-wrap` to clip.
**Ring CTA** — `.ring` with an inline `<svg><circle stroke-dasharray="52 26">`;
the gaps rotate, faster on hover.
### ⚠ refreshPriority — read before adding any scroll trigger
Pins insert spacer height, and that **only happens during refresh**. Any trigger
positioned *below* a pinned section must refresh *after* it, or it measures the
un-spaced layout and freezes at stale `start`/`end` values.
This is not theoretical — the amenity list froze on its last item, and all four
wipes plus all three drifts were silently mis-positioned by ~3700px (exactly the
two pin spacers). So:
- the two pins carry `refreshPriority: 1`
- wipes, drifts and the amenity list carry `refreshPriority: -1`
Keep that ordering. To check: every `top top` / `top bottom` trigger's `start`
should equal its element's true document offset.
### The `data-anim` gate
Anything that starts hidden (clip-reveals, map pins, menu links, wipes) is
scoped to `html[data-anim]`, which `main.js` sets **only** when GSAP is present
and the visitor hasn't asked for reduced motion. If the CDN fails or
`prefers-reduced-motion` is set, the attribute is never added and the page
renders complete and static. Keep new start-states inside that gate.
It is an *attribute*, not a class, deliberately: **Lenis reassigns
`<html>.className` on every tick** and would wipe a class.
### Two SVG gotchas worth preserving
- **Map pins** put their positioning `translate()` on the outer `<g>` and the
  scale animation on an inner `<g>`. GSAP rewrites the transform of whatever it
  animates, so scaling the positioned group displaces the pin permanently.
- **Map labels** are HTML positioned over the SVG. `placeLabels()` measures each
  pin and writes the label's `left`/`top`, re-running on resize and after the
  reveal — do not go back to hardcoded percentages.
### Scrims are load-bearing
`.hero__scrim` carries a centre vignette, not just top/bottom bands. Real
photography is brightest exactly where the headline sits, and the white lockup
disappears against pale limestone without it. If you change the hero image,
re-check the headline contrast.
---
## 5. Responsive
Breakpoints at **1240 / 1024 / 768 / 480**.
Below 768:
- the residences section unpins and stacks — the guard in `initTypes()` and the
  media query **must stay in sync**
- the hero's day/night toggle drops to its own centred row
- the amenities list and statement move to the left gutter, chip hidden
- the Golden Mile grid collapses to one column
## 6. Bougainvillea overlays
The cream sections carry a decorative bougainvillea cluster — currently a
hand-drawn inline `<svg class="floral">` stand-in. With a real transparent
cutout, replace it in one place:
```css
.floral{ background:url('../img/bougainvillea.png') center/contain no-repeat; }
```
…and delete the inline `<svg>` children. Position with the
`--tl / --tr / --bl / --br` corner modifiers.
## 7. Why the line-art is hand-authored
The logo, coastline, map route, pins and clouds are inline SVG rather than
generated images, because they're animated by **path length and clip geometry**.
They need real vector paths — an image generator cannot produce those.
---
## 8. Before launch
- [ ] **Replace all 26 image slots** — currently AI placeholders (see §1)
- [ ] Re-check hero headline contrast against the new photography
- [ ] Drop in the ambient loop, or leave it out (it self-removes)
- [ ] Self-host GSAP, Lenis, SplitType and the fonts
- [ ] Point the form at a real endpoint
- [ ] Fill in privacy / terms links and the social URLs
- [ ] Swap the flower SVGs and the `<title>` / meta description
- [ ] Add `og:` / `twitter:` meta tags and a favicon
- [ ] Confirm the brand name is yours everywhere (`grep -i solara`)
