# Image slot prompts

One prompt per `--img` slot in `assets/css/main.css` (§0 IMAGE SLOTS). Generated
via Higgsfield (`nano_banana_2`, 2k). Save each result as the slot name, e.g.
`hero-day.webp`, then flip the slot from a gradient to a file:

```css
[data-img="hero-day"] { --img: url('../img/hero-day.webp'); }
```

## House style

Append to every prompt so the set reads as one shoot:

> Warm sand, cream and soft terracotta palette with deep shade. Natural light,
> medium format, editorial real-estate photography, calm and unpeopled unless
> stated. No text, no watermark, no signage, no logos.

Deliberately **not** the site's plum — the plum is UI chrome; the photography
stays warm so the arch wipes read as a colour shift against it.

---

## Hero (16:9)

| Slot | Prompt |
|---|---|
| `hero-day` | Contemporary Mediterranean residence near Estepona, late golden afternoon. Pale limestone and lime-washed white volumes, deep shaded terraces, tall slim openings. Mature olives, cypress, magenta bougainvillea over the walls. Calm sea on the horizon beyond low hills. Long raking sunlight, gentle haze. |
| `hero-night` | **Same camera position and framing as `hero-day`**, shot at blue hour. Warm interior light spilling from the openings onto the terraces, pool lit from below, sky deep indigo with the last band of orange at the horizon. Landscape uplighting in the olives. |

> `hero-night` must match `hero-day`'s crop — they crossfade under the day/night
> toggle. Generate `hero-day` first, then pass its `job_id` as an `image`
> reference so the geometry holds.

## Three reasons — full-bleed backgrounds (16:9)

| Slot | Prompt |
|---|---|
| `reason-1` | Coastal approach road to a gated residential community, umbrella pines and low stone walls, sea glinting between the trees, mid-morning. |
| `reason-2` | Close architectural detail: natural stone facade with a deep window reveal casting a hard shadow, lime-washed wall beside it, a single olive branch entering frame. |
| `reason-3` | Garden courtyard between low residential buildings, gravel path, mature planting, no corridors — quiet, private, late afternoon shade. |

## Concept (21:9 wide)

| Slot | Prompt |
|---|---|
| `concept` | Wide establishing view of a boutique gated community of low white residences stepped into a hillside, gardens between the blocks, sea beyond. Soft overcast-bright light. |

## Masterplan strip (4:3)

| Slot | Prompt |
|---|---|
| `plan-1` | Aerial three-quarter view of the residential site stepped down a hillside toward the coast. |
| `plan-2` | Landscaped central garden spine between buildings, seen from above. |
| `plan-3` | Pool terrace and pergola from above, loungers casting long shadows. |
| `plan-4` | Entrance gate and arrival court, planting either side, from above. |
| `plan-5` | Roof solariums with pergolas, sea horizon beyond, from above. |

## Residence typologies (4:5 portrait)

| Slot | Prompt |
|---|---|
| `type-1` | Interior of a bright apartment living room opening to a deep terrace through full-height sliding glass, sea light, minimal warm furnishing. |
| `type-2` | Ground-floor residence where the living room opens level onto a private terrace and then into communal gardens, planting close to the glass. |
| `type-3` | Penthouse duplex interior with an open stair and a private rooftop solarium above, uninterrupted sea view. |

## Amenities (16:9)

| Slot | Prompt |
|---|---|
| `am-1` | Gated entrance to the community at dusk, stone piers, planting, warm lighting, discreet and residential rather than institutional. |
| `am-2` | Saltwater pool at evening, lit from within, pergola and loungers, planted terraces stepping up behind, deep blue-green water. |
| `am-3` | Covered parking below grade, clean concrete, warm strip lighting, EV charge points on the wall. |
| `am-4` | Residents' spa and gym, lime plaster walls, timber, soft daylight from a high slot window, sauna glass beyond. |
| `am-5` | Mature Mediterranean landscaping — olive, rosemary, cypress, bougainvillea — gravel paths, late sun through the planting. |

## Interiors collage (mixed — see grid)

| Slot | Prompt |
|---|---|
| `int-1` | Kitchen with a stone island and handleless pale cabinetry, morning light. |
| `int-2` | Bedroom with linen bedding, shutters half closed, striped light on the wall. |
| `int-3` | Bathroom in microcement with a stone basin and a slot window. |
| `int-4` | Deep terrace with an outdoor sofa under a pergola, bougainvillea overhead, sea beyond. |
| `int-5` | Hallway with a plastered arch opening and a single bench, hard afternoon shadow. |
| `int-6` | Dining corner beside full-height glass, table set simply, garden visible outside. |

## Final CTA (16:9)

| Slot | Prompt |
|---|---|
| `final` | Rooftop solarium at sunset looking out over the coast, low loungers, the sea taking the last light, warm and still. |
