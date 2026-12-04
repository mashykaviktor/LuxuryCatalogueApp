# Product photography manifest

This repo currently uses `picsum.photos` placeholder images (`src/api/fixtures.ts`),
which are generic, unrelated stock photos — not representative of the products
they're attached to. This document is the asset manifest and generation-prompt
set needed to replace them with consistent, product-accurate photography, per
`docs/BRIEF.md`'s "quiet luxury / editorial minimalism" direction. No image
generation tool is available in the environment that produced this repo, so
these prompts are meant to be run through whatever image generator you have
access to; once files exist at the paths below, the asset-loading code
(`src/api/fixtures.ts` + a local `assets/products/` tree) can be wired up as a
separate, reviewable change.

## Shared art direction (prepend to every prompt)

> Studio product photography of a fictional luxury accessory, shot for a
> quiet-luxury editorial catalogue. Warm neutral studio background (soft
> ivory/sand, not pure white), soft directional lighting from upper left,
> natural soft shadow beneath the product, no harsh reflections. Realistic
> material texture (grain, stitching, hardware) rendered accurately and
> consistently with the product's actual materials. Centered, consistent
> scale and framing across all angles of the same product. 4:5 portrait
> aspect ratio. No text, no watermark, no logo, no brand marks, no human
> models, no hands, no unrelated props or scenery. Photorealistic, not
> illustrated.

## Per-product manifest

Each product gets images at `assets/products/<slug>/<angle>.webp`, matching
the image count already present in `src/api/fixtures.ts` so no product gains
or loses images relative to today.

---

### maison-arlo-structured-shoulder-bag — MAISON ARLO, Structured Shoulder Bag
*Box-calf leather, hand-finished edges, brushed gold hardware.*

| File | Angle | Prompt (append to shared direction) |
|---|---|---|
| `front.webp` | Front, three-quarter | A structured box-calf leather shoulder bag, rigid rectangular silhouette, short top handle plus a separate shoulder strap, brushed gold hardware at the clasp and strap rings, deep espresso-brown leather, shown front-facing at a slight three-quarter angle. |
| `side.webp` | Side profile | The same bag from a side profile, showing its structured depth and the shoulder strap's drop, same lighting and background. |
| `detail.webp` | Detail/macro | Macro close-up on the bag's brushed gold clasp hardware and the hand-finished edge stitching of the box-calf leather, filling most of the frame. |

---

### vellum-co-mini-crossbody — VELLUM & CO, Mini Crossbody
*Grained leather in a compact silhouette, adjustable strap.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front | A small, compact grained-leather crossbody bag, soft rounded rectangular shape, thin adjustable strap, tan/caramel grained leather, single front flap with a small clasp, shown front-facing. |
| `detail.webp` | Detail/macro | Macro close-up on the grained leather texture and the adjustable strap's buckle/hardware. |

---

### arnaud-house-soft-tote — ARNAUD HOUSE, Soft Tote
*Unstructured nappa leather tote with a raw-edge finish.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front | An unstructured, slouchy nappa leather tote bag, soft drape, raw/unfinished edge trim, two top handles, cream or putty-colored leather, shown standing upright, front-facing. |
| `detail.webp` | Detail/macro | Macro close-up on the tote's raw-edge leather finish and the soft nappa grain. |

---

### luca-ferrand-leather-loafer — LUCA FERRAND, Leather Loafer
*Hand-stitched apron toe, leather sole, made in a small atelier run.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front, pair | A pair of men's leather penny loafers with a hand-stitched apron toe, dark brown calfskin, leather sole, shown as a pair angled slightly toward camera. |
| `side.webp` | Side, single shoe | A single loafer from the same pair, shown in profile to show the leather sole edge and heel construction. |
| `detail.webp` | Detail/macro | Macro close-up on the hand-stitched apron toe seam and leather grain. |

---

### orsini-suede-ankle-boot — ORSINI, Suede Ankle Boot
*Brushed suede, block heel, interior zip.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front, pair | A pair of women's suede ankle boots, brushed taupe/grey suede, block heel, rounded toe, shown as a pair angled toward camera. |
| `detail.webp` | Detail/macro | Macro close-up on the block heel and the brushed suede texture, with the interior zip pull visible. |

---

### belmore-classic-derby — BELMORE, Classic Derby
*Goodyear-welted calfskin derby in a near-black espresso.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front, pair | A pair of men's derby shoes, near-black espresso calfskin, visible Goodyear welt stitching along the sole edge, classic open lacing, shown as a pair angled toward camera. |
| `detail.webp` | Detail/macro | Macro close-up on the Goodyear welt stitching where the upper meets the sole. |

---

### hartwell-automatic-field-watch-38mm — HARTWELL, Automatic Field Watch 38mm
*In-house automatic movement, sapphire crystal, 100m water resistance.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front, face-on | A 38mm field watch, matte olive or black dial with luminous hour markers, steel case, canvas or leather strap, shown face-on and centered. |
| `side.webp` | Side profile | The same watch from a low side angle, showing the case height, crown, and crystal dome. |
| `detail.webp` | Detail/macro | Macro close-up on the dial's hour markers and the crown/case side texture. |

---

### selkirk-vane-chronograph-steel — SELKIRK & VANE, Chronograph Steel
*Brushed steel case, tachymeter bezel, integrated bracelet.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front, face-on | A steel chronograph watch, brushed steel case and integrated bracelet, black dial with a tachymeter bezel and three sub-dials, shown face-on and centered. |
| `detail.webp` | Detail/macro | Macro close-up on the tachymeter bezel markings and the brushed steel bracelet links. |

---

### the-orrery-co-moonphase-dress-watch — THE ORRERY CO, Moonphase Dress Watch
*Hand-wound moonphase complication, 36mm case, alligator strap.*

| File | Angle | Prompt |
|---|---|---|
| `front.webp` | Front, face-on | A refined 36mm dress watch with a moonphase complication visible at 6 o'clock, cream or silver dial, thin case, dark brown alligator-pattern strap, shown face-on and centered. |
| `detail.webp` | Detail/macro | Macro close-up on the moonphase complication window and the alligator-pattern strap texture. |

---

## Notes for whoever generates these

- Keep the same fictional brand/product per row — don't substitute a real
  luxury brand's actual design, and don't include any logo or wordmark in the
  image itself (brand name is set in text, in `fixtures.ts`, not rendered on
  the product).
- Generate all images for one product back-to-back in the same tool session
  where possible — this is the cheapest way to get consistent lighting/color
  grading across a product's own angle set, more important than consistency
  *between* different products.
- Export as `.webp`, 4:5 (e.g. 1000×1250px is a reasonable target — matches
  the 800×1000 the picsum placeholders currently use).
- Once files land at `assets/products/<slug>/<angle>.webp`, the follow-up
  change wires these into `src/api/fixtures.ts` via static `require()`s (Metro
  can resolve these at bundle time) — that part isn't done yet; this document
  is the manifest only.
