# Devaa Industries (M Wire) — 7-Stage Flat Stitching Wire Manufacturing Process

> **Purpose:** Engineering & 3D-visualization specification mapping real industrial flat stitching wire manufacturing (wire drawing, bell annealing, continuous hot-dip galvanizing, tandem flattening, electronic tension-controlled winding, and moisture-proof packing) directly to the 7-stage Three.js simulation in [`src/components/WireProcessFilm.tsx`](../src/components/WireProcessFilm.tsx).
>
> **Note on verified vs. general industry facts:** Plant capacities and raw material/packing details are taken from Devaa Industries' supplied company content. General metallurgical mechanics (e.g., typical recrystallization and molten-zinc bath temperature ranges, tungsten-carbide die geometry, sinker rollers, wipe pads, and Turk's-head/edger roll mechanics) describe standard industrial flat-wire practice and are clearly distinguished from plant-specific certified specs.

---

## Process Flow Overview

```text
Stage 01: 5.5 mm Low-Carbon Wire Rod (Raw Material)   [Keep existing 3D particle scene untouched]
   │
   ▼
Stage 02: Multi-Pass SLM Wire Drawing (6 Lines · 6 mm → 1.3 mm)
   │      (Dry soap die boxes + vertical capstans + dancer arms — progressively thinner & brighter)
   ▼
Stage 03: Bell-Type Annealing Furnace (2 Furnaces)
   │      (Stationary stacked coils on hearth base + protective retort + heated outer bell hood)
   ▼
Stage 04: Continuous Hot-Dip Galvanizing (Twin 100 ft Plants)
   │      (Entry roller → submerged sinker roller in molten zinc kettle → vertical exit & wipe pads)
   ▼
Stage 05: Tandem Precision Wire Flattening (4 Mills)
   │      (Entry straightener → Stand 1 rolls → vertical edger rolls → Stand 2 mirror finish: Round → Flat)
   ▼
Stage 06: Electronic Re-Coiling & Testing Lab
   │      (Traversing layer-winder + electronic net-weight platform + overhead dimensional probe)
   ▼
Stage 07: Finished Wire Range & Moisture-Proof Packing
          (CCMS Copper · NTBC Brass · HDGI Zinc coils + 100 gsm poly bag → poly-coated paper → 3-layer/carton)
```

---

## Stage 01 — Raw Material Preparation *(Unchanged in 3D)*

- **Verified Devaa input:** Low Carbon Wire Rod **5.5 mm** procured from reputed steel mills.
- **Standard industry note:** Mill scale/rust on hot-rolled coils is typically removed via mechanical descaling or pickling/rinsing before drawing so dies stay clean and coatings adhere evenly.
- **3D representation:** **Unchanged per request.** A 12,000-particle cyan & white condensation cloud coalesces into the raw 5.5 mm dark steel wire rod coil as the visitor scrolls into `#process`.

---

## Stage 02 — Multi-Pass SLM Wire Drawing (`6 Lines · 6 mm → 1.3 mm`)

### Real Industrial Process
1. **Straight-Line Machine (SLM):** Unlike tumbling drums or stationary coils, a multi-pass SLM arranges **5–9 drawing blocks in a straight line**.
2. **Die Boxes:** Each block begins with a **rectangular steel die box** containing dry calcium/sodium stearate soap powder and a **water-cooled tungsten-carbide reducing die** with an internal narrowing cone. Pulling the steel through the cone plastically reduces its diameter (typically ~15–25% cross-sectional area reduction per pass) while elongating and work-hardening the steel.
3. **Vertical Capstans (Blocks):** Immediately after each die box stands a **vertical, hollow, water-cooled cylindrical capstan**. The drawn wire wraps **3–5 turns around the drum** for frictional traction and cooling before heading to the next die.
4. **Dancer / Sensor Arm Pulley:** Between each capstan and the next die box, a small **pivoting pulley arm** maintains constant tension and synchronizes motor speeds (since thinner wire travels faster downstream).

### What Must Appear in 3D (Stage 02)
- **NO rotating raw coil** and **NO tumbling horizontal cylinders**.
- Heavy rectangular steel **SLM machine bed** supporting **3 sequential stations**:
  - **3 dry-soap die boxes** (rectangular housings with tapered chrome carbide die inserts).
  - **3 upright vertical capstan drums** (`CylinderGeometry` aligned along the Y-axis) with **3–4 wrapped wire turns** visibly hugging each vertical drum.
  - **2 dancer tension pulley arms** positioned between blocks.
- **Single continuous progressive wire** entering **thick & dark mill-scale grey** on the left and stepping **thinner & brighter silver** after each die block.
- Subtle **glowing draw-flow pulses** moving left-to-right along the wire path to clearly communicate pulling motion. *(Minor contact sparks are subtle/absent in clean soap-drawn wire; we use clean bright flow highlights instead.)*

