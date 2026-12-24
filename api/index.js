var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/vercelApp.ts
import express2 from "express";

// src/data/products.ts
var HERO_CAMPAIGN_IMAGE = "/src/assets/images/hero_sterling_silver_1794825052335.jpg";
var HERO_CAROUSEL_SLIDES = [
  {
    id: "cover-1",
    image: "/src/assets/images/hero_sterling_silver_1794825052335.jpg",
    alt: "NovaJewels 925 Sterling Silver cuff bracelet, medallion necklace, and solitaire ring on travertine marble",
    label: "Signature Sculptural Silver",
    category: "all"
  },
  {
    id: "cover-2",
    image: "/src/assets/images/hero_cover_rings_1794827848513.jpg",
    alt: "NovaJewels 925 Sterling Silver six-prong solitaire ring and braided band on cool grey limestone",
    label: "925 Solitaire & Braided Rings",
    category: "rings"
  },
  {
    id: "cover-3",
    image: "/src/assets/images/hero_cover_necklaces_1794827848689.jpg",
    alt: "NovaJewels 925 Sterling Silver herringbone chains and solitaire pendants on grey alabaster blocks",
    label: "Herringbone & Pendant Chains",
    category: "necklaces"
  },
  {
    id: "cover-4",
    image: "/src/assets/images/hero_cover_bracelets_sets_1794827848894.jpg",
    alt: "NovaJewels 925 Sterling Silver tennis bracelet, sculpted hoops, and pendant set on dove-grey slate",
    label: "Tennis Bracelets & Hoops",
    category: "bracelets"
  },
  {
    id: "cover-5",
    image: "/src/assets/images/cat_silver_earrings_1794825054162.jpg",
    alt: "NovaJewels 925 Sterling Silver satin hoop and articulated teardrop earrings",
    label: "Teardrop & Statement Earrings",
    category: "earrings"
  },
  {
    id: "cover-6",
    image: "/src/assets/images/cat_silver_studs_1794825055188.jpg",
    alt: "NovaJewels 925 Sterling Silver American zircon brilliant cut ear studs",
    label: "American Zircon Ear Studs",
    category: "ear-studs"
  },
  {
    id: "cover-7",
    image: "/src/assets/images/cat_silver_sets_1794825055192.jpg",
    alt: "NovaJewels 925 Sterling Silver matched trio pendant, earring, and bracelet set",
    label: "Matched 925 Gift Parures",
    category: "jewelry-sets"
  }
];
var ATELIER_WORKBENCH_IMAGE = "/src/assets/images/atelier_craftsmanship_1794825055602.jpg";
var IMG_RINGS = "/src/assets/images/cat_silver_rings_1794825052632.jpg";
var IMG_NECKLACES = "/src/assets/images/cat_silver_necklaces_1794825053538.jpg";
var IMG_BRACELETS = "/src/assets/images/cat_silver_bracelets_1794825053590.jpg";
var IMG_EARRINGS = "/src/assets/images/cat_silver_earrings_1794825054162.jpg";
var IMG_STUDS = "/src/assets/images/cat_silver_studs_1794825055188.jpg";
var IMG_SETS = "/src/assets/images/cat_silver_sets_1794825055192.jpg";
var IMG_PENDANT = "/src/assets/images/product_silver_pendant_1794825055397.jpg";
var CATEGORIES = [
  {
    slug: "rings",
    name: "925 Sterling Silver Rings",
    shortName: "Rings",
    subtitle: "Solitaires, Halo & Men's Rings",
    description: "Precision-cast 925 silver bands and bezel-set stones finished in mirror rhodium.",
    image: IMG_RINGS
  },
  {
    slug: "necklaces",
    name: "Necklaces",
    shortName: "Necklaces",
    subtitle: "925 Silver Chains & Locket Pendants",
    description: "Fluid Italian box and herringbone chains balanced with architectural silver medallions.",
    image: IMG_NECKLACES
  },
  {
    slug: "bracelets",
    name: "Bracelets",
    shortName: "Bracelets",
    subtitle: "Tennis, Chain & Mesh Bracelets",
    description: "Articulated pav\xE9 tennis bracelets and hand-formed 925 sterling wrist cuffs.",
    image: IMG_BRACELETS
  },
  {
    slug: "earrings",
    name: "Earrings",
    shortName: "Earrings",
    subtitle: "Teardrop & Statement Earrings",
    description: "Hollow-core lightweight hoops and elongated silver teardrops for effortless drape.",
    image: IMG_EARRINGS
  },
  {
    slug: "ear-studs",
    name: "Ear Studs",
    shortName: "Ear Studs",
    subtitle: "Lab-Grown Moissanite & Everyday Pav\xE9",
    description: "Hypoallergenic 925 silver posts set with optical-grade stones and satin planes.",
    image: IMG_STUDS
  },
  {
    slug: "jewelry-sets",
    name: "Jewelry Sets",
    shortName: "Jewelry Sets",
    subtitle: "Pendant Sets & Bridal Necklace Sets",
    description: "Matched necklace, earring, and bracelet ensembles boxed for milestone occasions.",
    image: IMG_SETS
  }
];
var PRODUCTS = [
  {
    id: "celeste-solitaire-ring",
    sku: "NJ-RG-101",
    name: "Royal Solitaire Silver Ring",
    category: "rings",
    categoryLabel: "925 Sterling Silver Rings",
    price: 5e3,
    shortTag: "Best Seller",
    isBestSeller: true,
    inStock: true,
    description: "Hand-finished in solid 925 sterling silver, the Royal Solitaire Silver Ring elevates a 6.5mm brilliant-cut optical zirconia in a refined six-prong gallery. Coated with multi-micron rhodium for platinum-grade brilliance and lasting tarnish resistance.",
    craftDetails: [
      "Solid 925 sterling silver shank with comfort-fit interior contour",
      "6.5mm (1.0 ct equivalent) hand-set VVS optical cubic zirconia",
      "Rhodium electroplated to prevent oxidation and preserve mirror luster",
      "Available in full Asia ring sizes 10 to 22 (10, 12, 14, 16, 18, 20, 22)",
      "Individually stamped with the official NovaJewels 925 hallmark"
    ],
    sizes: ["10", "12", "14", "16", "18", "20", "22"],
    sizeLabel: "Ring Size (Asia)",
    image: IMG_RINGS,
    views: [
      { id: "front", label: "Angle 1", image: IMG_RINGS, objectPosition: "32% 55%", zoomScale: 1.05 },
      { id: "macro", label: "Angle 2", image: "/src/assets/images/hero_cover_rings_1794827848513.jpg", objectPosition: "42% 55%", zoomScale: 1.15 },
      { id: "hallmark", label: "Angle 3", image: IMG_RINGS, objectPosition: "35% 62%", zoomScale: 1.55 },
      { id: "editorial", label: "Angle 4", image: HERO_CAMPAIGN_IMAGE, objectPosition: "74% 62%", zoomScale: 1.25 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Anti-Tarnish White Rhodium",
      weightGrams: "3.8 g",
      gemstone: "6.5mm Hearts & Arrows Optical Zirconia",
      dimensions: "Band width 2.1mm \xB7 Crown height 5.4mm",
      availableSizes: "Asia 10 \u2013 22 (10, 12, 14, 16, 18, 20, 22)",
      hallmark: 'Stamped "925" + NovaJewels Crest',
      careNote: "Wipe gently with the included treated silver cloth after wear."
    }
  },
  {
    id: "imperial-crown-pave-ring",
    sku: "NJ-RG-108",
    name: "Imperial Crown Pav\xE9 Silver Ring",
    category: "rings",
    categoryLabel: "925 Sterling Silver Rings",
    price: 12500,
    compareAtPrice: 14800,
    shortTag: "Best Seller",
    isBestSeller: true,
    inStock: true,
    description: "Sculpted in solid 925 sterling silver with a regal lotus-petal crown and micro-pav\xE9 cathedral shoulders. Centering a brilliant-cut American Zircon under triple-plated white rhodium for enduring diamond-like sparkle.",
    craftDetails: [
      "Solid 925 sterling silver cathedral band with tapered comfort-fit interior",
      "Lotus-prong gallery hand-set with 36 micro-pav\xE9 American Zircon accents",
      "White rhodium finish for mirror shine and scratch & tarnish protection",
      "Available in full Asia ring sizes 10 to 22 (10, 12, 14, 16, 18, 20, 22)",
      "Individually stamped with the official NovaJewels 925 hallmark"
    ],
    sizes: ["10", "12", "14", "16", "18", "20", "22"],
    sizeLabel: "Ring Size (Asia)",
    image: "/assets/aistudio/1_20261205_034500_0000_548948e7.png",
    imageFit: "contain",
    imagePosition: "50% 50%",
    views: [
      { id: "front", label: "Full View", image: "/assets/aistudio/1_20261205_034500_0000_548948e7.png", objectFit: "contain", objectPosition: "50% 50%", zoomScale: 1 },
      { id: "gallery", label: "Lotus Gallery Zoom", image: "/assets/aistudio/1_20261205_034500_0000_548948e7.png", objectPosition: "50% 52%", zoomScale: 1.45 },
      { id: "shank", label: "Pav\xE9 Shoulders", image: "/assets/aistudio/1_20261205_034500_0000_548948e7.png", objectPosition: "50% 72%", zoomScale: 1.35 },
      { id: "crown", label: "Ring Showcase", image: "/assets/aistudio/1_20261205_034500_0000_548948e7.png", objectPosition: "50% 62%", zoomScale: 1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Anti-Tarnish White Rhodium",
      weightGrams: "4.4 g",
      gemstone: "Lotus-Crown & Micro-Pav\xE9 American Zircon",
      dimensions: "Crown height 7.2mm \xB7 Band width 2.4mm",
      availableSizes: "Asia 10 \u2013 22 (10, 12, 14, 16, 18, 20, 22)",
      hallmark: 'Stamped "925" + NovaJewels Crest',
      careNote: "Wipe gently with the included treated silver cloth after wear."
    }
  },
  {
    id: "torc-braided-band",
    sku: "NJ-RG-104",
    name: "Vespera Braided 925 Band",
    category: "rings",
    categoryLabel: "925 Sterling Silver Rings",
    price: 14500,
    shortTag: "New Arrival",
    isNewArrival: true,
    inStock: true,
    description: "Woven from three solid strands of drawn 925 sterling silver wire and fused seamlessly for structural integrity. The Vespera Band wears effortlessly solo or stacked beside a solitaire.",
    craftDetails: [
      "Three-strand hand-braided 925 sterling silver silhouette",
      "High-polish bevels catch directional light across every twist",
      "Available in full Asia ring sizes 10 to 22 (10, 12, 14, 16, 18, 20, 22)",
      "Nickel-free, lead-free, hypoallergenic alloy composition"
    ],
    sizes: ["10", "12", "14", "16", "18", "20", "22"],
    sizeLabel: "Ring Size (Asia)",
    image: IMG_RINGS,
    views: [
      { id: "front", label: "Studio Profile", image: IMG_RINGS, objectPosition: "72% 55%", zoomScale: 1.15 },
      { id: "weave", label: "Braided Detail", image: IMG_RINGS, objectPosition: "70% 60%", zoomScale: 1.55 },
      { id: "hallmark", label: "Inner Hallmark", image: IMG_RINGS, objectPosition: "68% 48%", zoomScale: 1.75 },
      { id: "atelier", label: "Bench Craft", image: ATELIER_WORKBENCH_IMAGE, objectPosition: "50% 55%", zoomScale: 1.1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Mirror Rhodium Finish",
      weightGrams: "4.6 g",
      gemstone: "All-Metal Sculptural Design",
      dimensions: "Band width 4.2mm \xB7 Thickness 2.0mm",
      availableSizes: "Asia 10 \u2013 22 (10, 12, 14, 16, 18, 20, 22)",
      hallmark: 'Stamped "925" Interior Cartouche',
      careNote: "Store flat in the velvet-lined NovaJewels pouch."
    }
  },
  {
    id: "luna-medallion-necklace",
    sku: "NJ-NK-201",
    name: "Luna Hammered Medallion Necklace",
    category: "necklaces",
    categoryLabel: "Necklaces",
    price: 22500,
    shortTag: "Best Seller",
    isBestSeller: true,
    inStock: true,
    description: "An organic hand-hammered 925 sterling silver disc centering a bezel-set solitaire crystal, suspended on a diamond-cut Italian box chain that glides cleanly along the collarbone.",
    craftDetails: [
      "14mm organic hammered disc pendant in solid 925 sterling silver",
      "Diamond-cut 1.1mm Italian box chain with spring-ring clasp",
      "Dual-length jump ring allows 40cm or 45cm wear"
    ],
    sizes: ['40 cm (16")', '45 cm (18")', '50 cm (20")'],
    sizeLabel: "Chain Length",
    image: IMG_NECKLACES,
    views: [
      { id: "front", label: "Alabaster Bust View", image: IMG_NECKLACES, objectPosition: "50% 50%", zoomScale: 1 },
      { id: "pendant", label: "Medallion Macro", image: IMG_NECKLACES, objectPosition: "50% 56%", zoomScale: 1.6 },
      { id: "clasp", label: "Chain & Clasp Detail", image: IMG_NECKLACES, objectPosition: "74% 64%", zoomScale: 1.5 },
      { id: "campaign", label: "Styled Pairing", image: HERO_CAMPAIGN_IMAGE, objectPosition: "52% 65%", zoomScale: 1.15 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Rhodium Anti-Tarnish Seal",
      weightGrams: "5.4 g",
      gemstone: "3.0mm Bezel-Set Brilliant Zirconia",
      dimensions: "Pendant 14mm \xB7 Adjustable 40\u201350cm chain",
      hallmark: 'Stamped "925" on Clasp Tag & Bail',
      careNote: "Apply perfume before fastening your necklace."
    }
  },
  {
    id: "seraphina-herringbone-pendant",
    sku: "NJ-NK-208",
    name: "Seraphina Herringbone Solitaire Necklace",
    category: "necklaces",
    categoryLabel: "Necklaces",
    price: 26500,
    shortTag: "New Arrival",
    isNewArrival: true,
    inStock: true,
    description: "Fluid, mirror-flat 925 sterling silver herringbone links drape like liquid platinum around the neck, anchored by a crisp four-claw faceted solitaire drop.",
    craftDetails: [
      "Articulated 2.5mm flat herringbone chain engineered for kink resistance",
      "Removable 7mm four-claw solitaire bail pendant",
      "Hallmarked lobster clasp with welded safety ring"
    ],
    sizes: ['42 cm (16.5")', '46 cm (18")'],
    sizeLabel: "Chain Length",
    image: IMG_PENDANT,
    views: [
      { id: "front", label: "Full Chain View", image: IMG_PENDANT, objectPosition: "50% 50%", zoomScale: 1 },
      { id: "solitaire", label: "Pendant Macro", image: IMG_PENDANT, objectPosition: "68% 66%", zoomScale: 1.55 },
      { id: "hallmark", label: "925 Clasp Hallmark", image: IMG_PENDANT, objectPosition: "22% 28%", zoomScale: 1.6 },
      { id: "alt", label: "Stone Surface View", image: IMG_NECKLACES, objectPosition: "48% 54%", zoomScale: 1.1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "High-Luster White Rhodium",
      weightGrams: "7.2 g",
      gemstone: "7.0mm Cushion-Brilliance Zirconia",
      dimensions: "Chain width 2.5mm \xB7 Pendant drop 12mm",
      hallmark: 'Stamped "925" on Clasp Tab',
      careNote: "Lay flat in box compartment; avoid folding herringbone links."
    }
  },
  {
    id: "lumiere-tennis-bracelet",
    sku: "NJ-BR-301",
    name: "Lumi\xE8re Pav\xE9 925 Tennis Bracelet",
    category: "bracelets",
    categoryLabel: "Bracelets",
    price: 34500,
    shortTag: "Best Seller",
    isBestSeller: true,
    inStock: true,
    description: "Forty-eight precision-matched 3mm cubic zirconia stones articulated in individual 925 sterling silver four-prong baskets, delivering uninterrupted radiance around the wrist.",
    craftDetails: [
      "Continuous 48-stone articulated link construction for fluid movement",
      "Hidden double-safety box clasp with twin figure-eight latches",
      "Platinum-toned rhodium plating over solid 925 sterling silver"
    ],
    sizes: ['16.5 cm (6.5")', '17.8 cm (7.0")', '19.0 cm (7.5")'],
    sizeLabel: "Wrist Length",
    image: IMG_BRACELETS,
    views: [
      { id: "front", label: "Studio Profile", image: IMG_BRACELETS, objectPosition: "32% 58%", zoomScale: 1.08 },
      { id: "clasp", label: "Box Clasp & 925 Stamp", image: IMG_BRACELETS, objectPosition: "32% 45%", zoomScale: 1.65 },
      { id: "links", label: "Pav\xE9 Link Macro", image: IMG_BRACELETS, objectPosition: "24% 62%", zoomScale: 1.5 },
      { id: "pair", label: "Stacked Pairing", image: IMG_BRACELETS, objectPosition: "50% 55%", zoomScale: 1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Rhodium Mirror Coat",
      weightGrams: "11.4 g",
      gemstone: "48 \xD7 3.0mm AAAAA Optical Zirconia",
      dimensions: "Width 3.2mm \xB7 Double-latch box clasp",
      hallmark: 'Stamped "925" on Box Tongue',
      careNote: "Clean delicately with lukewarm water and soft brush."
    }
  },
  {
    id: "aether-open-cuff",
    sku: "NJ-BR-306",
    name: "Aether Sculpted Open Silver Cuff",
    category: "bracelets",
    categoryLabel: "Bracelets",
    price: 24500,
    shortTag: "New Arrival",
    isNewArrival: true,
    inStock: true,
    description: "Forged from solid 925 sterling silver rod with architectural ball terminals, the Aether Cuff balances substantial wrist presence with clean, minimalist geometry.",
    craftDetails: [
      "Solid forged 925 sterling silver torque construction",
      "Rounded terminal spheres allow smooth slip-on wear",
      "Hand-buffed to a liquid silver specular finish"
    ],
    sizes: ["Small / Medium (55mm)", "Medium / Large (62mm)"],
    sizeLabel: "Cuff Diameter",
    image: IMG_BRACELETS,
    views: [
      { id: "front", label: "Studio Profile", image: IMG_BRACELETS, objectPosition: "70% 58%", zoomScale: 1.12 },
      { id: "terminals", label: "Sphere Terminals", image: IMG_BRACELETS, objectPosition: "76% 48%", zoomScale: 1.55 },
      { id: "hallmark", label: "Interior 925 Stamp", image: IMG_BRACELETS, objectPosition: "55% 48%", zoomScale: 1.65 },
      { id: "campaign", label: "Editorial Wrist View", image: HERO_CAMPAIGN_IMAGE, objectPosition: "32% 35%", zoomScale: 1.15 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Tarnish-Shield Rhodium",
      weightGrams: "18.6 g",
      gemstone: "Solid Sterling Sculptural Metal",
      dimensions: "Bar thickness 4.5mm \xB7 Gap 26mm",
      hallmark: 'Stamped "925" Inside Cuff Arc',
      careNote: "Avoid bending repeatedly; gently adjust once for fit."
    }
  },
  {
    id: "aurora-sculpted-hoops",
    sku: "NJ-ER-401",
    name: "Aurora Sculpted Satin Hoops",
    category: "earrings",
    categoryLabel: "Earrings",
    price: 16500,
    shortTag: "Best Seller",
    isBestSeller: true,
    inStock: true,
    description: "Curved, tapered 925 sterling silver hoops engineered with an ultralight hollow core and brushed satin luster, secured by sterling butterfly tension backs.",
    craftDetails: [
      "Featherweight hollow-form 925 silver for all-day lobe comfort",
      "Satin-brushed exterior paired with polished inner walls",
      "Hypoallergenic solid 925 posts and locking butterfly clutches"
    ],
    sizes: ["22 mm Everyday"],
    sizeLabel: "Hoop Diameter",
    image: IMG_EARRINGS,
    views: [
      { id: "front", label: "Travertine View", image: IMG_EARRINGS, objectPosition: "36% 54%", zoomScale: 1.15 },
      { id: "post", label: "925 Post & Hallmark", image: IMG_EARRINGS, objectPosition: "42% 50%", zoomScale: 1.65 },
      { id: "curve", label: "Satin Finish Macro", image: IMG_EARRINGS, objectPosition: "30% 58%", zoomScale: 1.5 },
      { id: "pair", label: "Collection Context", image: IMG_EARRINGS, objectPosition: "50% 50%", zoomScale: 1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Satin Rhodium Passivation",
      weightGrams: "5.9 g (pair)",
      gemstone: "Pure Sculpted Sterling Silver",
      dimensions: "Diameter 22mm \xB7 Tapered width 6.5mm",
      hallmark: 'Stamped "925" on Inner Hoop & Butterfly Back',
      careNote: "Clean gently with a soft dry microfiber cloth."
    }
  },
  {
    id: "lyra-teardrop-drops",
    sku: "NJ-ER-405",
    name: "Lyra Articulated Teardrop Earrings",
    category: "earrings",
    categoryLabel: "Earrings",
    price: 17800,
    shortTag: "New Arrival",
    isNewArrival: true,
    inStock: true,
    description: "Two mirrored silver droplets joined by an invisible micro-link so the lower silhouette catches every movement with crisp, liquid reflection.",
    craftDetails: [
      "Articulated two-part drop creates graceful kinetic movement",
      "Mirror-polished rhodium finish resists dulling over years",
      "Centered 925 silver post sits flush against the ear"
    ],
    sizes: ["34 mm Drop"],
    sizeLabel: "Drop Length",
    image: IMG_EARRINGS,
    views: [
      { id: "front", label: "Studio View", image: IMG_EARRINGS, objectPosition: "68% 54%", zoomScale: 1.15 },
      { id: "articulation", label: "Joint & Drop Macro", image: IMG_EARRINGS, objectPosition: "66% 52%", zoomScale: 1.65 },
      { id: "silhouette", label: "Profile Highlight", image: IMG_EARRINGS, objectPosition: "73% 58%", zoomScale: 1.5 },
      { id: "pair", label: "Travertine Plinth", image: IMG_EARRINGS, objectPosition: "50% 50%", zoomScale: 1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Mirror White Rhodium",
      weightGrams: "6.4 g (pair)",
      gemstone: "Pure Sculpted Sterling Silver",
      dimensions: "Total length 34mm \xB7 Lower drop width 9mm",
      hallmark: 'Stamped "925" on Post & Clutch',
      careNote: "Remove before swimming or showering."
    }
  },
  {
    id: "solis-brilliant-studs",
    sku: "NJ-ST-501",
    name: "Solis Four-Prong 925 Ear Studs",
    category: "ear-studs",
    categoryLabel: "Ear Studs",
    price: 9800,
    shortTag: "Best Seller",
    isBestSeller: true,
    inStock: true,
    description: "Essential fine-jewelry ear studs featuring optical-grade round brilliant zirconia mounted in low-profile 925 sterling silver baskets that sit close and luminous on the ear.",
    craftDetails: [
      "Low-profile 4-prong basket maximizes light entry without snagging",
      "Solid 925 sterling silver notched posts for secure daily wear",
      "Hypoallergenic and safe for sensitive piercings"
    ],
    sizes: ["4.0 mm (0.5 ct eq.)", "6.0 mm (1.5 ct eq.)"],
    sizeLabel: "Stone Diameter",
    image: IMG_STUDS,
    views: [
      { id: "front", label: "Porcelain Tray View", image: IMG_STUDS, objectPosition: "75% 56%", zoomScale: 1.2 },
      { id: "facet", label: "Brilliant Cut Macro", image: IMG_STUDS, objectPosition: "78% 58%", zoomScale: 1.65 },
      { id: "clutches", label: "925 Post & Clutch", image: IMG_STUDS, objectPosition: "68% 48%", zoomScale: 1.6 },
      { id: "trio", label: "Size Comparison", image: IMG_STUDS, objectPosition: "55% 52%", zoomScale: 1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "White Rhodium Brightening Coat",
      weightGrams: "1.8 g (pair)",
      gemstone: "Hearts & Arrows Optical Zirconia",
      dimensions: "Choice of 4.0mm or 6.0mm stone setting",
      hallmark: 'Stamped "925" on Butterfly Back',
      careNote: "Clean facets with mild soap and warm water to restore fire."
    }
  },
  {
    id: "hexa-geometric-studs",
    sku: "NJ-ST-504",
    name: "Hexa Architectural 925 Ear Studs",
    category: "ear-studs",
    categoryLabel: "Ear Studs",
    price: 8900,
    shortTag: "New Arrival",
    isNewArrival: true,
    inStock: true,
    description: "Clean-lined hexagonal tablets hand-lapped in solid 925 sterling silver for a quiet architectural accent\u2014equally suited to primary or stacked second piercings.",
    craftDetails: [
      "Precision-beveled hexagonal faces with mirror polish",
      "Lightweight flat-back comfort geometry",
      "Crafted from 100% recycled 925 sterling silver"
    ],
    sizes: ["6.5 mm Geometric"],
    sizeLabel: "Stud Scale",
    image: IMG_STUDS,
    views: [
      { id: "front", label: "Studio View", image: IMG_STUDS, objectPosition: "24% 52%", zoomScale: 1.25 },
      { id: "edge", label: "Bevel & Polish Macro", image: IMG_STUDS, objectPosition: "20% 54%", zoomScale: 1.65 },
      { id: "all", label: "Stud Collection", image: IMG_STUDS, objectPosition: "50% 50%", zoomScale: 1 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Anti-Tarnish Rhodium",
      weightGrams: "1.6 g (pair)",
      gemstone: "Solid Sterling Silver Faceted Plane",
      dimensions: "6.5mm \xD7 6.5mm \xB7 1.4mm profile",
      hallmark: 'Stamped "925" on Post & Clutch',
      careNote: "Buff occasionally with NovaJewels silver polishing cloth."
    }
  },
  {
    id: "kestrel-signature-parure",
    sku: "NJ-JS-601",
    name: "Kestrel Trio 925 Jewelry Set",
    category: "jewelry-sets",
    categoryLabel: "Jewelry Sets",
    price: 46500,
    compareAtPrice: 52e3,
    shortTag: "Best Seller",
    isBestSeller: true,
    inStock: true,
    description: "Our signature three-piece sterling ensemble pairing the Kestrel geometric pendant necklace, matching lever-hook drop earrings, and delicate station chain bracelet in one archival presentation box.",
    craftDetails: [
      "Includes matching Necklace (45cm), Drop Earrings, and Bracelet (18cm)",
      "Each clasp and link individually crafted in solid 925 sterling silver",
      "Pav\xE9-set optical zirconia accents across all three pieces",
      "Presented in a silk-lined NovaJewels Keepsake Vault"
    ],
    sizes: ["Standard Parure (45cm / 18cm)"],
    sizeLabel: "Set Sizing",
    image: IMG_SETS,
    views: [
      { id: "front", label: "Full 3-Piece Set", image: IMG_SETS, objectPosition: "50% 50%", zoomScale: 1 },
      { id: "necklace", label: "Pendant & Earrings", image: IMG_SETS, objectPosition: "48% 42%", zoomScale: 1.45 },
      { id: "bracelet", label: "Station Bracelet & Clasp", image: IMG_SETS, objectPosition: "68% 72%", zoomScale: 1.55 },
      { id: "campaign", label: "Editorial Styling", image: HERO_CAMPAIGN_IMAGE, objectPosition: "50% 50%", zoomScale: 1.05 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Multi-Layer Platinum Rhodium",
      weightGrams: "13.2 g (complete 3-piece set)",
      gemstone: "Micro-Pav\xE9 Optical Cubic Zirconia",
      dimensions: "Necklace 45cm \xB7 Bracelet 17\u201319cm \xB7 Earrings 24mm",
      hallmark: 'Stamped "925" on Every Piece & Clasp',
      careNote: "Store each piece in its dedicated anti-tarnish slot inside the keepsake box."
    }
  },
  {
    id: "atelier-bridal-suite",
    sku: "NJ-JS-605",
    name: "Atelier Luminescence Evening Set",
    category: "jewelry-sets",
    categoryLabel: "Jewelry Sets",
    price: 56e3,
    shortTag: "New Arrival",
    isNewArrival: true,
    inStock: true,
    description: "Curated for evening and bridal elegance, pairing the Seraphina Herringbone Solitaire Necklace with our Solis 6mm Four-Prong Studs and Lumi\xE8re Pav\xE9 Tennis Bracelet.",
    craftDetails: [
      "Three cohesive hero pieces harmonized in rhodium-plated 925 silver",
      "Designed for bridal, black-tie, and milestone anniversary gifting",
      "Includes certificate of 925 sterling silver authenticity"
    ],
    sizes: ["42cm Necklace + 17.8cm Bracelet", "46cm Necklace + 19.0cm Bracelet"],
    sizeLabel: "Set Proportions",
    image: HERO_CAMPAIGN_IMAGE,
    views: [
      { id: "front", label: "Suite Overview", image: HERO_CAMPAIGN_IMAGE, objectPosition: "52% 52%", zoomScale: 1 },
      { id: "necklace", label: "Herringbone & Solitaire", image: IMG_PENDANT, objectPosition: "58% 58%", zoomScale: 1.2 },
      { id: "bracelet", label: "Tennis Bracelet Detail", image: IMG_BRACELETS, objectPosition: "32% 58%", zoomScale: 1.2 },
      { id: "studs", label: "Solis 6mm Studs", image: IMG_STUDS, objectPosition: "76% 56%", zoomScale: 1.25 }
    ],
    specs: {
      purity: "925 Sterling Silver (92.5% Pure Silver)",
      plating: "Mirror White Rhodium",
      weightGrams: "20.4 g (complete 3-piece suite)",
      gemstone: "Hearts & Arrows Optical Zirconia",
      dimensions: "Necklace 42/46cm \xB7 Bracelet 17.8/19cm \xB7 Studs 6mm",
      hallmark: 'Individually Stamped "925" + Certificate',
      careNote: "Includes complimentary annual ultrasonic studio cleaning voucher."
    }
  }
];

// src/data/storePolicies.ts
var STORE_POLICIES = {
  brandName: "NovaJewels",
  tagline: "925 Sterling Silver Jewelry \u2014 Pure Silver, Sculpted for Permanence",
  location: "Pakistan, Karachi",
  email: "novajewels925@gmail.com",
  phoneDisplay: "03182391065",
  currency: "PKR",
  freeShippingThreshold: 25e3,
  standardShippingFee: 500,
  deliveryTimeline: "Orders across Karachi dispatch within 24\u201348 business hours; nationwide Pakistan insured courier delivery takes 2\u20134 business days.",
  materialStandard: "All pieces are solid 925 sterling silver (92.5% pure silver), hypoallergenic, nickel-free, lead-free, and electroplated in anti-tarnish white rhodium.",
  ringSizesInfo: "Rings are offered in full Asia ring sizes: 10, 12, 14, 16, 18, 20, and 22.",
  returnAndExchangePolicy: "7-day size exchange or return guarantee on unworn pieces in original NovaJewels velvet packaging with 925 tag intact.",
  paymentAndOrdering: "Customers add pieces to their bag, fill delivery details at Checkout, and submit their pre-filled order directly to NovaJewels official WhatsApp Business (03182391065) for Cash on Delivery (COD) or bank transfer confirmation.",
  discountsAndOffers: "Complimentary insured courier delivery on orders of PKR 25,000 or more. The Kestrel Trio 925 Jewelry Set also includes set bundle savings (PKR 46,500 vs PKR 52,000 individual value).",
  careInstructions: "Put jewelry on last after perfume/lotion, wipe with the included microfiber silver cloth after wear, store flat in velvet pouches away from humidity, and remove before swimming or chlorine exposure.",
  faqs: [
    {
      q: "Is NovaJewels real 925 sterling silver?",
      a: "Yes. Every piece is cast in solid 925 sterling silver (92.5% pure silver), hallmarked 925, and finished with anti-tarnish white rhodium."
    },
    {
      q: "Will 925 sterling silver turn my skin green or tarnish?",
      a: "No. Our silver is completely nickel-free, lead-free, and coated in protective white rhodium so it stays cool-toned and hypoallergenic."
    },
    {
      q: "How do shipping fees work?",
      a: "Standard insured courier shipping is PKR 500, and orders of PKR 25,000 or above qualify for complimentary insured delivery."
    },
    {
      q: "How do I place an order?",
      a: 'Add your piece(s) to the Bag, open Checkout, fill in your name, phone, WhatsApp, and delivery address, and tap "Place Order via WhatsApp" to send your complete pre-filled order to NovaJewels.'
    },
    {
      q: "What if my ring size does not fit?",
      a: "We offer a 7-day size exchange on unworn rings in original packaging. You can also ask our assistant or WhatsApp team for Asia ring size guidance (sizes 10\u201322)."
    }
  ]
};

// src/db/index.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// src/db/schema.ts
var schema_exports = {};
__export(schema_exports, {
  adminSessions: () => adminSessions,
  adminUsers: () => adminUsers,
  auditLogs: () => auditLogs,
  categories: () => categories,
  loginAttempts: () => loginAttempts,
  mediaUploads: () => mediaUploads,
  products: () => products,
  saleCampaigns: () => saleCampaigns,
  siteSettings: () => siteSettings
});
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp
} from "drizzle-orm/pg-core";
var adminUsers = pgTable("admin_users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default("Nova Jewels Admin"),
  role: text("role").notNull().default("admin"),
  passwordHash: text("password_hash"),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var adminSessions = pgTable("admin_sessions", {
  id: serial("id").primaryKey(),
  tokenHash: text("token_hash").notNull().unique(),
  adminUserId: integer("admin_user_id").references(() => adminUsers.id, { onDelete: "cascade" }).notNull(),
  email: text("email").notNull(),
  csrfToken: text("csrf_token").notNull(),
  rememberMe: boolean("remember_me").notNull().default(false),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  key: text("key").notNull(),
  ipAddress: text("ip_address"),
  email: text("email"),
  succeeded: boolean("succeeded").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  description: text("description").notNull().default(""),
  image: text("image").notNull(),
  isVisible: boolean("is_visible").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var products = pgTable("products", {
  id: text("id").primaryKey(),
  sku: text("sku").notNull().unique(),
  name: text("name").notNull(),
  categorySlug: text("category_slug").references(() => categories.slug, { onUpdate: "cascade" }).notNull(),
  categoryLabel: text("category_label").notNull(),
  genderCollection: text("gender_collection").notNull().default("Unisex"),
  price: integer("price").notNull(),
  salePrice: integer("sale_price"),
  compareAtPrice: integer("compare_at_price"),
  discountPercent: integer("discount_percent").notNull().default(0),
  stockQuantity: integer("stock_quantity").notNull().default(10),
  shortTag: text("short_tag"),
  isBestSeller: boolean("is_best_seller").notNull().default(false),
  isNewArrival: boolean("is_new_arrival").notNull().default(false),
  isFeatured: boolean("is_featured").notNull().default(false),
  inStock: boolean("in_stock").notNull().default(true),
  status: text("status").notNull().default("active"),
  // active | draft | archived
  stoneType: text("stone_type").notNull().default("American Zircon"),
  material: text("material").notNull().default("925 Sterling Silver Hallmarked"),
  description: text("description").notNull(),
  craftDetails: jsonb("craft_details").$type().notNull().default([]),
  sizes: jsonb("sizes").$type().notNull().default([]),
  sizeLabel: text("size_label").notNull().default("Standard"),
  image: text("image").notNull(),
  imageFit: text("image_fit").notNull().default("cover"),
  imagePosition: text("image_position").notNull().default("50% 50%"),
  views: jsonb("views").$type().notNull().default([]),
  specs: jsonb("specs").$type().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var saleCampaigns = pgTable("sale_campaigns", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  bannerText: text("banner_text").notNull().default(""),
  discountPercent: integer("discount_percent").notNull().default(0),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  isActive: boolean("is_active").notNull().default(false),
  productIds: jsonb("product_ids").$type().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull()
});
var mediaUploads = pgTable("media_uploads", {
  id: text("id").primaryKey(),
  filename: text("filename").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
  dataBase64: text("data_base64").notNull(),
  uploadedBy: text("uploaded_by").notNull().default("admin"),
  createdAt: timestamp("created_at").defaultNow().notNull()
});
var auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  actorEmail: text("actor_email").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  summary: text("summary").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull()
});

// src/db/index.ts
function hasDatabaseConfigured() {
  if (process.env["DATABASE_URL"]?.trim()) {
    return true;
  }
  return Boolean(
    process.env["SQL_HOST"]?.trim() && process.env["SQL_USER"]?.trim() && process.env["SQL_PASSWORD"] !== void 0 && process.env["SQL_DB_NAME"]?.trim()
  );
}
var createPool = () => {
  if (!global._postgresPool) {
    const connectionString = process.env["DATABASE_URL"]?.trim();
    global._postgresPool = connectionString ? new Pool({
      connectionString,
      max: 10,
      connectionTimeoutMillis: 15e3
    }) : new Pool({
      host: process.env["SQL_HOST"],
      user: process.env["SQL_USER"],
      password: process.env["SQL_PASSWORD"],
      database: process.env["SQL_DB_NAME"],
      max: 10,
      connectionTimeoutMillis: 15e3
    });
    global._postgresPool.on("error", (err) => {
      console.error("Unexpected error on idle SQL pool client:", err);
    });
  }
  return global._postgresPool;
};
var pool = createPool();
var db = drizzle(pool, { schema: schema_exports });

// src/db/storefrontService.ts
import crypto from "crypto";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";

// src/db/defaults.ts
var DEFAULT_SITE_SETTINGS = {
  homepage: {
    heroMode: "video",
    heroVideoUrl: "/assets/aistudio/Jewellery_commercial_master_prompt_cd0d8cd0__1__0a435e6a.mp4",
    heroImageUrl: HERO_CAMPAIGN_IMAGE,
    heroPosterUrl: HERO_CAROUSEL_SLIDES[0]?.image || HERO_CAMPAIGN_IMAGE,
    heroHeading: "NOVA JEWELS",
    heroSubheading: "925 Sterling Silver & Lab-Grown Moissanite",
    heroShowTextOverlay: false,
    primaryCtaLabel: "Shop Now",
    secondaryCtaLabel: "Explore Our Craft",
    collectionsEyebrow: "Curated Categories",
    collectionsHeading: "Featured 925 Collections",
    showcaseEyebrow: "CUSTOMER FAVORITES",
    showcaseBestSellersHeading: "Best-Selling 925 Signatures",
    showcaseNewArrivalsHeading: "New Sterling Arrivals",
    standardsEyebrow: "The 925 Standard",
    standardsHeading: "Why Choose NovaJewels",
    standardsDescription: "Every NovaJewels piece is made to order in genuine 925 sterling silver (92.5% pure silver), set with GRA-certified lab-grown moissanite, American zircon, or natural-inspired gemstones, and finished with protective rhodium polish.",
    standardsImageUrl: ATELIER_WORKBENCH_IMAGE,
    promoBannerEnabled: false,
    promoBannerText: "",
    slides: HERO_CAROUSEL_SLIDES.map((s) => ({
      id: s.id,
      image: s.image,
      alt: s.alt,
      label: s.label,
      category: String(s.category)
    })),
    sections: [
      { id: "hero", label: "Hero Showcase", visible: true, order: 0 },
      { id: "collections", label: "Featured 925 Collections", visible: true, order: 1 },
      { id: "showcase", label: "Best Sellers & New Arrivals", visible: true, order: 2 },
      { id: "standards", label: "Why Choose NovaJewels", visible: true, order: 3 }
    ]
  },
  branding: {
    brandName: "NovaJewels",
    headerWordmark: "NOVA JEWELS",
    logoUrl: "/assets/aistudio/2_20261016_004628_0005_9a694faa.png",
    faviconUrl: "/assets/aistudio/2_20261016_004628_0005_9a694faa.png",
    tagline: "925 Sterling Silver Jewelry",
    footerSummary: "Genuine 925 sterling silver jewelry with lab-grown moissanite & American zircon, finished in anti-tarnish rhodium polish for everyday wear and special gifting.",
    footerTrustLine: "Hallmarked 925 Silver \xB7 Anti-Tarnish \xB7 Nationwide COD",
    copyrightLine: `\xA9 ${(/* @__PURE__ */ new Date()).getFullYear()} NovaJewels. All rights reserved.`,
    footerStandardsLine: "Solid 925 Sterling Silver \xB7 Rhodium Protected \xB7 Certified Craftsmanship"
  },
  content: {
    aboutEyebrow: "ABOUT NOVA JEWELS",
    aboutHeading: "Dedicated Exclusively to Genuine 925 Sterling Silver",
    aboutDescription: "NovaJewels creates timeless jewelry in genuine 925 sterling silver (92.5% pure silver). Each piece is set with GRA-certified lab-grown moissanite, American zircon, or colored gemstones, and finished with anti-tarnish rhodium polish for lasting shine and everyday comfort.",
    aboutImageUrl: ATELIER_WORKBENCH_IMAGE,
    aboutCtaLabel: "Explore 925 Collections",
    materialEyebrow: "Material Integrity",
    materialHeading: "What Defines True 925 Sterling",
    materialDescription: "Pure 999 silver is too soft for daily jewelry and stone settings. By blending 92.5% pure silver with 7.5% strong alloy, 925 sterling silver gives lasting durability while keeping its bright, natural shine.",
    materialPillars: [
      {
        title: "Certified 925 Silver",
        text: "Every ring, clasp, and ear post is stamped 925 and verified for 92.5% pure silver content."
      },
      {
        title: "Rhodium Polish Protection",
        text: "Protective rhodium plating gives a bright white shine and helps prevent tarnishing during everyday wear."
      },
      {
        title: "Skin-Friendly & Allergy-Free",
        text: "Pure 925 sterling silver with no harsh metals\u2014100% nickel-free and safe for sensitive skin all day."
      },
      {
        title: "GRA Certified & COD Ready",
        text: "Moissanite pieces come with a GRA certificate, protective gift packaging, and Cash on Delivery across Pakistan."
      }
    ],
    whyChoosePillars: [
      {
        title: "Certified 925 Hallmark",
        text: "Each ring, clasp, and post is individually stamped 925 and verified for 92.5% pure silver content."
      },
      {
        title: "White Rhodium Protection",
        text: "Rhodium plating adds extra shine, scratch resistance, and helps protect against tarnishing and everyday wear."
      },
      {
        title: "Hypoallergenic & Nickel-Free",
        text: "Gentle on sensitive skin\u2014crafted from pure 925 sterling silver with no harsh metals, so you can wear it comfortably every day."
      },
      {
        title: "GRA Certified & Nationwide COD",
        text: "Every piece arrives in protective gift packaging with our jewelry care card, GRA certificate for moissanite designs, and Cash on Delivery across Pakistan."
      }
    ],
    careHeading: "Preserving Your Silver Brilliance",
    careImageUrl: HERO_CAMPAIGN_IMAGE,
    careSteps: [
      {
        title: "01. Last On, First Off",
        text: "Put on your 925 pieces after applying lotions, fragrances, or hair products."
      },
      {
        title: "02. Soft Cloth Buffing",
        text: "Use the included NovaJewels microfiber silver cloth after wear to lift skin oils."
      },
      {
        title: "03. Dry Individual Storage",
        text: "Store chains and rings flat in their velvet compartments away from humidity."
      },
      {
        title: "04. Avoid Chlorine & Pools",
        text: "Remove sterling silver before swimming, hot springs, or household cleaning."
      }
    ],
    careInstructions: "Put jewelry on last after perfume/lotion, wipe with the included microfiber silver cloth after wear, store flat in velvet pouches away from humidity, and remove before swimming or chlorine exposure.",
    shippingPolicy: "Orders across Karachi dispatch within 24\u201348 business hours; nationwide Pakistan insured courier delivery takes 2\u20134 business days.",
    returnPolicy: "7-day size exchange or return guarantee on unworn pieces in original NovaJewels velvet packaging with 925 tag intact.",
    freeShippingThreshold: 25e3,
    standardShippingFee: 500,
    navLinks: [
      { label: "Home", page: "home" },
      { label: "Collections", page: "shop" },
      { label: "About", page: "about" },
      { label: "Contact", page: "contact" },
      { label: "Wishlist", page: "wishlist" }
    ]
  },
  contact: {
    email: "novajewels925@gmail.com",
    phoneDisplay: "03182391065",
    whatsappNumber: "923182391065",
    whatsappDisplay: "0318-2391065",
    address: "Pakistan, Karachi",
    businessHours: "Mon \u2013 Sat \xB7 10:00 AM \u2013 7:00 PM",
    contactEyebrow: "Client Customization",
    contactHeading: "Private Consultation & Direct WhatsApp Service",
    contactDescription: "Reach our 925 sterling silver specialists for ring sizing assistance, custom bridal set curation, gifting advice, or order tracking.",
    whatsappCardHeading: "Chat Directly on WhatsApp",
    whatsappCardDescription: "Speak directly with a NovaJewels stylist for live video piece previews, ring size checks, or rapid WhatsApp ordering.",
    whatsappButtonLabel: "Chat on WhatsApp",
    whatsappGreetingMessage: "Hello NovaJewels Concierge, I would like assistance choosing a 925 Sterling Silver piece.",
    socialLinks: [
      { name: "Facebook", handle: "NovaJewels Official", href: "https://facebook.com" },
      { name: "Instagram", handle: "@novajewels.atelier", href: "https://instagram.com" },
      { name: "TikTok", handle: "@novajewels", href: "https://tiktok.com" }
    ]
  },
  seo: {
    siteTitle: "NovaJewels \u2014 925 Sterling Silver Jewelry",
    siteDescription: "Genuine 925 sterling silver jewelry with GRA-certified lab-grown moissanite and American zircon, finished in anti-tarnish rhodium polish with Cash on Delivery across Pakistan.",
    homeTitle: "NovaJewels \u2014 925 Sterling Silver Jewelry",
    collectionsTitle: "All 925 Collections \u2014 NovaJewels",
    aboutTitle: "About NovaJewels \u2014 The 925 Standard",
    contactTitle: "Contact & Ring Size Guide \u2014 NovaJewels"
  }
};

// src/db/storefrontService.ts
var DatabaseNotConfiguredError = class extends Error {
  constructor() {
    super(
      "Database is not connected on this deployment yet. Add DATABASE_URL (Neon/Supabase/Vercel Postgres) in Vercel Environment Variables and redeploy to save changes permanently."
    );
    this.name = "DatabaseNotConfiguredError";
  }
};
function assertDatabaseConfigured() {
  if (!hasDatabaseConfigured()) {
    throw new DatabaseNotConfiguredError();
  }
}
function getBundledCategories() {
  return CATEGORIES.map((c, idx) => ({
    ...c,
    id: idx + 1,
    isVisible: true,
    sortOrder: idx
  }));
}
function getBundledProducts() {
  return PRODUCTS.map((p, idx) => {
    const regular = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : p.price;
    const sale = p.compareAtPrice && p.compareAtPrice > p.price ? p.price : null;
    const discount = sale ? Math.round((regular - sale) / regular * 100) : 0;
    return {
      ...p,
      regularPrice: regular,
      salePrice: sale,
      discountPercent: discount,
      stockQuantity: p.inStock ? 15 : 0,
      genderCollection: inferGender(p.name, p.description, String(p.category)),
      isFeatured: Boolean(p.isBestSeller || p.isNewArrival),
      status: "active",
      stoneType: inferStoneType(p.specs?.gemstone),
      material: inferMaterial(p.specs?.plating),
      sortOrder: idx
    };
  });
}
var seedPromise = null;
var storefrontVersion = Date.now();
function bumpVersion() {
  storefrontVersion = Date.now();
  return storefrontVersion;
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}
function inferStoneType(gemstone) {
  const g = (gemstone || "").toLowerCase();
  if (g.includes("moissanite")) return "Moissanite";
  if (g.includes("lab-grown diamond") || g.includes("lab grown diamond")) return "Lab-Grown Diamond";
  if (g.includes("zircon") || g.includes("cz")) return "American Zircon";
  return "American Zircon";
}
function inferMaterial(plating) {
  const p = (plating || "").toLowerCase();
  if (p.includes("rhodium")) return "925 Sterling Silver Hallmarked";
  return "925 Sterling Silver Hallmarked";
}
function inferGender(name, description, category) {
  const hay = `${name} ${description} ${category}`.toLowerCase();
  if (hay.includes("men's") || hay.includes("mens ") || hay.includes("gentlemen")) return "Men";
  if (hay.includes("unisex")) return "Unisex";
  return "Women";
}
function deepMerge(base, override) {
  if (!override || typeof override !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(override)) {
    const val = override[key];
    if (val === void 0) continue;
    const baseVal = base[key];
    if (val && typeof val === "object" && !Array.isArray(val) && baseVal && typeof baseVal === "object" && !Array.isArray(baseVal)) {
      out[key] = deepMerge(baseVal, val);
    } else {
      out[key] = val;
    }
  }
  return out;
}
async function ensureSeeded() {
  if (!hasDatabaseConfigured()) return;
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const [{ count: catCount }] = await db.select({ count: sql`count(*)::int` }).from(categories);
        if (catCount === 0) {
          for (let i = 0; i < CATEGORIES.length; i++) {
            const cat = CATEGORIES[i];
            await db.insert(categories).values({
              slug: String(cat.slug),
              name: cat.name,
              shortName: cat.shortName,
              subtitle: cat.subtitle,
              description: cat.description,
              image: cat.image,
              isVisible: true,
              sortOrder: i
            }).onConflictDoNothing();
          }
        }
        const [{ count: prodCount }] = await db.select({ count: sql`count(*)::int` }).from(products);
        if (prodCount === 0) {
          for (let i = 0; i < PRODUCTS.length; i++) {
            const p = PRODUCTS[i];
            const regular = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : p.price;
            const sale = p.compareAtPrice && p.compareAtPrice > p.price ? p.price : null;
            const discount = sale ? Math.round((regular - sale) / regular * 100) : 0;
            await db.insert(products).values({
              id: p.id,
              sku: p.sku,
              name: p.name,
              categorySlug: String(p.category),
              categoryLabel: p.categoryLabel,
              genderCollection: inferGender(p.name, p.description, String(p.category)),
              price: regular,
              salePrice: sale,
              compareAtPrice: p.compareAtPrice ?? null,
              discountPercent: discount,
              stockQuantity: p.inStock ? 15 : 0,
              shortTag: p.shortTag ?? null,
              isBestSeller: Boolean(p.isBestSeller),
              isNewArrival: Boolean(p.isNewArrival),
              isFeatured: Boolean(p.isBestSeller || p.isNewArrival),
              inStock: p.inStock,
              status: "active",
              stoneType: inferStoneType(p.specs?.gemstone),
              material: inferMaterial(p.specs?.plating),
              description: p.description,
              craftDetails: p.craftDetails ?? [],
              sizes: p.sizes ?? [],
              sizeLabel: p.sizeLabel || "Standard",
              image: p.image,
              imageFit: p.imageFit || "cover",
              imagePosition: p.imagePosition || "50% 50%",
              views: p.views ?? [],
              specs: p.specs,
              sortOrder: i
            }).onConflictDoNothing();
          }
        }
        const existingSettings = await db.select({ key: siteSettings.key }).from(siteSettings);
        const existingKeys = new Set(existingSettings.map((s) => s.key));
        for (const [key, value] of Object.entries(DEFAULT_SITE_SETTINGS)) {
          if (!existingKeys.has(key)) {
            await db.insert(siteSettings).values({
              key,
              value
            }).onConflictDoNothing();
          }
        }
      } catch (err) {
        seedPromise = null;
        throw new Error("Database initialization failed", { cause: err });
      }
    })();
  }
  return seedPromise;
}
function mapCategoryRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortName: row.shortName,
    subtitle: row.subtitle,
    description: row.description,
    image: row.image,
    isVisible: row.isVisible,
    sortOrder: row.sortOrder
  };
}
function mapSaleRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    bannerText: row.bannerText,
    discountPercent: row.discountPercent,
    startDate: row.startDate ? row.startDate.toISOString() : null,
    endDate: row.endDate ? row.endDate.toISOString() : null,
    isActive: row.isActive,
    productIds: Array.isArray(row.productIds) ? row.productIds : [],
    createdAt: row.createdAt?.toISOString(),
    updatedAt: row.updatedAt?.toISOString()
  };
}
function isCampaignCurrentlyActive(sale, nowMs) {
  if (!sale.isActive) return false;
  if (sale.discountPercent <= 0) return false;
  if (sale.startDate && new Date(sale.startDate).getTime() > nowMs) return false;
  if (sale.endDate && new Date(sale.endDate).getTime() < nowMs) return false;
  return true;
}
function mapProductRow(row, activeCampaigns = [], applyCampaignPricing = true) {
  const regularPrice = row.price;
  const productSalePrice = typeof row.salePrice === "number" && row.salePrice > 0 && row.salePrice < regularPrice ? row.salePrice : null;
  let effectivePrice = productSalePrice ?? regularPrice;
  let effectiveCompareAt = productSalePrice ? regularPrice : row.compareAtPrice && row.compareAtPrice > regularPrice ? row.compareAtPrice : void 0;
  let effectiveDiscount = row.discountPercent > 0 ? row.discountPercent : effectiveCompareAt && effectiveCompareAt > effectivePrice ? Math.round((effectiveCompareAt - effectivePrice) / effectiveCompareAt * 100) : 0;
  if (applyCampaignPricing && activeCampaigns.length > 0) {
    let bestCampaignDiscount = 0;
    for (const c of activeCampaigns) {
      const targeted = !c.productIds || c.productIds.length === 0 || c.productIds.includes(row.id);
      if (targeted && c.discountPercent > bestCampaignDiscount) {
        bestCampaignDiscount = c.discountPercent;
      }
    }
    if (bestCampaignDiscount > 0) {
      const campaignPrice = Math.max(1, Math.round(regularPrice * (1 - bestCampaignDiscount / 100)));
      if (campaignPrice < effectivePrice) {
        effectivePrice = campaignPrice;
        effectiveCompareAt = regularPrice;
        effectiveDiscount = bestCampaignDiscount;
      }
    }
  }
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    category: row.categorySlug,
    categoryLabel: row.categoryLabel,
    genderCollection: row.genderCollection || "Women",
    price: effectivePrice,
    regularPrice,
    salePrice: productSalePrice,
    compareAtPrice: effectiveCompareAt,
    discountPercent: effectiveDiscount,
    stockQuantity: row.stockQuantity,
    shortTag: row.shortTag || void 0,
    isBestSeller: row.isBestSeller,
    isNewArrival: row.isNewArrival,
    isFeatured: row.isFeatured,
    inStock: row.inStock && row.stockQuantity > 0,
    status: row.status || "active",
    stoneType: row.stoneType,
    material: row.material,
    description: row.description,
    craftDetails: Array.isArray(row.craftDetails) ? row.craftDetails : [],
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    sizeLabel: row.sizeLabel || "Standard",
    image: row.image,
    imageFit: row.imageFit === "contain" ? "contain" : "cover",
    imagePosition: row.imagePosition || "50% 50%",
    views: Array.isArray(row.views) ? row.views : [],
    specs: row.specs,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt?.toISOString(),
    updatedAt: row.updatedAt?.toISOString()
  };
}
async function getAllSettings() {
  if (!hasDatabaseConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }
  await ensureSeeded();
  const rows = await db.select().from(siteSettings);
  const byKey = /* @__PURE__ */ new Map();
  for (const row of rows) {
    byKey.set(row.key, row.value || {});
  }
  return {
    homepage: deepMerge(
      DEFAULT_SITE_SETTINGS.homepage,
      byKey.get("homepage")
    ),
    branding: deepMerge(
      DEFAULT_SITE_SETTINGS.branding,
      byKey.get("branding")
    ),
    content: deepMerge(
      DEFAULT_SITE_SETTINGS.content,
      byKey.get("content")
    ),
    contact: deepMerge(
      DEFAULT_SITE_SETTINGS.contact,
      byKey.get("contact")
    ),
    seo: deepMerge(
      DEFAULT_SITE_SETTINGS.seo,
      byKey.get("seo")
    )
  };
}
async function updateSetting(key, value, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const current = await getAllSettings();
  const merged = deepMerge(
    current[key],
    value
  );
  await db.insert(siteSettings).values({ key, value: merged, updatedAt: /* @__PURE__ */ new Date() }).onConflictDoUpdate({
    target: siteSettings.key,
    set: { value: merged, updatedAt: /* @__PURE__ */ new Date() }
  });
  await logAudit(actorEmail, "update", "settings", key, `Updated ${key} settings`);
  bumpVersion();
  return getAllSettings();
}
async function getStorefrontSnapshot() {
  if (!hasDatabaseConfigured()) {
    return {
      version: storefrontVersion,
      categories: getBundledCategories(),
      products: getBundledProducts(),
      activeSales: [],
      settings: DEFAULT_SITE_SETTINGS
    };
  }
  await ensureSeeded();
  const nowMs = Date.now();
  const [catRows, prodRows, saleRows, settings] = await Promise.all([
    db.select().from(categories).where(eq(categories.isVisible, true)).orderBy(asc(categories.sortOrder), asc(categories.id)),
    db.select().from(products).where(eq(products.status, "active")).orderBy(asc(products.sortOrder), desc(products.createdAt)),
    db.select().from(saleCampaigns).orderBy(desc(saleCampaigns.updatedAt)),
    getAllSettings()
  ]);
  const activeSales = saleRows.map(mapSaleRow).filter((s) => isCampaignCurrentlyActive(s, nowMs));
  const visibleSlugs = new Set(catRows.map((c) => c.slug));
  const storefrontProducts = prodRows.filter((p) => visibleSlugs.has(p.categorySlug)).map((p) => mapProductRow(p, activeSales, true));
  return {
    version: storefrontVersion,
    categories: catRows.map(mapCategoryRow),
    products: storefrontProducts,
    activeSales,
    settings
  };
}
async function getDashboardStats() {
  if (!hasDatabaseConfigured()) {
    const prodList = getBundledProducts();
    const catList = getBundledCategories();
    let totalRings2 = 0;
    let totalPendants2 = 0;
    let totalEarstuds2 = 0;
    let totalBracelets2 = 0;
    let totalEarrings2 = 0;
    let totalJewelrySets2 = 0;
    let featuredProducts2 = 0;
    let availableProducts2 = 0;
    let outOfStockProducts2 = 0;
    for (const p of prodList) {
      const slug = String(p.category).toLowerCase();
      if (slug === "rings") totalRings2 += 1;
      else if (slug === "necklaces" || slug === "pendants") totalPendants2 += 1;
      else if (slug === "ear-studs" || slug === "earstuds") totalEarstuds2 += 1;
      else if (slug === "bracelets") totalBracelets2 += 1;
      else if (slug === "earrings") totalEarrings2 += 1;
      else if (slug === "jewelry-sets") totalJewelrySets2 += 1;
      if (p.isFeatured || p.isBestSeller) featuredProducts2 += 1;
      if (p.inStock) availableProducts2 += 1;
      else outOfStockProducts2 += 1;
    }
    return {
      stats: {
        totalProducts: prodList.length,
        totalCategories: catList.length,
        totalRings: totalRings2,
        totalPendants: totalPendants2,
        totalEarstuds: totalEarstuds2,
        totalBracelets: totalBracelets2,
        totalEarrings: totalEarrings2,
        totalJewelrySets: totalJewelrySets2,
        featuredProducts: featuredProducts2,
        availableProducts: availableProducts2,
        outOfStockProducts: outOfStockProducts2,
        draftProducts: 0,
        activeSalesCount: 0
      },
      recentLogs: []
    };
  }
  await ensureSeeded();
  const nowMs = Date.now();
  const [catRows, prodRows, saleRows, logRows] = await Promise.all([
    db.select().from(categories),
    db.select().from(products),
    db.select().from(saleCampaigns),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(15)
  ]);
  let totalRings = 0;
  let totalPendants = 0;
  let totalEarstuds = 0;
  let totalBracelets = 0;
  let totalEarrings = 0;
  let totalJewelrySets = 0;
  let featuredProducts = 0;
  let availableProducts = 0;
  let outOfStockProducts = 0;
  let draftProducts = 0;
  for (const p of prodRows) {
    const slug = p.categorySlug.toLowerCase();
    if (slug === "rings") totalRings += 1;
    else if (slug === "necklaces" || slug === "pendants") totalPendants += 1;
    else if (slug === "ear-studs" || slug === "earstuds") totalEarstuds += 1;
    else if (slug === "bracelets") totalBracelets += 1;
    else if (slug === "earrings") totalEarrings += 1;
    else if (slug === "jewelry-sets") totalJewelrySets += 1;
    if (p.isFeatured || p.isBestSeller) featuredProducts += 1;
    if (p.status === "draft") draftProducts += 1;
    if (p.inStock && p.stockQuantity > 0) availableProducts += 1;
    else outOfStockProducts += 1;
  }
  const activeSalesCount = saleRows.map(mapSaleRow).filter((s) => isCampaignCurrentlyActive(s, nowMs)).length;
  return {
    stats: {
      totalProducts: prodRows.length,
      totalCategories: catRows.length,
      totalRings,
      totalPendants,
      totalEarstuds,
      totalBracelets,
      totalEarrings,
      totalJewelrySets,
      featuredProducts,
      availableProducts,
      outOfStockProducts,
      draftProducts,
      activeSalesCount
    },
    recentLogs: logRows.map((l) => ({
      id: l.id,
      actorEmail: l.actorEmail,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      summary: l.summary,
      createdAt: l.createdAt.toISOString()
    }))
  };
}
async function listAllCategoriesAdmin() {
  if (!hasDatabaseConfigured()) {
    return getBundledCategories();
  }
  await ensureSeeded();
  const rows = await db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.id));
  return rows.map(mapCategoryRow);
}
async function createCategory(input, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const slug = slugify(input.slug || input.shortName || input.name);
  if (!slug) {
    throw new Error("Category slug is required.");
  }
  const existing = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, slug));
  if (existing.length > 0) {
    throw new Error("A category with this slug already exists.");
  }
  const [{ maxOrder }] = await db.select({ maxOrder: sql`coalesce(max(${categories.sortOrder}), -1)::int` }).from(categories);
  const [created] = await db.insert(categories).values({
    slug,
    name: input.name.trim(),
    shortName: (input.shortName || input.name).trim(),
    subtitle: (input.subtitle || "").trim(),
    description: (input.description || "").trim(),
    image: input.image.trim(),
    isVisible: input.isVisible ?? true,
    sortOrder: typeof input.sortOrder === "number" ? input.sortOrder : maxOrder + 1
  }).returning();
  await logAudit(actorEmail, "create", "category", created.slug, `Created category "${created.name}"`);
  bumpVersion();
  return mapCategoryRow(created);
}
async function updateCategory(id, input, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(categories).where(eq(categories.id, id));
  if (!existing) {
    throw new Error("Category not found.");
  }
  const nextSlug = input.slug ? slugify(input.slug) : existing.slug;
  if (!nextSlug) throw new Error("Invalid category slug.");
  const updates = {
    updatedAt: /* @__PURE__ */ new Date()
  };
  if (input.name !== void 0) updates.name = input.name.trim();
  if (input.shortName !== void 0) updates.shortName = input.shortName.trim();
  if (input.slug !== void 0) updates.slug = nextSlug;
  if (input.subtitle !== void 0) updates.subtitle = input.subtitle.trim();
  if (input.description !== void 0) updates.description = input.description.trim();
  if (input.image !== void 0) updates.image = input.image.trim();
  if (input.isVisible !== void 0) updates.isVisible = input.isVisible;
  if (input.sortOrder !== void 0) updates.sortOrder = input.sortOrder;
  const [updated] = await db.update(categories).set(updates).where(eq(categories.id, id)).returning();
  if (input.shortName !== void 0 && input.shortName.trim() !== existing.shortName) {
    await db.update(products).set({ categoryLabel: input.shortName.trim(), updatedAt: /* @__PURE__ */ new Date() }).where(eq(products.categorySlug, updated.slug));
  }
  await logAudit(actorEmail, "update", "category", updated.slug, `Updated category "${updated.name}"`);
  bumpVersion();
  return mapCategoryRow(updated);
}
async function deleteCategory(id, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(categories).where(eq(categories.id, id));
  if (!existing) {
    throw new Error("Category not found.");
  }
  const [{ total }] = await db.select({ total: sql`count(*)::int` }).from(products).where(eq(products.categorySlug, existing.slug));
  if (total > 0) {
    throw new Error(
      `Cannot delete "${existing.shortName}" while ${total} product(s) belong to it. Move or delete those products first.`
    );
  }
  await db.delete(categories).where(eq(categories.id, id));
  await logAudit(actorEmail, "delete", "category", existing.slug, `Deleted category "${existing.name}"`);
  bumpVersion();
}
async function listAllProductsAdmin() {
  if (!hasDatabaseConfigured()) {
    return getBundledProducts();
  }
  await ensureSeeded();
  const rows = await db.select().from(products).orderBy(asc(products.sortOrder), desc(products.updatedAt));
  return rows.map((row) => mapProductRow(row, [], false));
}
function normalizePricing(regularPrice, salePrice, discountPercent) {
  const reg = Math.max(1, Math.round(regularPrice));
  let sale = typeof salePrice === "number" && salePrice > 0 && salePrice < reg ? Math.round(salePrice) : null;
  let disc = typeof discountPercent === "number" && discountPercent > 0 && discountPercent <= 95 ? Math.round(discountPercent) : 0;
  if (sale !== null) {
    disc = Math.round((reg - sale) / reg * 100);
  } else if (disc > 0) {
    sale = Math.max(1, Math.round(reg * (1 - disc / 100)));
  }
  return { reg, sale, disc, compareAt: sale !== null ? reg : null };
}
async function createProduct(input, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const baseId = slugify(input.id || input.name) || `piece-${Date.now()}`;
  let finalId = baseId;
  const existingId = await db.select({ id: products.id }).from(products).where(eq(products.id, finalId));
  if (existingId.length > 0) {
    finalId = `${baseId}-${crypto.randomBytes(2).toString("hex")}`;
  }
  const [cat] = await db.select().from(categories).where(eq(categories.slug, input.category));
  if (!cat) {
    throw new Error(`Category "${input.category}" does not exist.`);
  }
  const { reg, sale, disc, compareAt } = normalizePricing(
    input.regularPrice,
    input.salePrice,
    input.discountPercent
  );
  const stockQty = typeof input.stockQuantity === "number" ? Math.max(0, Math.floor(input.stockQuantity)) : 10;
  const views = Array.isArray(input.views) && input.views.length > 0 ? input.views : [{ id: "primary", label: "Studio View", image: input.image.trim(), objectFit: input.imageFit || "cover" }];
  const specs = {
    purity: input.specs?.purity?.trim() || "925 Sterling Silver (92.5% Pure)",
    plating: input.specs?.plating?.trim() || "Anti-Tarnish White Rhodium Finish",
    weightGrams: input.specs?.weightGrams?.trim() || "Approx. 4.2 g",
    gemstone: input.specs?.gemstone?.trim() || input.stoneType || "American Zircon",
    dimensions: input.specs?.dimensions?.trim() || "Standard Atelier Proportions",
    availableSizes: input.specs?.availableSizes?.trim() || void 0,
    hallmark: input.specs?.hallmark?.trim() || "Stamped 925 Inside Band / Clasp",
    careNote: input.specs?.careNote?.trim() || "Store in the included velvet pouch and wipe gently with the microfiber silver cloth after wear."
  };
  const [created] = await db.insert(products).values({
    id: finalId,
    sku: input.sku.trim(),
    name: input.name.trim(),
    categorySlug: cat.slug,
    categoryLabel: input.categoryLabel?.trim() || cat.shortName,
    genderCollection: input.genderCollection?.trim() || "Women",
    price: reg,
    salePrice: sale,
    compareAtPrice: compareAt,
    discountPercent: disc,
    stockQuantity: stockQty,
    shortTag: input.shortTag?.trim() || null,
    isBestSeller: Boolean(input.isBestSeller),
    isNewArrival: Boolean(input.isNewArrival),
    isFeatured: Boolean(input.isFeatured),
    inStock: (input.inStock ?? true) && stockQty > 0,
    status: input.status || "active",
    stoneType: input.stoneType?.trim() || "American Zircon",
    material: input.material?.trim() || "925 Sterling Silver Hallmarked",
    description: input.description.trim(),
    craftDetails: Array.isArray(input.craftDetails) ? input.craftDetails.filter(Boolean) : [],
    sizes: Array.isArray(input.sizes) && input.sizes.length > 0 ? input.sizes.filter(Boolean) : ["Standard"],
    sizeLabel: input.sizeLabel?.trim() || "Standard",
    image: input.image.trim(),
    imageFit: input.imageFit === "contain" ? "contain" : "cover",
    imagePosition: input.imagePosition?.trim() || "50% 50%",
    views,
    specs,
    sortOrder: typeof input.sortOrder === "number" ? input.sortOrder : 0
  }).returning();
  await logAudit(actorEmail, "create", "product", created.id, `Added product "${created.name}" (${created.sku})`);
  bumpVersion();
  return mapProductRow(created, [], false);
}
async function updateProduct(id, input, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(products).where(eq(products.id, id));
  if (!existing) {
    throw new Error("Product not found.");
  }
  let catSlug = existing.categorySlug;
  let catLabel = existing.categoryLabel;
  if (input.category !== void 0) {
    const [cat] = await db.select().from(categories).where(eq(categories.slug, input.category));
    if (!cat) throw new Error(`Category "${input.category}" does not exist.`);
    catSlug = cat.slug;
    catLabel = input.categoryLabel?.trim() || cat.shortName;
  } else if (input.categoryLabel !== void 0) {
    catLabel = input.categoryLabel.trim();
  }
  const nextRegular = input.regularPrice !== void 0 ? input.regularPrice : existing.price;
  const nextSale = input.salePrice !== void 0 ? input.salePrice : existing.salePrice;
  const nextDisc = input.discountPercent !== void 0 ? input.discountPercent : void 0;
  const { reg, sale, disc, compareAt } = normalizePricing(nextRegular, nextSale, nextDisc);
  const stockQty = input.stockQuantity !== void 0 ? Math.max(0, Math.floor(input.stockQuantity)) : existing.stockQuantity;
  const nextInStock = (input.inStock ?? existing.inStock) && stockQty > 0;
  const nextImage = input.image !== void 0 ? input.image.trim() : existing.image;
  const nextViews = input.views !== void 0 ? input.views.length > 0 ? input.views : [{ id: "primary", label: "Studio View", image: nextImage, objectFit: input.imageFit || "cover" }] : existing.views;
  const nextSpecs = {
    purity: input.specs?.purity?.trim() || existing.specs.purity,
    plating: input.specs?.plating?.trim() || existing.specs.plating,
    weightGrams: input.specs?.weightGrams?.trim() || existing.specs.weightGrams,
    gemstone: input.specs?.gemstone?.trim() || existing.specs.gemstone,
    dimensions: input.specs?.dimensions?.trim() || existing.specs.dimensions,
    availableSizes: input.specs?.availableSizes !== void 0 ? input.specs.availableSizes.trim() || void 0 : existing.specs.availableSizes,
    hallmark: input.specs?.hallmark?.trim() || existing.specs.hallmark,
    careNote: input.specs?.careNote?.trim() || existing.specs.careNote
  };
  const [updated] = await db.update(products).set({
    sku: input.sku !== void 0 ? input.sku.trim() : existing.sku,
    name: input.name !== void 0 ? input.name.trim() : existing.name,
    categorySlug: catSlug,
    categoryLabel: catLabel,
    genderCollection: input.genderCollection !== void 0 ? input.genderCollection.trim() : existing.genderCollection,
    price: reg,
    salePrice: sale,
    compareAtPrice: compareAt,
    discountPercent: disc,
    stockQuantity: stockQty,
    shortTag: input.shortTag !== void 0 ? input.shortTag.trim() || null : existing.shortTag,
    isBestSeller: input.isBestSeller !== void 0 ? Boolean(input.isBestSeller) : existing.isBestSeller,
    isNewArrival: input.isNewArrival !== void 0 ? Boolean(input.isNewArrival) : existing.isNewArrival,
    isFeatured: input.isFeatured !== void 0 ? Boolean(input.isFeatured) : existing.isFeatured,
    inStock: nextInStock,
    status: input.status || existing.status,
    stoneType: input.stoneType !== void 0 ? input.stoneType.trim() : existing.stoneType,
    material: input.material !== void 0 ? input.material.trim() : existing.material,
    description: input.description !== void 0 ? input.description.trim() : existing.description,
    craftDetails: input.craftDetails !== void 0 ? input.craftDetails.filter(Boolean) : existing.craftDetails,
    sizes: input.sizes !== void 0 ? input.sizes.length > 0 ? input.sizes.filter(Boolean) : ["Standard"] : existing.sizes,
    sizeLabel: input.sizeLabel !== void 0 ? input.sizeLabel.trim() : existing.sizeLabel,
    image: nextImage,
    imageFit: input.imageFit !== void 0 ? input.imageFit : existing.imageFit,
    imagePosition: input.imagePosition !== void 0 ? input.imagePosition.trim() : existing.imagePosition,
    views: nextViews,
    specs: nextSpecs,
    sortOrder: input.sortOrder !== void 0 ? input.sortOrder : existing.sortOrder,
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq(products.id, id)).returning();
  await logAudit(actorEmail, "update", "product", updated.id, `Updated product "${updated.name}"`);
  bumpVersion();
  return mapProductRow(updated, [], false);
}
async function deleteProduct(id, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(products).where(eq(products.id, id));
  if (!existing) throw new Error("Product not found.");
  await db.delete(products).where(eq(products.id, id));
  await logAudit(actorEmail, "delete", "product", existing.id, `Deleted product "${existing.name}"`);
  bumpVersion();
}
async function listSaleCampaigns() {
  if (!hasDatabaseConfigured()) {
    return [];
  }
  await ensureSeeded();
  const rows = await db.select().from(saleCampaigns).orderBy(desc(saleCampaigns.updatedAt));
  return rows.map(mapSaleRow);
}
async function createSaleCampaign(input, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [created] = await db.insert(saleCampaigns).values({
    title: input.title.trim(),
    description: (input.description || "").trim(),
    bannerText: (input.bannerText || "").trim(),
    discountPercent: Math.max(0, Math.min(90, Math.round(input.discountPercent))),
    startDate: input.startDate ? new Date(input.startDate) : null,
    endDate: input.endDate ? new Date(input.endDate) : null,
    isActive: Boolean(input.isActive),
    productIds: Array.isArray(input.productIds) ? input.productIds : []
  }).returning();
  await logAudit(actorEmail, "create", "sale", String(created.id), `Created sale campaign "${created.title}"`);
  bumpVersion();
  return mapSaleRow(created);
}
async function updateSaleCampaign(id, input, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(saleCampaigns).where(eq(saleCampaigns.id, id));
  if (!existing) throw new Error("Sale campaign not found.");
  const [updated] = await db.update(saleCampaigns).set({
    title: input.title !== void 0 ? input.title.trim() : existing.title,
    description: input.description !== void 0 ? input.description.trim() : existing.description,
    bannerText: input.bannerText !== void 0 ? input.bannerText.trim() : existing.bannerText,
    discountPercent: input.discountPercent !== void 0 ? Math.max(0, Math.min(90, Math.round(input.discountPercent))) : existing.discountPercent,
    startDate: input.startDate !== void 0 ? input.startDate ? new Date(input.startDate) : null : existing.startDate,
    endDate: input.endDate !== void 0 ? input.endDate ? new Date(input.endDate) : null : existing.endDate,
    isActive: input.isActive !== void 0 ? Boolean(input.isActive) : existing.isActive,
    productIds: input.productIds !== void 0 ? input.productIds : existing.productIds,
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq(saleCampaigns.id, id)).returning();
  await logAudit(actorEmail, "update", "sale", String(updated.id), `Updated sale campaign "${updated.title}"`);
  bumpVersion();
  return mapSaleRow(updated);
}
async function deleteSaleCampaign(id, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const [existing] = await db.select().from(saleCampaigns).where(eq(saleCampaigns.id, id));
  if (!existing) throw new Error("Sale campaign not found.");
  await db.delete(saleCampaigns).where(eq(saleCampaigns.id, id));
  await logAudit(actorEmail, "delete", "sale", String(id), `Deleted sale campaign "${existing.title}"`);
  bumpVersion();
}
async function saveMediaUpload(input) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const id = `med_${crypto.randomBytes(10).toString("hex")}`;
  const cleanName = input.filename.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "asset";
  const [created] = await db.insert(mediaUploads).values({
    id,
    filename: cleanName,
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    dataBase64: input.dataBase64,
    uploadedBy: input.uploadedBy
  }).returning({
    id: mediaUploads.id,
    filename: mediaUploads.filename,
    mimeType: mediaUploads.mimeType,
    sizeBytes: mediaUploads.sizeBytes,
    uploadedBy: mediaUploads.uploadedBy,
    createdAt: mediaUploads.createdAt
  });
  await logAudit(
    input.uploadedBy,
    "upload",
    "media",
    created.id,
    `Uploaded media "${created.filename}" (${Math.round(created.sizeBytes / 1024)} KB)`
  );
  return {
    id: created.id,
    filename: created.filename,
    mimeType: created.mimeType,
    sizeBytes: created.sizeBytes,
    url: `/api/media/${created.id}`,
    uploadedBy: created.uploadedBy,
    createdAt: created.createdAt.toISOString()
  };
}
async function listMediaUploads() {
  if (!hasDatabaseConfigured()) {
    return [];
  }
  await ensureSeeded();
  const rows = await db.select({
    id: mediaUploads.id,
    filename: mediaUploads.filename,
    mimeType: mediaUploads.mimeType,
    sizeBytes: mediaUploads.sizeBytes,
    uploadedBy: mediaUploads.uploadedBy,
    createdAt: mediaUploads.createdAt
  }).from(mediaUploads).orderBy(desc(mediaUploads.createdAt));
  return rows.map((r) => ({
    id: r.id,
    filename: r.filename,
    mimeType: r.mimeType,
    sizeBytes: r.sizeBytes,
    url: `/api/media/${r.id}`,
    uploadedBy: r.uploadedBy,
    createdAt: r.createdAt.toISOString()
  }));
}
async function getMediaUploadById(id) {
  if (!hasDatabaseConfigured()) return null;
  const [row] = await db.select().from(mediaUploads).where(eq(mediaUploads.id, id));
  return row || null;
}
async function deleteMediaUpload(id, actorEmail) {
  assertDatabaseConfigured();
  const [existing] = await db.select({ id: mediaUploads.id, filename: mediaUploads.filename }).from(mediaUploads).where(eq(mediaUploads.id, id));
  if (!existing) throw new Error("Media asset not found.");
  await db.delete(mediaUploads).where(eq(mediaUploads.id, id));
  await logAudit(actorEmail, "delete", "media", id, `Deleted media "${existing.filename}"`);
}
async function listAuditLogs(limit = 50) {
  if (!hasDatabaseConfigured()) {
    return [];
  }
  await ensureSeeded();
  const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(Math.max(1, Math.min(200, limit)));
  return rows.map((l) => ({
    id: l.id,
    actorEmail: l.actorEmail,
    action: l.action,
    entityType: l.entityType,
    entityId: l.entityId,
    summary: l.summary,
    createdAt: l.createdAt.toISOString()
  }));
}
async function logAudit(actorEmail, action, entityType, entityId, summary) {
  if (!hasDatabaseConfigured()) return;
  try {
    await db.insert(auditLogs).values({
      actorEmail,
      action,
      entityType,
      entityId,
      summary: summary.slice(0, 300)
    });
  } catch (err) {
    console.error("Audit log insert failed:", err);
  }
}
async function importLegacyProducts(items, actorEmail) {
  assertDatabaseConfigured();
  await ensureSeeded();
  const ids = items.map((i) => slugify(i.id || i.name)).filter(Boolean);
  const skus = items.map((i) => i.sku.trim()).filter(Boolean);
  const existingById = ids.length > 0 ? new Set(
    (await db.select({ id: products.id }).from(products).where(inArray(products.id, ids))).map(
      (r) => r.id
    )
  ) : /* @__PURE__ */ new Set();
  const existingBySku = skus.length > 0 ? new Set(
    (await db.select({ sku: products.sku }).from(products).where(inArray(products.sku, skus))).map(
      (r) => r.sku.toLowerCase()
    )
  ) : /* @__PURE__ */ new Set();
  let imported = 0;
  let skipped = 0;
  for (const item of items) {
    const candidateId = slugify(item.id || item.name);
    if (!item.name || !item.sku || existingById.has(candidateId) || existingBySku.has(item.sku.trim().toLowerCase())) {
      skipped += 1;
      continue;
    }
    try {
      await createProduct(item, actorEmail);
      existingById.add(candidateId);
      existingBySku.add(item.sku.trim().toLowerCase());
      imported += 1;
    } catch {
      skipped += 1;
    }
  }
  await logAudit(
    actorEmail,
    "migrate",
    "product",
    "legacy-local-storage",
    `Additive LocalStorage import: ${imported} imported, ${skipped} skipped`
  );
  return { imported, skipped };
}

// src/routes/adminRoutes.ts
import express from "express";
import { eq as eq3 } from "drizzle-orm";
import { z } from "zod";

// src/lib/firebase-admin.ts
import { getApp, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
var projectId = process.env["FIREBASE_PROJECT_ID"]?.trim() || process.env["GOOGLE_CLOUD_PROJECT"]?.trim() || process.env["GCLOUD_PROJECT"]?.trim() || "";
var adminAuthInstance = null;
if (projectId) {
  try {
    const adminApp = getApps().length ? getApp() : initializeApp({ projectId });
    adminAuthInstance = getAuth(adminApp);
  } catch (err) {
    console.warn("Firebase Admin SDK initialization skipped:", err);
  }
}
var adminAuth = adminAuthInstance;

// src/middleware/auth.ts
import bcrypt from "bcryptjs";
import crypto2 from "crypto";
import { and, count, eq as eq2, gte, isNotNull } from "drizzle-orm";
var SESSION_COOKIE_NAME = "nvj_admin_session";
var STATELESS_TOKEN_PREFIX = "nvj1.";
var INVALID_CREDENTIALS_MESSAGE = "Invalid email or password. Please try again.";
var MAX_FAILED_ATTEMPTS = 5;
var RATE_LIMIT_WINDOW_MS = 15 * 60 * 1e3;
var SESSION_DURATION_DEFAULT_MS = 24 * 60 * 60 * 1e3;
var SESSION_DURATION_REMEMBER_MS = 30 * 24 * 60 * 60 * 1e3;
var EPHEMERAL_SECRET = crypto2.randomBytes(32).toString("hex");
var memoryLoginAttempts = /* @__PURE__ */ new Map();
function getSessionSecret() {
  const explicit = process.env["SESSION_SECRET"]?.trim();
  if (explicit) return explicit;
  const envCred = process.env["ADMIN_PASSWORD_HASH"]?.trim() || process.env["ADMIN_PASSWORD"] || "";
  if (envCred.length > 0) {
    return crypto2.createHmac("sha256", "novajewels-session-key-v1").update(envCred).digest("hex");
  }
  return EPHEMERAL_SECRET;
}
function getConfiguredAdminEmail() {
  return (process.env["ADMIN_EMAIL"] || "novajewels925@gmail.com").trim().toLowerCase();
}
function hashToken(rawToken) {
  return crypto2.createHmac("sha256", getSessionSecret()).update(rawToken).digest("hex");
}
function sha256Digest(value) {
  return crypto2.createHash("sha256").update(value, "utf8").digest();
}
function timingSafeEqualStrings(a, b) {
  const hashA = sha256Digest(a);
  const hashB = sha256Digest(b);
  return crypto2.timingSafeEqual(hashA, hashB);
}
function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}
function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}
function emitSessionCookie(res, rawToken, maxAgeSeconds) {
  const cookieValue = `${SESSION_COOKIE_NAME}=${encodeURIComponent(
    rawToken
  )}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAgeSeconds}`;
  res.setHeader("Set-Cookie", cookieValue);
}
function clearSessionCookie(res) {
  const cookieValue = `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`;
  res.setHeader("Set-Cookie", cookieValue);
}
function verifyOriginOrCustomHeader(req) {
  const customHeader = req.headers["x-requested-with"];
  if (typeof customHeader === "string" && customHeader.toLowerCase() === "xmlhttprequest") {
    return true;
  }
  const origin = req.headers["origin"];
  if (typeof origin === "string" && origin.trim()) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      const forwardedHost = typeof req.headers["x-forwarded-host"] === "string" ? req.headers["x-forwarded-host"].split(",")[0].trim().toLowerCase() : "";
      const host = (req.headers["host"] || "").toLowerCase();
      if (originHost && (originHost === forwardedHost || originHost === host)) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }
  return false;
}
async function isEnvPasswordConfigured() {
  return Boolean(
    process.env["ADMIN_PASSWORD_HASH"] && process.env["ADMIN_PASSWORD_HASH"].trim() || process.env["ADMIN_PASSWORD"] && process.env["ADMIN_PASSWORD"].length > 0
  );
}
async function isFirstRunSetupRequired() {
  if (await isEnvPasswordConfigured()) {
    return false;
  }
  if (!hasDatabaseConfigured()) {
    return false;
  }
  try {
    const [row] = await db.select({ total: count() }).from(adminUsers).where(isNotNull(adminUsers.passwordHash));
    return Number(row?.total || 0) === 0;
  } catch (err) {
    console.error("Failed to check admin setup state:", err);
    return false;
  }
}
async function hashPassword(plain) {
  return bcrypt.hash(plain, 12);
}
async function verifyPasswordAgainstHash(plain, storedHash) {
  if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
    return bcrypt.compare(plain, storedHash);
  }
  if (storedHash.startsWith("scrypt:")) {
    const parts = storedHash.split(":");
    if (parts.length !== 3) return false;
    const [, saltHex, hashHex] = parts;
    const derived = crypto2.scryptSync(plain, Buffer.from(saltHex, "hex"), 64);
    const expected = Buffer.from(hashHex, "hex");
    if (derived.length !== expected.length) return false;
    return crypto2.timingSafeEqual(derived, expected);
  }
  return false;
}
function getMemoryRecentFailures(key, cutoffMs) {
  const recent = (memoryLoginAttempts.get(key) || []).filter((ts) => ts >= cutoffMs);
  if (recent.length > 0) memoryLoginAttempts.set(key, recent);
  else memoryLoginAttempts.delete(key);
  return recent;
}
async function checkLoginRateLimit(ip, email) {
  const cutoffMs = Date.now() - RATE_LIMIT_WINDOW_MS;
  const since = new Date(cutoffMs);
  const ipKey = `ip:${ip}`;
  const emailKey = `email:${email.toLowerCase()}`;
  if (!hasDatabaseConfigured()) {
    const maxFails = Math.max(
      getMemoryRecentFailures(ipKey, cutoffMs).length,
      getMemoryRecentFailures(emailKey, cutoffMs).length
    );
    if (maxFails >= MAX_FAILED_ATTEMPTS) {
      return { blocked: true, retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1e3) };
    }
    return { blocked: false, retryAfterSec: 0 };
  }
  try {
    const [ipFails] = await db.select({ total: count() }).from(loginAttempts).where(
      and(
        eq2(loginAttempts.key, ipKey),
        eq2(loginAttempts.succeeded, false),
        gte(loginAttempts.createdAt, since)
      )
    );
    const [emailFails] = await db.select({ total: count() }).from(loginAttempts).where(
      and(
        eq2(loginAttempts.key, emailKey),
        eq2(loginAttempts.succeeded, false),
        gte(loginAttempts.createdAt, since)
      )
    );
    const maxFails = Math.max(Number(ipFails?.total || 0), Number(emailFails?.total || 0));
    if (maxFails >= MAX_FAILED_ATTEMPTS) {
      return { blocked: true, retryAfterSec: Math.ceil(RATE_LIMIT_WINDOW_MS / 1e3) };
    }
    return { blocked: false, retryAfterSec: 0 };
  } catch (err) {
    console.error("Rate limit check error:", err);
    return { blocked: false, retryAfterSec: 0 };
  }
}
async function recordLoginAttempt(ip, email, succeeded) {
  const normalizedEmail = email.trim().toLowerCase();
  const ipKey = `ip:${ip}`;
  const emailKey = `email:${normalizedEmail}`;
  if (!hasDatabaseConfigured()) {
    const cutoffMs = Date.now() - RATE_LIMIT_WINDOW_MS;
    if (succeeded) {
      memoryLoginAttempts.delete(emailKey);
    } else {
      const now = Date.now();
      memoryLoginAttempts.set(ipKey, [...getMemoryRecentFailures(ipKey, cutoffMs), now]);
      memoryLoginAttempts.set(emailKey, [...getMemoryRecentFailures(emailKey, cutoffMs), now]);
    }
    return;
  }
  try {
    await db.insert(loginAttempts).values([
      { key: ipKey, ipAddress: ip, email: normalizedEmail, succeeded },
      { key: emailKey, ipAddress: ip, email: normalizedEmail, succeeded }
    ]);
    if (succeeded) {
      await db.delete(loginAttempts).where(and(eq2(loginAttempts.email, normalizedEmail), eq2(loginAttempts.succeeded, false)));
    }
  } catch (err) {
    console.error("Failed to record login attempt:", err);
  }
}
async function verifyAdminCredentials(inputEmail, inputPassword) {
  const configuredEmail = getConfiguredAdminEmail();
  const normalizedInputEmail = inputEmail.trim().toLowerCase();
  if (!timingSafeEqualStrings(normalizedInputEmail, configuredEmail)) {
    return { ok: false };
  }
  const envHash = process.env["ADMIN_PASSWORD_HASH"]?.trim();
  const envPlain = process.env["ADMIN_PASSWORD"];
  let passwordMatched = false;
  if (envHash) {
    passwordMatched = await verifyPasswordAgainstHash(inputPassword, envHash);
  } else if (typeof envPlain === "string" && envPlain.length > 0) {
    passwordMatched = timingSafeEqualStrings(inputPassword, envPlain);
  } else if (hasDatabaseConfigured()) {
    const [existing] = await db.select().from(adminUsers).where(eq2(adminUsers.email, configuredEmail));
    if (existing?.passwordHash) {
      passwordMatched = await verifyPasswordAgainstHash(inputPassword, existing.passwordHash);
    }
  }
  if (!passwordMatched) {
    return { ok: false };
  }
  const now = /* @__PURE__ */ new Date();
  if (!hasDatabaseConfigured()) {
    return {
      ok: true,
      adminUser: {
        id: 1,
        uid: `admin:${configuredEmail}`,
        email: configuredEmail,
        name: "Nova Jewels Admin",
        role: "admin",
        passwordHash: null,
        lastLoginAt: now,
        createdAt: now,
        updatedAt: now
      }
    };
  }
  const [user] = await db.insert(adminUsers).values({
    uid: `admin:${configuredEmail}`,
    email: configuredEmail,
    name: "Nova Jewels Admin",
    role: "admin",
    lastLoginAt: now,
    updatedAt: now
  }).onConflictDoUpdate({
    target: adminUsers.email,
    set: {
      lastLoginAt: now,
      updatedAt: now
    }
  }).returning();
  return { ok: true, adminUser: user };
}
function signStatelessToken(payload) {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = hashToken(`${STATELESS_TOKEN_PREFIX}${encoded}`);
  return `${STATELESS_TOKEN_PREFIX}${encoded}.${sig}`;
}
function verifyStatelessToken(rawToken) {
  if (!rawToken.startsWith(STATELESS_TOKEN_PREFIX)) return null;
  const body = rawToken.slice(STATELESS_TOKEN_PREFIX.length);
  const dotIdx = body.lastIndexOf(".");
  if (dotIdx === -1) return null;
  const encoded = body.slice(0, dotIdx);
  const sig = body.slice(dotIdx + 1);
  if (!encoded || !sig) return null;
  const expectedSig = hashToken(`${STATELESS_TOKEN_PREFIX}${encoded}`);
  if (!timingSafeEqualStrings(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!parsed || typeof parsed.e !== "string" || typeof parsed.x !== "number") return null;
    if (parsed.x <= Date.now()) return null;
    if (!timingSafeEqualStrings(parsed.e.toLowerCase(), getConfiguredAdminEmail())) return null;
    return parsed;
  } catch {
    return null;
  }
}
async function createAdminSession(adminUserId, email, rememberMe, req) {
  const csrfToken = crypto2.randomBytes(24).toString("hex");
  const durationMs = rememberMe ? SESSION_DURATION_REMEMBER_MS : SESSION_DURATION_DEFAULT_MS;
  const maxAgeSeconds = Math.floor(durationMs / 1e3);
  const expiresAt = new Date(Date.now() + durationMs);
  if (!hasDatabaseConfigured()) {
    const rawToken2 = signStatelessToken({
      e: email,
      n: "Nova Jewels Admin",
      r: "admin",
      c: csrfToken,
      x: expiresAt.getTime(),
      l: (/* @__PURE__ */ new Date()).toISOString()
    });
    return { rawToken: rawToken2, csrfToken, maxAgeSeconds, expiresAt };
  }
  const rawToken = crypto2.randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);
  await db.insert(adminSessions).values({
    tokenHash,
    adminUserId,
    email,
    csrfToken,
    rememberMe,
    ipAddress: getClientIp(req),
    userAgent: String(req.headers["user-agent"] || "").slice(0, 250),
    expiresAt
  });
  return { rawToken, csrfToken, maxAgeSeconds, expiresAt };
}
async function destroyAdminSessionByToken(rawToken) {
  if (!rawToken || rawToken.startsWith(STATELESS_TOKEN_PREFIX) || !hasDatabaseConfigured()) return;
  try {
    await db.delete(adminSessions).where(eq2(adminSessions.tokenHash, hashToken(rawToken)));
  } catch (err) {
    console.error("Failed to destroy session:", err);
  }
}
async function resolveSessionFromRequest(req) {
  const cookies = parseCookies(req.headers["cookie"]);
  const rawCookieToken = cookies[SESSION_COOKIE_NAME];
  if (rawCookieToken) {
    if (rawCookieToken.startsWith(STATELESS_TOKEN_PREFIX)) {
      const payload = verifyStatelessToken(rawCookieToken);
      if (!payload) return null;
      return {
        id: 1,
        email: payload.e,
        name: payload.n,
        role: payload.r,
        csrfToken: payload.c,
        authMethod: "session",
        lastLoginAt: payload.l ? new Date(payload.l) : null
      };
    }
    if (!hasDatabaseConfigured()) return null;
    try {
      const tokenHash = hashToken(rawCookieToken);
      const rows = await db.select({
        sessionId: adminSessions.id,
        csrfToken: adminSessions.csrfToken,
        expiresAt: adminSessions.expiresAt,
        userId: adminUsers.id,
        email: adminUsers.email,
        name: adminUsers.name,
        role: adminUsers.role,
        lastLoginAt: adminUsers.lastLoginAt
      }).from(adminSessions).innerJoin(adminUsers, eq2(adminSessions.adminUserId, adminUsers.id)).where(eq2(adminSessions.tokenHash, tokenHash));
      const row = rows[0];
      if (!row) return null;
      if (new Date(row.expiresAt).getTime() <= Date.now()) {
        await db.delete(adminSessions).where(eq2(adminSessions.id, row.sessionId));
        return null;
      }
      return {
        id: row.userId,
        email: row.email,
        name: row.name,
        role: row.role,
        sessionId: row.sessionId,
        csrfToken: row.csrfToken,
        authMethod: "session",
        lastLoginAt: row.lastLoginAt
      };
    } catch (err) {
      console.error("Session lookup error:", err);
      return null;
    }
  }
  const authHeader = req.headers["authorization"];
  if (adminAuth && authHeader && authHeader.startsWith("Bearer ")) {
    const idToken = authHeader.slice("Bearer ".length).trim();
    if (!idToken) return null;
    try {
      const decoded = await adminAuth.verifyIdToken(idToken);
      const tokenEmail = (decoded.email || "").trim().toLowerCase();
      if (!decoded.email_verified || !timingSafeEqualStrings(tokenEmail, getConfiguredAdminEmail())) {
        return null;
      }
      const now = /* @__PURE__ */ new Date();
      const [user] = await db.insert(adminUsers).values({
        uid: decoded.uid,
        email: tokenEmail,
        name: decoded.name || "Nova Jewels Admin",
        role: "admin",
        lastLoginAt: now,
        updatedAt: now
      }).onConflictDoUpdate({
        target: adminUsers.email,
        set: { lastLoginAt: now, updatedAt: now }
      }).returning();
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        csrfToken: "",
        authMethod: "firebase",
        lastLoginAt: user.lastLoginAt
      };
    } catch {
      return null;
    }
  }
  return null;
}
var requireAdminAuth = async (req, res, next) => {
  const admin = await resolveSessionFromRequest(req);
  if (!admin) {
    res.status(401).json({ error: "Unauthorized. Please sign in to continue." });
    return;
  }
  const method = req.method.toUpperCase();
  if (admin.authMethod === "session" && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: "Forbidden: Invalid request origin." });
      return;
    }
    const headerCsrf = String(req.headers["x-csrf-token"] || "");
    if (!headerCsrf || !timingSafeEqualStrings(headerCsrf, admin.csrfToken)) {
      res.status(403).json({ error: "Forbidden: Invalid CSRF token." });
      return;
    }
  }
  req.admin = admin;
  next();
};

