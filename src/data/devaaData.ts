export type WireCategory = "stitching" | "book" | "steel" | "other";

export interface WireProduct {
  id: string;
  name: string;
  shortCode: string;
  category: WireCategory;
  categoryLabel: string;
  finish: "gi" | "brass" | "copper" | "steel" | "clay";
  description: string;
  application: string;
  image?: string;
}

export interface ScrollSceneMeta {
  index: string;
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  materialLabel: string;
  accent: string;
}

export const COMPANY = {
  name: "Devaa Industries",
  brand: "M WIRE",
  tagline: "It Complete The Box",
  legacyHeadline: "Precision Wire. Built to Bind.",
  legacySummary:
    "Trusted by corrugated box makers, printers, and industrial plants across India. We draw, anneal, flatten, and galvanize high-consistency stitching and specialty steel wires under one roof.",
  established: 1989,
  locationShort: "MIDC Area, Ahmednagar, Maharashtra",
  address: "Office W 31. (A), MIDC Area, Ahmednagar, Maharashtra - 414 111, India",
  phones: ["+91 98220 69696", "+91 97636 36421"],
  email: "devaaind1970@gmail.com",
  hours: "Mon – Sat: 9:00 AM – 6:00 PM",
  legacyNote:
    "Founded in 1989 — three generations of focused industrial stitching wire manufacturing.",
  // Verified founding year is highlighted first; public site listings reconcile separately
  stats: [
    { value: "1989", label: "Established Year", note: "Verified founding year" },
    { value: "3 Gen", label: "Manufacturing Legacy", note: "Family-owned continuity" },
    { value: "22", label: "Wire Variants", note: "Across 4 core categories" },
    { value: "100 ft", label: "Hot-Dip GI Lines (×2)", note: "Listed plant infrastructure" }
  ]
};

export const SCROLL_SCENES: ScrollSceneMeta[] = [
  {
    index: "01",
    id: "scene-coil",
    tag: "SCENE 01 / THE COIL",
    title: "Galvanized precision wound for uninterrupted runs.",
    subtitle:
      "A heavy metallic coil suspended in controlled lighting. Scroll to move closer and inspect layered strand geometry.",
    materialLabel: "MAT / HDGI ZINC-COATED STEEL",
    accent: "#248BFF"
  },
  {
    index: "02",
    id: "scene-unfold",
    tag: "SCENE 02 / THE WIRE UNFOLDS",
    title: "One continuous strand. Zero erratic cast.",
    subtitle:
      "Individual wire helices open smoothly along a spatial curve — visualizing consistent draw, feed stability, and tension.",
    materialLabel: "FLOW / CONTINUOUS STRAND VECTOR",
    accent: "#C7CED5"
  },
  {
    index: "03",
    id: "scene-materials",
    tag: "SCENE 03 / MATERIAL TRANSFORMATION",
    title: "Four core finishes engineered for real environments.",
    subtitle:
      "Transitioning across galvanized steel, brass-plated NTBC, copper-cladded CCMS, and corrosion-resistant stainless wire.",
    materialLabel: "FINISH / GI · NTBC · CCMS · SS",
    accent: "#C99A4A"
  },
  {
    index: "04",
    id: "scene-industrial",
    tag: "SCENE 04 / INDUSTRIAL EXPERIENCE",
    title: "Conceptual wire handling through precision rollers.",
    subtitle:
      "Illustrative industrial roller geometry showing controlled wire travel. Not a CAD replica of proprietary machinery.",
    materialLabel: "CONCEPT / ILLUSTRATIVE ROLLER PATH",
    accent: "#248BFF"
  },
  {
    index: "05",
    id: "scene-clay",
    tag: "SCENE 05 / CLAY 3D EXPERIENCE",
    title: "Soft sculpted precision meets industrial steel.",
    subtitle:
      "Matte pearl-white clay rings and rounded structural forms express the care, honesty, and tactile reliability behind every coil.",
    materialLabel: "FORM / PEARL CLAY SCULPTURE",
    accent: "#F2F4F6"
  },
  {
    index: "06",
    id: "scene-final",
    tag: "SCENE 06 / FINAL FORMATION",
    title: "Let’s build stronger connections.",
    subtitle:
      "Strands converge back into a balanced, finished metallic coil ready for corrugated packaging, binding, and global industry.",
    materialLabel: "STATUS / READY FOR ENQUIRY",
    accent: "#248BFF"
  }
];