---

## Stage 03 — Bell-Type Annealing Furnace (`2 Furnaces`)

### Real Industrial Process
1. Heavy cold drawing work-hardens steel wire, making it too stiff and brittle to flatten cleanly or bend into staples without cracking.
2. **Stacking:** Drawn wire coils are stacked horizontally on a central **inner charge base / spindle** sitting atop an insulated **refractory hearth base** fitted with an atmosphere gas seal.
3. **Inner Retort (Muffle):** A cylindrical sealed steel cover drops over the coils, maintaining an inert/reducing protective atmosphere so the steel doesn't oxidize or scale heavily while hot.
4. **Outer Heating Bell:** The refractory-lined **bell furnace hood** (with internal radiant heating coils and top crane-lifting lugs) lowers straight down over the retort and heats the steel through controlled recrystallization *(industry typical ~600–700°C)*, relieving internal stress and restoring ductility before controlled cooling.

### What Must Appear in 3D (Stage 03)
- **Stationary stacked wire coils** resting vertically on a heavy circular **steel hearth base** (NO wild flying rotation — coils sit realistically on the furnace spindle!).
- **Inner translucent glass-steel retort bell** around the stacked coils showing the coils glowing **warm cherry-red** inside.
- **Outer ribbed industrial bell furnace hood** with **top lifting lugs** and **internal radiant glowing heater bands** smoothly lowering straight down (`+Y → 0`) onto the hearth seal as the visitor scrubs into Stage 03.

---

## Stage 04 — Continuous Hot-Dip Galvanizing (`Twin 100 ft Plants`)

### Real Industrial Process
1. Annealed wire passes straight through cleaning/pickling/fluxing steps (off-screen/upstream) and enters a **long, shallow molten zinc kettle/bath** *(industry typical ~450–480°C)*.
2. **Entry Guide Roller:** Guides bare drawn steel wire **downward at an angle** into the molten zinc.
3. **Sinker Roller / Bar:** Submerged near the bottom of the bath, forcing multiple parallel strands to stay **fully immersed beneath the molten zinc surface** for uniform metallurgical bonding (preventing buoyancy bowing or tangling).
4. **Exit & Wiping System:** Strands rise **out of the bath vertically/diagonally** and pass through **mechanical wipe pads** (compressed PTFE/para-aramid fiber pads) or **non-contact nitrogen gas knives** that strip excess molten zinc and lock in uniform coating thickness.
5. The wire transforms from **dull matte steel entering** → **bright silvery zinc-coated steel exiting**.

### What Must Appear in 3D (Stage 04)
- Long dark-steel **galvanizing kettle tank** with side structural ribs filled with a **shimmering molten silver-cyan zinc surface** (`emissive` glow + subtle ripple pulse).
- **Real curved submerged wire path (`TubeGeometry` along `CatmullRomCurve3`):**
  - Enters left as **dull annealed grey wire** → over the **left entry guide roller** → **dips DOWN below the molten zinc surface** → runs horizontally beneath the **center submerged sinker roller** → exits **UP past the vertical wipe-pad / gas-wipe gantry tower** → leaves right as **gleaming bright galvanized silver wire**!
- **3 parallel wire strands** side by side (reflecting continuous multi-strand wire galvanizing lines).
- Subtle vertical steam/fume shimmer particles rising gently from the zinc exit wipe zone (no welding sparks).

---

## Stage 05 — Tandem Precision Wire Flattening Mill (`4 Mills`)

### Real Industrial Process
Converting round galvanized wire into clean **rectangular flat stitching wire** requires controlled multi-stand cold rolling — not a single crush pass:
1. **Entry Wire Straightener:** Staggered small horizontal/vertical rollers remove coil curvature so round wire enters straight.
2. **Tandem Rolling Stands (Stand 1 & Stand 2):** Heavy cast-iron **A-frame mill housings** each hold a pair of **hardened mirrored work rolls** (top and bottom) with **top screwdown handwheels/adjusters**. Stand 1 performs the initial vertical flattening reduction; Stand 2 finishes thickness and mirror surface gloss.
3. **Vertical Edger Rolls (Between Stands):** When a round wire flattens vertically, metal spreads sideways (which would cause bulged "dog-bone" edges). **Vertical side-edger rolls** between Stand 1 and Stand 2 squeeze the sides simultaneously to form clean, parallel edges that feed smoothly through box-stitching heads.
4. **Cooling / Lubrication:** Light rolling oil/emulsion cools the rolls and preserves zinc brightness (no sparks!).