// src/routes/adminRoutes.ts
var safeUrlSchema = z.string().min(1).max(2e3).refine(
  (val) => {
    const trimmed = val.trim();
    if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  },
  { message: "URL must be a relative path or http/https URL." }
);
var productViewSchema = z.object({
  id: z.string().min(1).max(80),
  label: z.string().min(1).max(120),
  image: safeUrlSchema,
  objectFit: z.enum(["cover", "contain"]).optional(),
  objectPosition: z.string().max(40).optional(),
  zoomScale: z.number().min(0.5).max(3).optional()
});
var productSchema = z.object({
  id: z.string().max(120).optional(),
  sku: z.string().min(1).max(80),
  name: z.string().min(2).max(180),
  category: z.string().min(1).max(80),
  categoryLabel: z.string().max(80).optional(),
  genderCollection: z.enum(["Women", "Men", "Unisex"]).or(z.string().max(40)).optional(),
  regularPrice: z.number().finite().positive().max(1e8),
  salePrice: z.number().finite().nonnegative().max(1e8).nullable().optional(),
  discountPercent: z.number().finite().min(0).max(95).optional(),
  stockQuantity: z.number().int().min(0).max(1e5).optional(),
  shortTag: z.string().max(60).optional(),
  isBestSeller: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  inStock: z.boolean().optional(),
  status: z.enum(["active", "draft", "archived"]).optional(),
  stoneType: z.string().max(80).optional(),
  material: z.string().max(120).optional(),
  description: z.string().min(2).max(4e3),
  craftDetails: z.array(z.string().max(300)).max(30).optional(),
  sizes: z.array(z.string().max(80)).max(40).optional(),
  sizeLabel: z.string().max(80).optional(),
  image: safeUrlSchema,
  imageFit: z.enum(["cover", "contain"]).optional(),
  imagePosition: z.string().max(40).optional(),
  views: z.array(productViewSchema).max(20).optional(),
  specs: z.object({
    purity: z.string().max(200).optional(),
    plating: z.string().max(200).optional(),
    weightGrams: z.string().max(120).optional(),
    gemstone: z.string().max(200).optional(),
    dimensions: z.string().max(200).optional(),
    availableSizes: z.string().max(200).optional(),
    hallmark: z.string().max(200).optional(),
    careNote: z.string().max(600).optional()
  }).optional(),
  sortOrder: z.number().int().min(-1e3).max(1e4).optional()
});
var categorySchema = z.object({
  name: z.string().min(2).max(120),
  shortName: z.string().min(1).max(80).optional(),
  slug: z.string().max(80).optional(),
  subtitle: z.string().max(240).optional(),
  description: z.string().max(1e3).optional(),
  image: safeUrlSchema,
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().min(-1e3).max(1e4).optional()
});
var saleSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(1e3).optional(),
  bannerText: z.string().max(300).optional(),
  discountPercent: z.number().finite().min(0).max(90),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
  productIds: z.array(z.string().max(120)).max(500).optional()
});
var loginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(300),
  rememberMe: z.boolean().optional()
});
var setupSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(10, "Password must be at least 10 characters.").max(300)
});
var ALLOWED_MEDIA_MIME = {
  "image/jpeg": "image",
  "image/png": "image",
  "image/webp": "image",
  "image/gif": "image",
  "video/mp4": "video",
  "video/webm": "video"
};
var MAX_IMAGE_BYTES = 5 * 1024 * 1024;
var MAX_VIDEO_BYTES = 14 * 1024 * 1024;
function detectMimeFromMagicBytes(buf) {
  if (buf.length < 12) return null;
  if (buf[0] === 255 && buf[1] === 216 && buf[2] === 255) return "image/jpeg";
  if (buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71 && buf[4] === 13 && buf[5] === 10 && buf[6] === 26 && buf[7] === 10) {
    return "image/png";
  }
  const head6 = buf.subarray(0, 6).toString("ascii");
  if (head6 === "GIF87a" || head6 === "GIF89a") return "image/gif";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") {
    return "image/webp";
  }
  if (buf.subarray(4, 8).toString("ascii") === "ftyp") return "video/mp4";
  if (buf[0] === 26 && buf[1] === 69 && buf[2] === 223 && buf[3] === 163) {
    return "video/webm";
  }
  return null;
}
function sendError(res, err, fallbackStatus = 400) {
  if (err instanceof DatabaseNotConfiguredError) {
    res.status(503).json({ error: err.message });
    return;
  }
  const message = err instanceof Error ? err.message : "Unexpected server error.";
  if (message.toLowerCase().includes("not found")) {
    res.status(404).json({ error: message });
    return;
  }
  if (message.toLowerCase().includes("duplicate") || message.toLowerCase().includes("already exists")) {
    res.status(409).json({ error: message });
    return;
  }
  const pgCause = err;
  const pgCode = pgCause?.code || pgCause?.cause?.code;
  if (pgCode === "23505") {
    res.status(409).json({ error: "A record with that unique value (SKU or slug) already exists." });
    return;
  }
  if (fallbackStatus >= 500) {
    console.error("[NovaJewels Admin API Error]", err);
    res.status(500).json({ error: "A server error occurred. Please try again." });
    return;
  }
  res.status(fallbackStatus).json({ error: message });
}
function createAdminRouter() {
  const router = express.Router();
  router.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "SAMEORIGIN");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    next();
  });
  router.get("/storefront", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const data = await getStorefrontSnapshot();
      res.json({ ...data, dbConnected: hasDatabaseConfigured() });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.get("/media/:id", async (req, res) => {
    try {
      const id = String(req.params["id"] || "").trim();
      if (!/^med_[a-f0-9]+$/i.test(id)) {
        res.status(400).json({ error: "Invalid media ID." });
        return;
      }
      const asset = await getMediaUploadById(id);
      if (!asset) {
        res.status(404).json({ error: "Media not found." });
        return;
      }
      const buf = Buffer.from(asset.dataBase64, "base64");
      res.setHeader("Content-Type", asset.mimeType);
      res.setHeader("Content-Length", String(buf.length));
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.send(buf);
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.get("/admin/auth/status", async (_req, res) => {
    try {
      const setupRequired = await isFirstRunSetupRequired();
      const envConfigured = await isEnvPasswordConfigured();
      res.setHeader("Cache-Control", "no-store");
      res.json({
        setupRequired,
        envConfigured,
        dbConnected: hasDatabaseConfigured()
      });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.post("/admin/auth/setup", async (req, res) => {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: "Forbidden: Invalid request origin." });
      return;
    }
    try {
      const setupRequired = await isFirstRunSetupRequired();
      if (!setupRequired) {
        res.status(403).json({
          error: "Admin credentials are already configured. Please use the login form."
        });
        return;
      }
      const parsed = setupSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid input." });
        return;
      }
      const configuredEmail = getConfiguredAdminEmail();
      if (!timingSafeEqualStrings(parsed.data.email.trim().toLowerCase(), configuredEmail)) {
        res.status(403).json({
          error: `Initial setup is restricted to the configured admin email (${configuredEmail}).`
        });
        return;
      }
      const passwordHash = await hashPassword(parsed.data.password);
      const now = /* @__PURE__ */ new Date();
      const [user] = await db.insert(adminUsers).values({
        uid: `admin:${configuredEmail}`,
        email: configuredEmail,
        name: "Nova Jewels Admin",
        role: "admin",
        passwordHash,
        lastLoginAt: now,
        updatedAt: now
      }).onConflictDoUpdate({
        target: adminUsers.email,
        set: {
          passwordHash,
          lastLoginAt: now,
          updatedAt: now
        }
      }).returning();
      const session = await createAdminSession(user.id, user.email, true, req);
      emitSessionCookie(res, session.rawToken, session.maxAgeSeconds);
      await ensureSeeded();
      await logAudit(user.email, "setup", "auth", String(user.id), "Completed initial admin password setup");
      res.status(201).json({
        user: {
          email: user.email,
          name: user.name,
          role: user.role,
          authMethod: "session",
          lastLoginAt: user.lastLoginAt?.toISOString() ?? null
        },
        csrfToken: session.csrfToken
      });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.post("/admin/auth/login", async (req, res) => {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: "Forbidden: Invalid request origin." });
      return;
    }
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
      return;
    }
    const ip = getClientIp(req);
    const email = parsed.data.email.trim().toLowerCase();
    const rate = await checkLoginRateLimit(ip, email);
    if (rate.blocked) {
      res.setHeader("Retry-After", String(rate.retryAfterSec));
      res.status(429).json({
        error: "Too many failed login attempts. Please wait 15 minutes and try again."
      });
      return;
    }
    try {
      const result = await verifyAdminCredentials(email, parsed.data.password);
      if (!result.ok || !result.adminUser) {
        await recordLoginAttempt(ip, email, false);
        res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
        return;
      }
      await recordLoginAttempt(ip, email, true);
      const session = await createAdminSession(
        result.adminUser.id,
        result.adminUser.email,
        Boolean(parsed.data.rememberMe),
        req
      );
      emitSessionCookie(res, session.rawToken, session.maxAgeSeconds);
      await ensureSeeded();
      await logAudit(result.adminUser.email, "login", "auth", String(result.adminUser.id), "Signed in to Admin Panel");
      res.json({
        user: {
          email: result.adminUser.email,
          name: result.adminUser.name,
          role: result.adminUser.role,
          authMethod: "session",
          lastLoginAt: result.adminUser.lastLoginAt?.toISOString() ?? null
        },
        csrfToken: session.csrfToken,
        dbConnected: hasDatabaseConfigured()
      });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.post("/admin/auth/firebase-login", async (req, res) => {
    if (!verifyOriginOrCustomHeader(req)) {
      res.status(403).json({ error: "Forbidden: Invalid request origin." });
      return;
    }
    if (!adminAuth) {
      res.status(503).json({ error: "Google Sign-In is not configured on this server." });
      return;
    }
    const idToken = typeof req.body?.idToken === "string" ? req.body.idToken.trim() : "";
    const rememberMe = Boolean(req.body?.rememberMe);
    if (!idToken) {
      res.status(401).json({ error: INVALID_CREDENTIALS_MESSAGE });
      return;
    }
    try {
      const decoded = await adminAuth.verifyIdToken(idToken);
      const tokenEmail = (decoded.email || "").trim().toLowerCase();
      if (!decoded.email_verified || !timingSafeEqualStrings(tokenEmail, getConfiguredAdminEmail())) {
        res.status(403).json({ error: "This Google account is not authorized for admin access." });
        return;
      }
      const now = /* @__PURE__ */ new Date();
      const [user] = await db.insert(adminUsers).values({
        uid: decoded.uid,
        email: tokenEmail,
        name: decoded.name || "Nova Jewels Admin",
        role: "admin",
        lastLoginAt: now,
        updatedAt: now
      }).onConflictDoUpdate({
        target: adminUsers.email,
        set: { lastLoginAt: now, updatedAt: now }
      }).returning();
      const session = await createAdminSession(user.id, user.email, rememberMe, req);
      emitSessionCookie(res, session.rawToken, session.maxAgeSeconds);
      await ensureSeeded();
      await logAudit(user.email, "login", "auth", String(user.id), "Signed in via Google Authentication");
      res.json({
        user: {
          email: user.email,
          name: user.name,
          role: user.role,
          authMethod: "session",
          lastLoginAt: user.lastLoginAt?.toISOString() ?? null
        },
        csrfToken: session.csrfToken
      });
    } catch {
      res.status(401).json({ error: "Unable to verify Google Sign-In. Please try again." });
    }
  });
  router.post("/admin/auth/logout", async (req, res) => {
    const cookies = parseCookies(req.headers["cookie"]);
    const rawToken = cookies[SESSION_COOKIE_NAME];
    if (rawToken) {
      await destroyAdminSessionByToken(rawToken);
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });
  router.get("/admin/auth/me", async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    const admin = await resolveSessionFromRequest(req);
    if (!admin) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    res.json({
      user: {
        email: admin.email,
        name: admin.name,
        role: admin.role,
        authMethod: admin.authMethod,
        lastLoginAt: admin.lastLoginAt?.toISOString() ?? null
      },
      csrfToken: admin.csrfToken,
      dbConnected: hasDatabaseConfigured()
    });
  });
  router.use("/admin", requireAdminAuth);
  router.get("/admin/dashboard", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const data = await getDashboardStats();
      res.json({ ...data, dbConnected: hasDatabaseConfigured() });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.get("/admin/audit-logs", async (req, res) => {
    try {
      const limit = Number(req.query["limit"] || 60);
      const logs = await listAuditLogs(Number.isFinite(limit) ? limit : 60);
      res.json({ logs });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.get("/admin/products", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const items = await listAllProductsAdmin();
      res.json({ products: items });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.post("/admin/products", async (req, res) => {
    const parsed = productSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid product data." });
      return;
    }
    try {
      const created = await createProduct(parsed.data, req.admin.email);
      res.status(201).json({ product: created });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.put("/admin/products/:id", async (req, res) => {
    const parsed = productSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid product data." });
      return;
    }
    try {
      const id = String(req.params["id"] || "");
      const updated = await updateProduct(id, parsed.data, req.admin.email);
      res.json({ product: updated });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.delete("/admin/products/:id", async (req, res) => {
    try {
      const id = String(req.params["id"] || "");
      await deleteProduct(id, req.admin.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.get("/admin/categories", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const items = await listAllCategoriesAdmin();
      res.json({ categories: items });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.post("/admin/categories", async (req, res) => {
    const parsed = categorySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid category data." });
      return;
    }
    try {
      const created = await createCategory(parsed.data, req.admin.email);
      res.status(201).json({ category: created });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.put("/admin/categories/:id", async (req, res) => {
    const id = Number(req.params["id"]);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Invalid category ID." });
      return;
    }
    const parsed = categorySchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid category data." });
      return;
    }
    try {
      const updated = await updateCategory(id, parsed.data, req.admin.email);
      res.json({ category: updated });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.delete("/admin/categories/:id", async (req, res) => {
    const id = Number(req.params["id"]);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Invalid category ID." });
      return;
    }
    try {
      await deleteCategory(id, req.admin.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.get("/admin/sales", async (_req, res) => {
    try {
      const sales = await listSaleCampaigns();
      res.json({ sales });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.post("/admin/sales", async (req, res) => {
    const parsed = saleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid sale campaign." });
      return;
    }
    try {
      const created = await createSaleCampaign(parsed.data, req.admin.email);
      res.status(201).json({ sale: created });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.put("/admin/sales/:id", async (req, res) => {
    const id = Number(req.params["id"]);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Invalid campaign ID." });
      return;
    }
    const parsed = saleSchema.partial().safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid sale campaign." });
      return;
    }
    try {
      const updated = await updateSaleCampaign(id, parsed.data, req.admin.email);
      res.json({ sale: updated });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.delete("/admin/sales/:id", async (req, res) => {
    const id = Number(req.params["id"]);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "Invalid campaign ID." });
      return;
    }
    try {
      await deleteSaleCampaign(id, req.admin.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.get("/admin/settings", async (_req, res) => {
    try {
      res.setHeader("Cache-Control", "no-store");
      const settings = await getAllSettings();
      res.json({ settings });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.put("/admin/settings/:key", async (req, res) => {
    const key = String(req.params["key"] || "");
    if (!["homepage", "branding", "content", "contact", "seo"].includes(key)) {
      res.status(400).json({ error: "Unknown settings group." });
      return;
    }
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      res.status(400).json({ error: "Settings payload must be a JSON object." });
      return;
    }
    try {
      const settings = await updateSetting(
        key,
        req.body,
        req.admin.email
      );
      res.json({ settings });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.get("/admin/media", async (_req, res) => {
    try {
      const media = await listMediaUploads();
      res.json({ media });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  router.post(
    "/admin/media",
    express.json({ limit: "22mb" }),
    async (req, res) => {
      try {
        const filename = typeof req.body?.filename === "string" ? req.body.filename : "upload";
        const dataUrl = typeof req.body?.dataUrl === "string" ? req.body.dataUrl : "";
        const match = /^data:([a-zA-Z0-9/+.-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl);
        if (!match) {
          res.status(400).json({ error: "Invalid file upload format." });
          return;
        }
        const declaredMime = match[1].toLowerCase();
        const base64Clean = match[2].replace(/\s+/g, "");
        const buf = Buffer.from(base64Clean, "base64");
        const detectedMime = detectMimeFromMagicBytes(buf);
        if (!detectedMime || !ALLOWED_MEDIA_MIME[detectedMime]) {
          res.status(400).json({
            error: "Unsupported file type. Allowed formats: JPG, JPEG, PNG, WebP, GIF, MP4, WebM."
          });
          return;
        }
        if (declaredMime !== detectedMime && !(declaredMime === "image/jpg" && detectedMime === "image/jpeg")) {
          if (ALLOWED_MEDIA_MIME[declaredMime] !== ALLOWED_MEDIA_MIME[detectedMime]) {
            res.status(400).json({ error: "File content does not match declared file type." });
            return;
          }
        }
        const kind = ALLOWED_MEDIA_MIME[detectedMime];
        const maxBytes = kind === "video" ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
        if (buf.length > maxBytes) {
          res.status(400).json({
            error: kind === "video" ? "Video file exceeds the 14 MB maximum size." : "Image file exceeds the 5 MB maximum size."
          });
          return;
        }
        const asset = await saveMediaUpload({
          filename,
          mimeType: detectedMime,
          dataBase64: buf.toString("base64"),
          sizeBytes: buf.length,
          uploadedBy: req.admin.email
        });
        res.status(201).json({ asset });
      } catch (err) {
        sendError(res, err, 400);
      }
    }
  );
  router.delete("/admin/media/:id", async (req, res) => {
    try {
      const id = String(req.params["id"] || "");
      await deleteMediaUpload(id, req.admin.email);
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.post("/admin/migrate-local", async (req, res) => {
    const rawItems = Array.isArray(req.body?.products) ? req.body.products : [];
    const validItems = [];
    for (const raw of rawItems) {
      const parsed = productSchema.safeParse(raw);
      if (parsed.success) validItems.push(parsed.data);
    }
    try {
      const result = await importLegacyProducts(validItems, req.admin.email);
      res.json(result);
    } catch (err) {
      sendError(res, err, 400);
    }
  });
  router.post("/admin/change-password", async (req, res) => {
    const newPassword = typeof req.body?.newPassword === "string" ? req.body.newPassword : "";
    if (newPassword.length < 10) {
      res.status(400).json({ error: "New password must be at least 10 characters." });
      return;
    }
    if (await isEnvPasswordConfigured()) {
      res.status(400).json({
        error: "Admin password is managed by server environment variables (ADMIN_PASSWORD_HASH / ADMIN_PASSWORD). Update it in your environment settings."
      });
      return;
    }
    if (!hasDatabaseConfigured()) {
      res.status(503).json({
        error: "Database is not connected yet. Update ADMIN_PASSWORD in your environment variables or attach PostgreSQL."
      });
      return;
    }
    try {
      const passwordHash = await hashPassword(newPassword);
      await db.update(adminUsers).set({ passwordHash, updatedAt: /* @__PURE__ */ new Date() }).where(eq3(adminUsers.id, req.admin.id));
      await logAudit(req.admin.email, "update", "auth", String(req.admin.id), "Updated admin password");
      res.json({ ok: true });
    } catch (err) {
      sendError(res, err, 500);
    }
  });
  return router;
}

// src/vercelApp.ts
var app = express2();
app.set("trust proxy", 1);
app.use(express2.json({ limit: "2mb" }));
app.use("/api", createAdminRouter());
app.get("/api/health", async (_req, res) => {
  let catalogCount = PRODUCTS.length;
  try {
    const snap = await getStorefrontSnapshot();
    catalogCount = snap.products.length;
  } catch {
  }
  res.json({
    ok: true,
    dbConnected: hasDatabaseConfigured(),
    hasGeminiKey: Boolean(process.env["GEMINI_API_KEY"]?.trim()),
    catalogCount
  });
});
app.get("/api/catalog", async (_req, res) => {
  try {
    const snap = await getStorefrontSnapshot();
    res.json({
      categories: snap.categories,
      products: snap.products,
      policies: {
        ...STORE_POLICIES,
        freeShippingThreshold: snap.settings.content.freeShippingThreshold,
        standardShippingFee: snap.settings.content.standardShippingFee,
        whatsappNumber: snap.settings.contact.whatsappNumber,
        phoneDisplay: snap.settings.contact.phoneDisplay,
        email: snap.settings.contact.email
      }
    });
  } catch {
    res.json({
      categories: CATEGORIES,
      products: PRODUCTS,
      policies: STORE_POLICIES
    });
  }
});
app.use((err, _req, res, _next) => {
  console.error("[NovaJewels API Unhandled Error]", err);
  if (!res.headersSent) {
    res.status(500).json({ error: "A server error occurred. Please try again." });
  }
});
var vercelApp_default = app;
export {
  vercelApp_default as default
};