export const PRODUCT_CATEGORIES: { id: "all" | WireCategory; label: string }[] = [
  { id: "all", label: "All Products" },
  { id: "stitching", label: "Stitching Wire" },
  { id: "book", label: "Book Stitching" },
  { id: "steel", label: "Steel Wire" },
  { id: "other", label: "Other Wire" }
];

export const WIRE_PRODUCTS: WireProduct[] = [
  // Stitching Wire
  {
    id: "hdgi-flat",
    name: "Hot Deep Galvanized Flat Stitching Wire",
    shortCode: "HDGI",
    category: "stitching",
    categoryLabel: "Stitching Wire",
    finish: "gi",
    description:
      "Zinc-coated flat stitching wire produced via hot-dip galvanizing for dependable box closure and corrosion resistance.",
    application: "Corrugated Boxes & Cartons",
    image: "/assets/real-wire-coils-hd.jpg"
  },
  {
    id: "ntbc-brass",
    name: "NTBC – Brass Plated Flat Stitching Wire",
    shortCode: "NTBC",
    category: "stitching",
    categoryLabel: "Stitching Wire",
    finish: "brass",
    description:
      "Warm brass-plated flat stitching wire offering clean visual finish and smooth traction on carton stitchers.",
    application: "Export & Premium Packaging"
  },
  {
    id: "ccms-copper",
    name: "CCMS – Copper Cladded Mild Steel Flat Wire",
    shortCode: "CCMS",
    category: "stitching",
    categoryLabel: "Stitching Wire",
    finish: "copper",
    description:
      "High-grade mild steel core with uniform copper cladding engineered for smooth, jam-free high-speed stitching.",
    application: "Automatic & Semi-Auto Stitchers",
    image: "/assets/real-factory-hd.jpg"
  },
  {
    id: "ss-stitching",
    name: "Stainless Steel Stitching Wire",
    shortCode: "SS",
    category: "stitching",
    categoryLabel: "Stitching Wire",
    finish: "steel",
    description:
      "Stainless steel stitching grade suited to demanding moisture-heavy and cold-storage packaging environments.",
    application: "Cold Storage & Marine Cartons"
  },
  {
    id: "rust-proof",
    name: "Rust Proof Stitching Wire",
    shortCode: "RP",
    category: "stitching",
    categoryLabel: "Stitching Wire",
    finish: "gi",
    description:
      "Protective-finish stitching wire focused on long transit life and stain-free box presentation.",
    application: "Long-Haul Industrial Packaging"
  },

  // Book Stitching Wire
  {
    id: "book-22-24-26",
    name: "Book Stitching Wire (22, 24 & 26 Gauge)",
    shortCode: "22–26G",
    category: "book",
    categoryLabel: "Book Stitching Wire",
    finish: "steel",
    description:
      "Precision round galvanized book stitching spools calibrated for clean saddle-stitching and binding output.",
    application: "Printing, Notebooks & Magazines"
  },
  {
    id: "spiral-wire",
    name: "Spiral Wire",
    shortCode: "SPIRAL",
    category: "book",
    categoryLabel: "Book Stitching Wire",
    finish: "gi",
    description:
      "Consistent-gauge wire suited for notebook, stationery, and commercial spiral-binding applications.",
    application: "Stationery & Print Binding"
  },

  // Steel Wire
  {
    id: "hb-ms",
    name: "HB Mild Steel Wire",
    shortCode: "HB",
    category: "steel",
    categoryLabel: "Steel Wire",
    finish: "steel",
    description:
      "Hard-bright drawn mild steel wire with uniform diameter control for downstream industrial forming.",
    application: "General Industrial Forming"
  },
  {
    id: "hbb-ms",
    name: "HBB Mild Steel Wire",
    shortCode: "HBB",
    category: "steel",
    categoryLabel: "Steel Wire",
    finish: "steel",
    description:
      "Bright-drawn mild steel wire prepared for consistent surface quality and processing reliability.",
    application: "Hardware & Component Units"
  },
  {
    id: "annealed-ms",
    name: "Annealed Mild Steel Wire",
    shortCode: "ANN",
    category: "steel",
    categoryLabel: "Steel Wire",
    finish: "clay",
    description:
      "Furnace-annealed mild steel wire offering soft ductility for effortless bending and tying.",
    application: "Bundling & Fabrication"
  },
  {
    id: "binding-ms",
    name: "Binding Mild Steel Wire",
    shortCode: "BIND",
    category: "steel",
    categoryLabel: "Steel Wire",
    finish: "steel",
    description:
      "Dependable tying wire engineered for construction reinforcement, packaging bales, and site bundling.",
    application: "Construction & Baling"
  },

  // Other Wire
  {
    id: "spring-steel",
    name: "Spring Steel Wire",
    shortCode: "SPR",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "steel",
    description: "Industrial spring wire category serving mechanical and hardware component makers.",
    application: "Springs & Mechanical Parts"
  },
  {
    id: "nails-wire",
    name: "Nails Wire",
    shortCode: "NAIL",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "steel",
    description: "Drawn mild steel wire stock used in nail heading and fastener manufacturing.",
    application: "Fasteners & Wire Nails"
  },
  {
    id: "spoke-wire",
    name: "Spoke Wire",
    shortCode: "SPOKE",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "steel",
    description: "Round precision wire grade suited for cycle and automotive wheel spoke production.",
    application: "Spoke Manufacturing"
  },
  {
    id: "ropes-wire",
    name: "Ropes Wire",
    shortCode: "ROPE",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "gi",
    description: "Steel wire grade manufactured for industrial stranding and wire-rope assemblies.",
    application: "Stranding & Lifting"
  },
  {
    id: "profile-wire",
    name: "Profile Wire",
    shortCode: "PROF",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "brass",
    description: "Shaped flat, square, wedge, and custom-section wires for specialized engineering needs.",
    application: "Custom Industrial Sections"
  },
  {
    id: "steel-gi",
    name: "Steel Galvanized Wire",
    shortCode: "S-GI",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "gi",
    description: "Protective zinc-coated steel wire for outdoor, structural, and utility applications.",
    application: "Utilities & Outdoor Use"
  },
  {
    id: "fire-gi",
    name: "Fire Galvanized Wire",
    shortCode: "F-GI",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "gi",
    description: "Specialized galvanized wire grade listed under Devaa Industries' industrial wire range.",
    application: "Industrial & Utility"
  },
  {
    id: "poultry-wire",
    name: "Poultry Wire",
    shortCode: "POUL",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "gi",
    description: "Fine galvanized wire designed for poultry mesh, farm enclosures, and agricultural utility.",
    application: "Agriculture & Enclosures"
  },
  {
    id: "cable-armour",
    name: "Cable Armour Wire",
    shortCode: "ARM",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "gi",
    description: "Heavy galvanized wire serving electrical power cable armouring and protection.",
    application: "Power Cable Protection"
  },
  {
    id: "concrete-wire",
    name: "Concrete Wire",
    shortCode: "CONC",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "steel",
    description: "Structural steel wire grade for concrete reinforcement and precast applications.",
    application: "Civil & Precast Concrete"
  },
  {
    id: "chain-link",
    name: "Chain Link Wire / Chain Wire",
    shortCode: "LINK",
    category: "other",
    categoryLabel: "Other Wire",
    finish: "gi",
    description: "Galvanized wire engineered for woven chain-link perimeter fencing and security boundaries.",
    application: "Fencing & Boundaries"
  }
];