### What Must Appear in 3D (Stage 05)
- Heavy industrial **machine base** carrying:
  - **Entry 3-roller straightener** on the far left.
  - **Stand 1** (dark-steel A-frame housing, twin mirrored horizontal work rolls, twin top screwdown pillars).
  - **Center Vertical Edger Unit** (twin upright chrome rollers flanking the wire sideways on the Y-axis).
  - **Stand 2** (twin precision horizontal finishing rolls).
- **True continuous profile transformation:**
  - Left segment (entering straightener → Stand 1): **round cylindrical galvanized wire**.
  - Middle segment (between Stand 1 → Edgers → Stand 2): **semi-oval / partially flattened band**.
  - Right segment (exiting Stand 2): **wide, razor-clean rectangular flat stitching wire ribbon** with bright metallic top highlight.
- Horizontal work rolls spin cleanly around their **Z-axis**; vertical edger rolls spin cleanly around their **Y-axis** (opposing directions matching true rolling traction).

---

## Stage 06 — Electronic Re-Coiling & Testing Lab

### Real Industrial Process
1. **Precision Layer Winding:** Finished flat stitching wire winds onto coreless coils or flanged spools under controlled tension using a **traversing guide carriage** that slides smoothly left-and-right along a threaded lead screw so every turn lays flat side-by-side without kinks or tangles.
2. **Electronic Net-Weight Verification:** **Verified Devaa process** — each coil's weight is **maintained electronically while winding** so customers receive exact **net weight** per coil.
3. **In-House Quality Inspection:** Finished samples are checked in the in-house laboratory for dimensional profile (width/thickness), coating consistency, tensile/bend behavior, and surface finish.

### What Must Appear in 3D (Stage 06)
- Precision **galvanized flat stitching coil** mounted cleanly on an **industrial horizontal winding spindle** supported by a side drive pedestal.
- **Lead-screw traversing guide carriage** sliding smoothly left ↔ right directly in front of the coil, feeding the flat silver wire strand cleanly into the coil face.
- **Digital electronic net-weight platform** positioned directly underneath the coil housing with an illuminated **cyan load-cell readout strip**.
- Overhead **vertical ruby-tip inspection probe** gently hovering/scanning above the coil rim to check flat-profile consistency.
- **3D-projected callouts:** `IN-HOUSE LAB CHECK` & `ELECTRONIC NET WEIGHT`.

---

## Stage 07 — Finished Wire Range & Moisture-Proof Packing

### Real Industrial Process
- **Verified Devaa flagship finishes:**
  1. **CCMS** — Copper Cladded Mild Steel Flat Stitching Wire
  2. **NTBC** — Brass Plated Flat Stitching Wire
  3. **HDGI** — Hot Dip Galvanized Flat Stitching Wire
- **Verified Devaa 3-layer moisture-proof packing sequence:**
  1. **Inner layer:** `100 gsm` poly bag directly shielding the wire coil.
  2. **Barrier layer:** Wrapped in poly-coated paper to block ambient moisture.
  3. **Outer packing:** Three-layer poly bag **OR** corrugated carton box per customer requirement.

### What Must Appear in 3D (Stage 07)
- Clean **industrial presentation plinth / pallet base** displaying the finished **trio of flat stitching coils**:
  - **CCMS Copper** (`#B86B43`) on the left
  - **NTBC Brass** (`#C8A84E`) prominently centered slightly forward
  - **HDGI Zinc** (`#D1D7DD`) on the right
- Subtle **translucent protective moisture-barrier ring/wrap** (`100 gsm poly bag` visual cue) floating gently around the base edge of the hero brass/silver coil.
- Bloom fades softer so the metallic wire strands read razor-sharp, with **3D-projected callouts**: `CCMS COPPER`, `NTBC BRASS`, `HDGI ZINC`, and `100 GSM MOISTURE-PROOF PACK`.

---

## Sources & References Used
- Multi-pass SLM drawing machine (capstans, dry soap die boxes, dancer/VFD sync) — industrial wire-drawing references (`shivastechnology.com`, `wiredrawing.co.in`, `niir.org`).
- Bell-type annealing furnace (hearth base, inner protective retort, outer heated hood) — standard steel-wire heat treatment references (`newenglandwire.com`, `afacelik.com.tr`).
- Continuous hot-dip galvanizing line (zinc kettle, sinker roller, wipe pads / nitrogen gas wipes) — galvanizing line references (`qedwire.com`, `galvinfo.com`, `wirekoerner.com`).
- Tandem flat-wire rolling mill (straightener, 2-high stands, vertical edger rolls, traversing spooler) — rolling mill references (`fenn-torin.com`, `paramountconductors.com`, `introllingmills.com`).
- Devaa Industries verified plant & packing facts — user-supplied **About Us**, **Packing**, **Raw Materials**, and **Infrastructure** specifications.