export const PROCESS_STAGES = [
  {
    num: "01",
    label: "Wire Drawing",
    note: "6 mm to 1.3 mm · 6 SLM lines",
    description:
      "Two breakdown lines draw 6 mm rod to 2.5 mm; four precision lines continue drawing down to 1.3 mm.",
    input: "6 mm wire rod",
    operation: "Breakdown drawing, followed by precision drawing through six SLM lines.",
    output: "Drawn wire from 2.5 mm down to 1.3 mm."
  },
  {
    num: "02",
    label: "Annealing",
    note: "2 bell-type furnaces · softness",
    description:
      "Controlled batch annealing in two bell-type furnaces brings the wire to the required softness.",
    input: "Drawn wire",
    operation: "Bell-type furnace annealing in a controlled batch.",
    output: "Softened wire, ready for surface preparation."
  },
  {
    num: "03",
    label: "Pickling & Washing",
    note: "Surface preparation",
    description:
      "Pickling and washing prepare the wire surface before it enters the hot-dip galvanizing stage.",
    input: "Annealed wire",
    operation: "Pickling and washing for surface preparation.",
    output: "Washed wire for hot-dip galvanizing."
  },
  {
    num: "04",
    label: "Hot-Dip Galvanizing",
    note: "2 × 100 ft GI plants",
    description:
      "Twin 100 ft hot-dip galvanizing plants apply a protective zinc coating in a continuous line.",
    input: "Surface-prepared wire",
    operation: "Continuous hot-dip coating in two 100 ft GI plants.",
    output: "Galvanized wire with a protective zinc coating."
  },
  {
    num: "05",
    label: "Flattening",
    note: "4 flattening mills",
    description:
      "Four flattening mills roll galvanized wire into the flat profile used for stitching-wire applications.",
    input: "Hot-dip galvanized wire",
    operation: "Rolling through four wire-flattening mills.",
    output: "Flat wire for stitching applications."
  },
  {
    num: "06",
    label: "Rewinding",
    note: "8 units · layer-wound 2.5 kg coils",
    description:
      "Eight re-coiling units synchronise layer-by-layer winding into small 2.5 kg coils, with electronic weight checks.",
    input: "Flattened stitching wire",
    operation: "Synchronised, layer-by-layer winding on eight re-coiling units.",
    output: "Small 2.5 kg coils, electronically weight-checked."
  },
  {
    num: "07",
    label: "Packing & Dispatch",
    note: "Lab checks & moisture-proof wrap",
    description:
      "In-house lab checks are followed by inner poly-bag and outer poly-coated-paper wrapping before dispatch.",
    input: "Finished coils",
    operation: "In-house checks, then two-layer moisture-protective packaging.",
    output: "Protected coils ready for dispatch."
  }
];

export const CLAY_VALUES = [
  {
    num: "01",
    title: "Electronic Weight Checking",
    description:
      "Every coil is electronically checked during winding for accurate net wire weight and predictable box-per-coil output."
  },
  {
    num: "02",
    title: "In-House Testing Lab",
    description:
      "Dedicated inspection checks tensile strength, elongation, galvanizing adhesion, and dimensional tolerances before dispatch."
  },
  {
    num: "03",
    title: "Moisture-Proof Packaging",
    description:
      "Inner poly bags and outer poly-coated paper block moisture and keep every coil bright and corrosion-free in transit."
  },
  {
    num: "04",
    title: "Continuous Improvement",
    description:
      "Steady investment in drawing lines, bell furnaces, galvanizing length, and flattening capacity keeps quality consistent at scale."
  },
  {
    num: "05",
    title: "Industrial Reliability",
    description:
      "Moisture-proof poly bags and poly-coated paper wrapping protect every coil from factory floor to customer stitcher head."
  }
];

export const INFRASTRUCTURE_ITEMS = [
  { qty: "02", name: "SLM Wire Drawing Machines", detail: "6 mm to 2.5 mm breakdown lines" },
  { qty: "04", name: "SLM Wire Drawing Machines", detail: "2.5 mm to 1.3 mm precision lines" },
  { qty: "02", name: "Bell Type Furnaces", detail: "Controlled batch annealing units" },
  { qty: "02", name: "Hot Dip Galvanizing Plants", detail: "100 ft continuous coating length" },
  { qty: "04", name: "Wire Flattening Mills", detail: "Flat stitching ribbon rolling" },
  { qty: "08", name: "Re-Coiling Units", detail: "Electronic weight-checked winding" },
  { qty: "12", name: "Butt Welding Machines", detail: "8 × 2 mm & 4 × 6 mm trolley type" },
  { qty: "06", name: "EOT Cranes & Hydras", detail: "2 × 5T, 2 × 3T cranes + 2 loading hydras" }
];

export const APPLICATION_SECTORS = [
  {
    title: "Corrugated Box Packaging",
    description: "Flat HDGI, NTBC, CCMS, and SS stitching wires built for high-speed carton closure."
  },
  {
    title: "Printing & Bookbinding",
    description: "22, 24, and 26 gauge round book stitching and spiral wires for clean saddle-binding."
  },
  {
    title: "Construction & Baling",
    description: "Annealed, binding, HB, HBB, and concrete wire grades for industrial site utility."
  },
  {
    title: "Agriculture & Fencing",
    description: "Poultry mesh, galvanized, and chain-link wires engineered for outdoor longevity."
  },
  {
    title: "Power Cables & Hardware",
    description: "Cable armour, nails, spoke, spring steel, and custom profile wire sections."
  }
];
