/* eslint-disable no-unused-vars */
import { round, num } from "./_helpers";

// CalcStructCost.com — Roofing calculators (10)
// Real engineering formulas: pitch geometry (rise/run, cos), shingle/material areas with
// pitch-corrected slope length, truss spacing per IRC, rain gutter sizing per IPC/SMACNA.

export const roofingCalculators = [
    {
        id: "roofing-material",
        slug: "roofing-material-calculator",
        title: "Roofing Material Calculator",
        shortTitle: "Roofing Material",
        category: "roofing",
        icon: "House",
        iconColor: "text-red-600 dark:text-red-400",
        iconBg: "bg-red-100 dark:bg-red-950/40",
        description: "Pitch-corrected sheet metal / shingle quantity for any rectangular roof.",
        longDescription:
            "Estimate roofing sheets or panels needed for a gable / hip roof. Plan area is corrected by the pitch (slope area = plan / cos θ), then divided by sheet coverage with a wastage allowance.",
        inputs: [
            { name: "length", label: "Roof Length", type: "number", unit: "m", default: 10, min: 0, step: 0.1 },
            { name: "width", label: "Roof Width", type: "number", unit: "m", default: 8, min: 0, step: 0.1 },
            { name: "pitch", label: "Roof Pitch", type: "number", unit: "°", default: 30, min: 0, max: 60, step: 1 },
            { name: "sheetA", label: "Sheet Coverage", type: "number", unit: "m²", default: 3, min: 0.1, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, max: 25, step: 0.5 },
        ],
        compute: (v) => {
            const flat = num(v.length) * num(v.width);
            const slope = flat / Math.cos((num(v.pitch) * Math.PI) / 180);
            const total = slope * (1 + num(v.wastage) / 100);
            const sheets = Math.ceil(total / num(v.sheetA, 1));
            return {
                primary: { label: "Sheets Required", value: sheets, unit: "sheets" },
                breakdown: [
                    { label: "Plan Area", value: round(flat, 2), unit: "m²" },
                    { label: "Slope Area", value: round(slope, 2), unit: "m²" },
                    { label: "With Wastage", value: round(total, 2), unit: "m²" },
                    { label: "Slope Area (sq ft)", value: round(slope * 10.764, 1), unit: "sq ft" },
                ],
            };
        },
        formula: {
            equation: "A_slope = A_plan / cos(θ);  N_sheets = ⌈A_slope × (1 + w) / A_sheet⌉",
            explanation:
                "Roof surface area increases with pitch — divide the flat plan area by the cosine of the pitch angle to get the slope area. Add wastage and divide by each sheet's net coverage.",
        },
        examples: [
            { title: "10 × 8 m roof, 30°, 3 m² sheets, 10 % waste", inputs: {}, result: "34 sheets" },
        ],
        faqs: [
            { q: "What pitch should I use?", a: "Common residential pitches: 15° (4-in-12), 22.5° (6-in-12), 30° (7-in-12), 45° (12-in-12)." },
            { q: "Is plan area the same as slope area?", a: "No. Slope area is always larger by 1/cos θ. A 30° pitch increases area by ≈ 15 %." },
        ],
        relatedIds: ["roof-area", "shingle", "metal-roofing", "roof-cost"],
        tags: ["roofing", "sheet", "shingle", "metal"],
        flags: { trending: true, popular: true, featured: true, newAdded: false },
    },
    {
        id: "roof-pitch",
        slug: "roof-pitch-calculator",
        title: "Roof Pitch Calculator",
        shortTitle: "Roof Pitch",
        category: "roofing",
        icon: "Compass",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Convert between roof pitch (rise-in-12 / x-in-12), angle (°) and percentage slope.",
        longDescription:
            "Enter rise and run (or pick a standard rise-in-12) and instantly get the pitch angle, slope %, ratio (e.g. 6:12) and slope length. Pitch is the most common spec on US roofs.",
        inputs: [
            { name: "mode", label: "Input As", type: "select", default: "riserun", options: [
                { value: "riserun", label: "Rise + Run" },
                { value: "ratio", label: "x-in-12 Ratio" },
                { value: "angle", label: "Angle (°)" },
            ] },
            { name: "rise", label: "Rise", type: "number", unit: "", default: 6, min: 0, step: 0.1 },
            { name: "run", label: "Run", type: "number", unit: "", default: 12, min: 0.1, step: 0.1 },
            { name: "ratio", label: "Rise-in-12", type: "number", unit: "", default: 6, min: 0, max: 24, step: 0.5 },
            { name: "angle", label: "Angle", type: "number", unit: "°", default: 26.57, min: 0, max: 90, step: 0.1 },
        ],
        compute: (v) => {
            let rise, run;
            if (v.mode === "ratio") { rise = num(v.ratio); run = 12; }
            else if (v.mode === "angle") {
                const a = (num(v.angle) * Math.PI) / 180;
                rise = Math.tan(a) * 12;
                run = 12;
            } else { rise = num(v.rise); run = num(v.run, 12); }
            const angle = (Math.atan(rise / run) * 180) / Math.PI;
            const slopePct = (rise / run) * 100;
            const xIn12 = (rise / run) * 12;
            const slopeLength = Math.sqrt(Math.max(0, rise * rise + run * run));
            const lossPct = (1 / Math.cos((angle * Math.PI) / 180) - 1) * 100;
            return {
                primary: { label: "Pitch Angle", value: round(angle, 2), unit: "°" },
                breakdown: [
                    { label: "Pitch Ratio (x-in-12)", value: round(xIn12, 2), unit: "in 12" },
                    { label: "Slope %", value: round(slopePct, 1), unit: "%" },
                    { label: "Slope Length per Run", value: round(slopeLength, 3), unit: "" },
                    { label: "Pitch Class", value: angle < 9.5 ? "Low Slope" : angle < 18.5 ? "Conventional" : angle < 33.7 ? "Steep" : "Very Steep", unit: "" },
                    { label: "Area Increase Over Plan", value: round(lossPct, 1), unit: "%" },
                ],
                notes: angle < 9.5 ? "Below 4:12 — most asphalt shingle warranties void; use TPO/EPDM membrane." : null,
            };
        },
        formula: {
            equation: "θ = atan(rise / run);  slope % = rise/run × 100;  slope length = √(rise² + run²)",
            explanation:
                "Pitch can be expressed as rise/run, an angle, a percentage or an x-in-12 ratio. They are all equivalent. Slope length per unit run is the hypotenuse of the rise-run right triangle.",
        },
        examples: [
            { title: "6:12 pitch", inputs: { mode: "ratio", ratio: 6 }, result: "26.57° / 50 % slope" },
            { title: "Rise 4 m / Run 8 m", inputs: { mode: "riserun", rise: 4, run: 8 }, result: "26.57° / 50 % / 6:12" },
        ],
        faqs: [
            { q: "What's a low-slope roof?", a: "Anything below 2:12 (9.5°) is low-slope and requires membrane systems (TPO, EPDM, modified bitumen) — shingles void warranty." },
            { q: "Common residential pitches?", a: "4:12 (18°), 6:12 (26.6°), 8:12 (33.7°), 12:12 (45°). Snowy climates favour 8:12+ for shedding snow." },
        ],
        relatedIds: ["roof-slope", "roof-area", "shingle", "roofing-material"],
        tags: ["pitch", "slope", "rise", "run", "angle"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "roof-area",
        slug: "roof-area-calculator",
        title: "Roof Area Calculator",
        shortTitle: "Roof Area",
        category: "roofing",
        icon: "FrameCorners",
        iconColor: "text-orange-600 dark:text-orange-400",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Total roof surface area — gable, hip, shed or complex multi-slope roofs.",
        longDescription:
            "Calculate total roof slope area for a given building footprint, pitch and roof type. Hip roofs share the same area as gable for the same plan and pitch but differ in shingle waste.",
        inputs: [
            { name: "length", label: "Building Length", type: "number", unit: "m", default: 12, min: 0, step: 0.1 },
            { name: "width", label: "Building Width", type: "number", unit: "m", default: 8, min: 0, step: 0.1 },
            { name: "pitch", label: "Roof Pitch", type: "number", unit: "°", default: 30, min: 0, max: 60, step: 1 },
            { name: "type", label: "Roof Type", type: "select", default: "gable", options: [
                { value: "gable", label: "Gable (2 slopes)" },
                { value: "hip", label: "Hip (4 slopes)" },
                { value: "shed", label: "Shed / Mono-slope" },
                { value: "gambrel", label: "Gambrel" },
            ] },
            { name: "overhang", label: "Eave Overhang", type: "number", unit: "m", default: 0.6, min: 0, max: 2, step: 0.05 },
            { name: "complexity", label: "Complexity Factor", type: "number", unit: "", default: 1.0, min: 1, max: 1.4, step: 0.05, help: "1.0 simple · 1.1 hip+valleys · 1.2 cut-up · 1.3 cottage" },
        ],
        compute: (v) => {
            const oh = num(v.overhang) * 2;
            const L = num(v.length) + oh;
            const W = num(v.width) + oh;
            const plan = L * W;
            const pitchRad = (num(v.pitch) * Math.PI) / 180;
            const cf = num(v.complexity, 1);
            let slope;
            if (v.type === "shed") slope = plan / Math.cos(pitchRad);
            else if (v.type === "gambrel") slope = (plan / Math.cos((Math.PI / 180) * 30)) * 0.6 + (plan / Math.cos((Math.PI / 180) * 60)) * 0.4;
            else slope = plan / Math.cos(pitchRad); // gable & hip share total slope
            slope *= cf;
            const ridge = v.type === "gable" ? L : v.type === "hip" ? Math.max(L - W, 0) : 0;
            const eaves = 2 * L + (v.type === "hip" ? 2 * W : v.type === "shed" ? W : 0);
            return {
                primary: { label: "Total Slope Area", value: round(slope, 2), unit: "m²" },
                breakdown: [
                    { label: "Plan Footprint (with overhang)", value: round(plan, 2), unit: "m²" },
                    { label: "Slope Area (sq ft)", value: round(slope * 10.764, 1), unit: "sq ft" },
                    { label: "Slope Area (squares)", value: round((slope * 10.764) / 100, 2), unit: "sq" },
                    { label: "Ridge Length", value: round(ridge, 2), unit: "m" },
                    { label: "Eave Length", value: round(eaves, 2), unit: "m" },
                    { label: "Pitch Multiplier", value: round(1 / Math.cos(pitchRad), 3), unit: "×" },
                ],
            };
        },
        formula: {
            equation: "A = (L + 2·oh) × (W + 2·oh) / cos(θ) × complexity",
            explanation:
                "Add the eave overhang to both dimensions, divide by cos of pitch for true slope area, then apply a complexity factor for valleys / hips / dormers. Roof area in 'squares' is sq ft / 100 (US).",
        },
        examples: [
            { title: "12 × 8 m gable, 30°, 0.6 m overhang", inputs: {}, result: "≈ 138 m² (1485 sq ft / 14.85 sq)" },
        ],
        faqs: [
            { q: "What is a 'square'?", a: "1 roofing square = 100 sq ft (9.29 m²). Shingles and underlayment are sold by the square." },
            { q: "Hip vs gable area?", a: "Same plan and pitch yield identical slope areas, but hip roofs cut more shingles into triangles → more waste (≈ 12 % vs 7 %)." },
        ],
        relatedIds: ["roofing-material", "shingle", "roof-pitch", "roof-cost"],
        tags: ["area", "slope", "roof", "squares"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "shingle",
        slug: "shingle-calculator",
        title: "Shingle Calculator",
        shortTitle: "Shingle",
        category: "roofing",
        icon: "StackPlus",
        iconColor: "text-stone-700 dark:text-stone-300",
        iconBg: "bg-stone-100 dark:bg-stone-900/40",
        description: "Asphalt shingle bundles needed by roof area, with starter strips, ridge cap and waste.",
        longDescription:
            "Standard architectural / 3-tab asphalt shingles cover 33⅓ sq ft (3.1 m²) per bundle. This tool computes bundles, starter strip, ridge cap and a hip / gable waste allowance.",
        inputs: [
            { name: "slopeArea", label: "Roof Slope Area", type: "number", unit: "m²", default: 138, min: 0, step: 0.5 },
            { name: "ridgeLen", label: "Ridge / Hip Length", type: "number", unit: "m", default: 12, min: 0, step: 0.1 },
            { name: "eaveLen", label: "Eave Length (starter)", type: "number", unit: "m", default: 24, min: 0, step: 0.1 },
            { name: "type", label: "Roof Type", type: "select", default: "gable", options: [
                { value: "gable", label: "Gable (≈ 7 % waste)" },
                { value: "hip", label: "Hip (≈ 12 % waste)" },
                { value: "complex", label: "Cut-up (≈ 15 % waste)" },
            ] },
            { name: "bundleA", label: "Bundle Coverage", type: "number", unit: "m²", default: 3.1, min: 0.1, step: 0.05, help: "33⅓ sq ft / 3.1 m² per bundle" },
        ],
        compute: (v) => {
            const sa = num(v.slopeArea);
            const wasteMap = { gable: 0.07, hip: 0.12, complex: 0.15 };
            const waste = wasteMap[v.type] || 0.07;
            const totalArea = sa * (1 + waste);
            const fieldBundles = Math.ceil(totalArea / num(v.bundleA, 3.1));
            // Starter: 1 bundle covers ~32 m of starter; Ridge cap: 1 bundle covers ~10 m of ridge
            const starterBundles = Math.ceil(num(v.eaveLen) / 32);
            const ridgeBundles = Math.ceil(num(v.ridgeLen) / 10);
            const totalBundles = fieldBundles + starterBundles + ridgeBundles;
            const squares = (totalArea * 10.764) / 100;
            return {
                primary: { label: "Total Bundles", value: totalBundles, unit: "bundles" },
                breakdown: [
                    { label: "Field Shingles", value: fieldBundles, unit: "bundles" },
                    { label: "Starter Strip", value: starterBundles, unit: "bundles" },
                    { label: "Ridge / Hip Cap", value: ridgeBundles, unit: "bundles" },
                    { label: "Slope Area + Waste", value: round(totalArea, 2), unit: "m²" },
                    { label: "Roofing Squares", value: round(squares, 2), unit: "sq" },
                    { label: "Roofing Nails (≈ 4/shingle)", value: Math.ceil(totalArea * 18), unit: "nails" },
                ],
                notes: "3 bundles ≈ 1 square. Most shingles need 4 nails per piece on slopes < 4:12 use 6 nails (high-wind).",
            };
        },
        formula: {
            equation: "Bundles = ⌈slope_area × (1 + waste) / 3.1 m²⌉ + starter + ridge cap",
            explanation:
                "Each architectural-shingle bundle covers 33.3 sq ft (3.1 m²). Add ~7 % waste on simple gable, ~12 % on hip, ~15 % on cut-up roofs. Starter strips and ridge cap come from separate dedicated bundles.",
        },
        examples: [
            { title: "138 m² gable, ridge 12 m, eaves 24 m", inputs: {}, result: "≈ 49 bundles (47 field + 1 starter + 2 ridge cap)" },
        ],
        faqs: [
            { q: "How many bundles per square?", a: "Most architectural shingles: 3 bundles per square (100 sq ft). Some heavy/luxury lines need 4-5." },
            { q: "Architectural vs 3-tab?", a: "Architectural (laminated) shingles are 25-30 yr rated, dimensional. 3-tab is the cheap 20-yr basic — being phased out by major brands." },
        ],
        relatedIds: ["roofing-material", "roof-area", "metal-roofing", "roof-cost"],
        tags: ["shingle", "asphalt", "bundle"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "roof-cost",
        slug: "roof-cost-calculator",
        title: "Roof Cost Calculator",
        shortTitle: "Roof Cost",
        category: "roofing",
        icon: "MoneyWavy",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Total installed roofing cost — material + underlayment + labour + tear-off.",
        longDescription:
            "Build a complete roofing budget: shingles or metal panels, underlayment, drip edge, ridge cap, labour, tear-off and dump fees. Returns per-square and total numbers in your currency.",
        inputs: [
            { name: "area", label: "Slope Area", type: "number", unit: "m²", default: 150, min: 0, step: 1 },
            { name: "matType", label: "Material", type: "select", default: "shingle", options: [
                { value: "shingle", label: "Asphalt Shingle" },
                { value: "metal", label: "Metal Standing Seam" },
                { value: "tile", label: "Concrete / Clay Tile" },
                { value: "membrane", label: "TPO / EPDM Membrane" },
            ] },
            { name: "matRate", label: "Material Rate", type: "number", unit: "/m²", default: 650, min: 0, step: 25, help: "All-in material/m² in your currency" },
            { name: "labourRate", label: "Labour Rate", type: "number", unit: "/m²", default: 350, min: 0, step: 25 },
            { name: "underlayRate", label: "Underlayment", type: "number", unit: "/m²", default: 90, min: 0, step: 5 },
            { name: "tearOff", label: "Tear-off Existing?", type: "select", default: "no", options: [
                { value: "no", label: "No (new construction)" },
                { value: "single", label: "Yes — 1 layer" },
                { value: "double", label: "Yes — 2 layers" },
            ] },
            { name: "tearRate", label: "Tear-off Rate", type: "number", unit: "/m²", default: 120, min: 0, step: 10 },
            { name: "overhead", label: "Overhead + Profit", type: "number", unit: "%", default: 18, min: 0, max: 35, step: 1 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const matCost = A * num(v.matRate);
            const labCost = A * num(v.labourRate);
            const underCost = A * num(v.underlayRate);
            const tearMult = v.tearOff === "double" ? 1.6 : v.tearOff === "single" ? 1 : 0;
            const tearCost = A * num(v.tearRate) * tearMult;
            const subTotal = matCost + labCost + underCost + tearCost;
            const op = subTotal * (num(v.overhead, 0) / 100);
            const total = subTotal + op;
            const squares = (A * 10.764) / 100;
            return {
                primary: { label: "Total Project Cost", value: round(total, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Material", value: round(matCost, 0), unit: "" , money: true },
                    { label: "Underlayment", value: round(underCost, 0), unit: "" , money: true },
                    { label: "Labour", value: round(labCost, 0), unit: "" , money: true },
                    { label: "Tear-off", value: round(tearCost, 0), unit: "" , money: true },
                    { label: "Overhead + Profit", value: round(op, 0), unit: "" , money: true },
                    { label: "Cost per m²", value: round(total / A, 0), unit: "/m²" , money: true },
                    { label: "Cost per Square", value: round(total / squares, 0), unit: "/sq" , money: true },
                ],
            };
        },
        formula: {
            equation: "Total = (mat + underlay + labour + tear-off) × area × (1 + OH%)",
            explanation:
                "Sum each line item per m², multiply by slope area, then apply contractor overhead + profit margin (typically 15-20 %). Tear-off doubles for two existing layers.",
        },
        examples: [
            { title: "150 m² shingle, OH 18 %", inputs: {}, result: "≈ 1.61 lakh (1075/m²)" },
        ],
        faqs: [
            { q: "Why include OH + profit?", a: "Contractors must cover insurance, vehicles, supervision and profit. Typical residential OH+P: 15-25 %." },
            { q: "Reroof vs tear-off?", a: "Tear-off costs more upfront but lasts longer (no trapped moisture, full inspection of decking). Roof-overs are cheaper but limited to one layer." },
        ],
        relatedIds: ["roofing-material", "shingle", "roof-area", "metal-roofing"],
        tags: ["cost", "estimate", "budget", "roof"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "truss",
        slug: "truss-calculator",
        title: "Truss Calculator",
        shortTitle: "Truss",
        category: "roofing",
        icon: "Triangle",
        iconColor: "text-stone-800 dark:text-stone-200",
        iconBg: "bg-stone-100 dark:bg-stone-900/40",
        description: "Number of roof trusses, panel points and total chord lengths for any span.",
        longDescription:
            "Compute the number of trusses needed at a given on-centre spacing along a building length, plus chord and web lengths for a symmetric Fink / Howe / Pratt truss at a chosen pitch.",
        inputs: [
            { name: "buildingLen", label: "Building Length", type: "number", unit: "m", default: 12, min: 0, step: 0.1 },
            { name: "span", label: "Truss Span", type: "number", unit: "m", default: 8, min: 1, step: 0.1 },
            { name: "pitch", label: "Roof Pitch", type: "number", unit: "°", default: 30, min: 5, max: 60, step: 1 },
            { name: "spacing", label: "Truss Spacing", type: "number", unit: "m", default: 0.6, min: 0.3, max: 2.4, step: 0.05, help: "0.6 m typical residential, 1.2 m commercial" },
            { name: "type", label: "Truss Type", type: "select", default: "fink", options: [
                { value: "fink", label: "Fink (W)" },
                { value: "howe", label: "Howe (verticals + diagonals)" },
                { value: "queen", label: "Queen Post" },
                { value: "king", label: "King Post" },
            ] },
        ],
        compute: (v) => {
            const L = num(v.buildingLen);
            const span = num(v.span);
            const pitchRad = (num(v.pitch) * Math.PI) / 180;
            const spacing = num(v.spacing, 0.6);
            const trusses = Math.ceil(L / spacing) + 1;
            const halfSpan = span / 2;
            const rise = halfSpan * Math.tan(pitchRad);
            const topChord = Math.sqrt(Math.max(0, halfSpan * halfSpan + rise * rise)) * 2;
            const bottomChord = span;
            // Web members
            const webMap = { fink: 4, howe: 6, queen: 4, king: 2 };
            const webs = webMap[v.type] || 4;
            const avgWeb = rise * 0.7;
            const webTotal = webs * avgWeb;
            const totalLumber = (topChord + bottomChord + webTotal) * trusses;
            return {
                primary: { label: "Trusses Required", value: trusses, unit: "pcs" },
                breakdown: [
                    { label: "Top Chord (each)", value: round(topChord, 2), unit: "m" },
                    { label: "Bottom Chord (each)", value: round(bottomChord, 2), unit: "m" },
                    { label: "Apex Height", value: round(rise, 2), unit: "m" },
                    { label: "Web Members per Truss", value: webs, unit: "pcs" },
                    { label: "Avg Web Length", value: round(avgWeb, 2), unit: "m" },
                    { label: "Total Lumber Length", value: round(totalLumber, 1), unit: "m" },
                ],
                notes: "Always engage a structural engineer for trusses spanning > 6 m or with snow loads > 1 kPa.",
            };
        },
        formula: {
            equation: "N = ⌈L / spacing⌉ + 1;  top chord = √((span/2)² + rise²) × 2;  rise = (span/2)·tan θ",
            explanation:
                "Trusses divide the building length at on-centre spacing — add one for the gable end. Top chord length is twice the rafter; web members vary by truss style.",
        },
        examples: [
            { title: "12 m bldg × 8 m span × 30° × 0.6 m oc, Fink", inputs: {}, result: "21 trusses, 9.24 m top chord, 8 m bottom" },
        ],
        faqs: [
            { q: "Truss spacing rules?", a: "Residential US/India: 0.6 m (24 inch) on-centre. Commercial: 1.2 m. Pole-barn: up to 2.4 m with deeper chords." },
            { q: "Why Fink truss?", a: "Fink has the W-pattern which is the most material-efficient under symmetric loading for spans up to 12 m." },
        ],
        relatedIds: ["roof-area", "roofing-material", "roof-pitch", "shingle"],
        tags: ["truss", "rafter", "lumber", "framing"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "metal-roofing",
        slug: "metal-roofing-calculator",
        title: "Metal Roofing Calculator",
        shortTitle: "Metal Roofing",
        category: "roofing",
        icon: "Tent",
        iconColor: "text-zinc-700 dark:text-zinc-300",
        iconBg: "bg-zinc-100 dark:bg-zinc-900/40",
        description: "Standing seam / corrugated metal panel quantity, screws and ridge / eave trim.",
        longDescription:
            "Compute metal roof panels by exposed coverage width and slope length, plus self-tapping screws, ridge cap, drip edge and gable-end trim.",
        inputs: [
            { name: "slopeArea", label: "Slope Area", type: "number", unit: "m²", default: 138, min: 0, step: 1 },
            { name: "panelW", label: "Panel Coverage Width", type: "number", unit: "mm", default: 1000, min: 300, max: 1500, step: 10, help: "≈ 1000 mm for trapezoidal, 460 mm for standing seam" },
            { name: "slopeLen", label: "Eave-to-Ridge Slope Length", type: "number", unit: "m", default: 4.6, min: 0.5, step: 0.1 },
            { name: "panelLen", label: "Stock Panel Length", type: "number", unit: "m", default: 5, min: 1, step: 0.1 },
            { name: "ridgeLen", label: "Ridge Length", type: "number", unit: "m", default: 12, min: 0, step: 0.1 },
            { name: "eaveLen", label: "Eave Length", type: "number", unit: "m", default: 24, min: 0, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const sa = num(v.slopeArea);
            const pw = num(v.panelW) / 1000;
            const sl = num(v.slopeLen);
            const pl = num(v.panelLen, sl);
            const w = 1 + num(v.wastage, 8) / 100;
            // panels per row across the eave
            const panelsAcross = Math.ceil((sa / sl) / pw * w);
            // each panel covers slope length up to stock length; if slope > stock, splice
            const rowsPerPanel = Math.max(1, Math.ceil(sl / pl));
            const totalPanels = panelsAcross * rowsPerPanel;
            const screws = Math.ceil(sa * 7); // ~7 screws/m² along ribs
            const ridgeCap = Math.ceil(num(v.ridgeLen) / 2.4) + 1;
            const dripEdge = num(v.eaveLen);
            return {
                primary: { label: "Panels Required", value: totalPanels, unit: "pcs" },
                breakdown: [
                    { label: "Panels Across Eave", value: panelsAcross, unit: "pcs" },
                    { label: "Rows per Panel Run", value: rowsPerPanel, unit: "pcs" },
                    { label: "Self-Tapping Screws", value: screws, unit: "pcs" },
                    { label: "Ridge Cap (2.4 m sticks)", value: ridgeCap, unit: "pcs" },
                    { label: "Drip Edge / Eave Trim", value: round(dripEdge, 2), unit: "m" },
                    { label: "Total Panel Length", value: round(totalPanels * pl, 1), unit: "m" },
                ],
                notes: "Use EPDM-washer screws every 600 mm along ribs. Avoid mixing aluminium and galvanised fasteners.",
            };
        },
        formula: {
            equation: "N_panels = ⌈(area / slope_len) / panel_width⌉ × rows_per_run × (1 + waste)",
            explanation:
                "Compute number of panels across the eave (area / slope length, divided by exposed panel width). If the slope length exceeds the stock panel, multiply by the spliced rows needed.",
        },
        examples: [
            { title: "138 m², 1000 mm panels, 4.6 m slope, 5 m stock", inputs: {}, result: "33 panels (≈ 1.5 m² each)" },
        ],
        faqs: [
            { q: "Standing seam vs corrugated?", a: "Standing seam hides fasteners under raised seams (50+ yr life). Corrugated is faster and cheaper but has exposed screw heads (20-30 yr)." },
            { q: "Screws or clips?", a: "Concealed clips on standing seam allow thermal expansion. Exposed-fastener metal needs neoprene-washer screws." },
        ],
        relatedIds: ["roofing-material", "roof-area", "roof-cost", "shingle"],
        tags: ["metal", "panel", "standing-seam", "corrugated"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "roof-slope",
        slug: "roof-slope-calculator",
        title: "Roof Slope Calculator",
        shortTitle: "Roof Slope",
        category: "roofing",
        icon: "TriangleDashed",
        iconColor: "text-orange-700 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Slope percentage from any two of: angle, rise/run or pitch ratio.",
        longDescription:
            "Quickly convert roof slope between four common formats: angle (°), percentage (%), ratio (x:12 / x:y) and decimal. Indicates code-suitable roofing materials.",
        inputs: [
            { name: "mode", label: "Input Mode", type: "select", default: "pct", options: [
                { value: "pct", label: "Slope %" },
                { value: "angle", label: "Angle (°)" },
                { value: "ratio", label: "Rise : Run" },
            ] },
            { name: "pct", label: "Slope %", type: "number", unit: "%", default: 50, min: 0, max: 200, step: 1 },
            { name: "angle", label: "Angle", type: "number", unit: "°", default: 26.57, min: 0, max: 90, step: 0.1 },
            { name: "rise", label: "Rise", type: "number", unit: "", default: 6, min: 0, step: 0.1 },
            { name: "run", label: "Run", type: "number", unit: "", default: 12, min: 0.1, step: 0.1 },
        ],
        compute: (v) => {
            let pct;
            if (v.mode === "angle") pct = Math.tan((num(v.angle) * Math.PI) / 180) * 100;
            else if (v.mode === "ratio") pct = (num(v.rise) / num(v.run, 12)) * 100;
            else pct = num(v.pct);
            const angle = (Math.atan(pct / 100) * 180) / Math.PI;
            const xIn12 = (pct / 100) * 12;
            const decimal = pct / 100;
            let category;
            if (angle < 1.5) category = "Flat (≤ 2 %)";
            else if (angle < 9.5) category = "Low Slope (2–4:12)";
            else if (angle < 18.5) category = "Conventional (4–6:12)";
            else if (angle < 33.7) category = "Medium-Steep (6–8:12)";
            else category = "Steep (> 8:12)";
            return {
                primary: { label: "Slope %", value: round(pct, 2), unit: "%" },
                breakdown: [
                    { label: "Angle", value: round(angle, 2), unit: "°" },
                    { label: "Rise-in-12", value: round(xIn12, 2), unit: ":12" },
                    { label: "Decimal Slope", value: round(decimal, 4), unit: "" },
                    { label: "Pitch Class", value: category, unit: "" },
                    { label: "Recommended Cover", value: angle < 9.5 ? "Membrane (TPO/EPDM)" : angle < 60 ? "Shingle / Metal / Tile" : "Slate / Metal only", unit: "" },
                ],
            };
        },
        formula: {
            equation: "slope % = tan(θ) × 100;  ratio = rise / run;  x-in-12 = ratio × 12",
            explanation:
                "Slope can be expressed as angle, percentage, or rise-over-run. They are interchangeable. International codes (IBC) use percent; US residential uses x-in-12.",
        },
        examples: [
            { title: "26.57° angle", inputs: { mode: "angle", angle: 26.57 }, result: "50 % / 6:12" },
        ],
        faqs: [
            { q: "Slope vs pitch?", a: "In US trade slang they are synonyms. Strictly, 'pitch' historically meant rise/full-span and 'slope' means rise/run. The latter is now near-universal." },
            { q: "Maximum slope?", a: "Theoretically up to 90°, but most products top out at 21:12 (60°). Beyond that you're into wall cladding." },
        ],
        relatedIds: ["roof-pitch", "roof-area", "roofing-material"],
        tags: ["slope", "pitch", "angle", "percentage"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "roofing-tile",
        slug: "roofing-tile-calculator",
        title: "Roofing Tile Calculator",
        shortTitle: "Roofing Tile",
        category: "roofing",
        icon: "GridNine",
        iconColor: "text-red-700 dark:text-red-300",
        iconBg: "bg-red-100 dark:bg-red-950/40",
        description: "Concrete or clay roof tiles, ridge tiles, battens and tie-down nails.",
        longDescription:
            "Estimate the number of clay / concrete interlocking tiles for your slope area, plus ridge tiles, batten linear metres and copper / galv-iron nails.",
        inputs: [
            { name: "slopeArea", label: "Slope Area", type: "number", unit: "m²", default: 150, min: 0, step: 1 },
            { name: "tilesPerSqm", label: "Tiles / m²", type: "number", unit: "", default: 10, min: 1, max: 30, step: 0.5, help: "Spanish 10/m², Mangalore 12/m², Concrete pantile 9.7/m²" },
            { name: "ridgeLen", label: "Ridge / Hip Length", type: "number", unit: "m", default: 12, min: 0, step: 0.1 },
            { name: "ridgeTilesPerM", label: "Ridge Tiles / m", type: "number", unit: "", default: 3, min: 1, max: 6, step: 0.5 },
            { name: "battenSpacing", label: "Batten Spacing", type: "number", unit: "mm", default: 320, min: 200, max: 400, step: 5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const sa = num(v.slopeArea);
            const tpsm = num(v.tilesPerSqm, 10);
            const w = 1 + num(v.wastage, 8) / 100;
            const fieldTiles = Math.ceil(sa * tpsm * w);
            const ridgeTiles = Math.ceil(num(v.ridgeLen) * num(v.ridgeTilesPerM, 3));
            const battenSpacingM = num(v.battenSpacing) / 1000;
            const battenLen = sa / battenSpacingM;
            // Tile nails: 2 per tile (perimeter) — most spec calls for 1/2 tiles in interior, all on edges, plus extras for high-wind zones
            const nails = Math.ceil(fieldTiles * 1.2);
            return {
                primary: { label: "Field Tiles", value: fieldTiles, unit: "pcs" },
                breakdown: [
                    { label: "Ridge Tiles", value: ridgeTiles, unit: "pcs" },
                    { label: "Batten Linear Length", value: round(battenLen, 1), unit: "m" },
                    { label: "Tile Nails", value: nails, unit: "pcs" },
                    { label: "Mortar (≈ 0.6 kg/ridge tile)", value: round(ridgeTiles * 0.6, 1), unit: "kg" },
                    { label: "Total Tiles", value: fieldTiles + ridgeTiles, unit: "pcs" },
                ],
            };
        },
        formula: {
            equation: "Tiles = ⌈slope_area × tiles_per_m² × (1 + waste)⌉",
            explanation:
                "Each tile profile has its own coverage. Spanish: 10/m², Mangalore (S-tile): 12/m², concrete pantile: 9.7/m². Add waste for cuts at ridges, valleys, hips and chimneys.",
            steps: [
                "Multiply slope area by tiles-per-m² for the chosen profile.",
                "Add a wastage allowance (8–12 %).",
                "Add ridge tiles (~3 per linear metre of ridge).",
                "Compute battens — slope area ÷ batten spacing.",
            ],
        },
        examples: [
            { title: "150 m² Spanish tile, 12 m ridge", inputs: {}, result: "1620 field tiles + 36 ridge tiles" },
        ],
        faqs: [
            { q: "Concrete vs clay tile?", a: "Concrete is heavier and cheaper (₹35-50/tile in India). Clay (terracotta) is lighter, holds colour for decades and costs 2-3 ×." },
            { q: "Pitch limits?", a: "Most interlocking tiles need ≥ 22.5° (5:12) without underlay; 17.5° with underlay; below that use shingles or metal." },
        ],
        relatedIds: ["roofing-material", "shingle", "roof-area", "roof-cost"],
        tags: ["tile", "clay", "concrete", "spanish"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "rain-gutter",
        slug: "rain-gutter-calculator",
        title: "Rain Gutter Calculator",
        shortTitle: "Rain Gutter",
        category: "roofing",
        icon: "CloudRain",
        iconColor: "text-sky-700 dark:text-sky-300",
        iconBg: "bg-sky-100 dark:bg-sky-950/40",
        description: "Gutter linear length, downspouts and discharge capacity per IPC / SMACNA.",
        longDescription:
            "Size rain gutters for any roof. Computes linear length, recommended gutter cross-section, downspout count and peak discharge using rational method (Q = C·i·A).",
        inputs: [
            { name: "roofPlan", label: "Roof Plan Area", type: "number", unit: "m²", default: 100, min: 0, step: 1, help: "Plan area drained, not slope area" },
            { name: "rainfall", label: "Peak Rainfall Intensity", type: "number", unit: "mm/h", default: 100, min: 10, max: 300, step: 5, help: "Use 100 yr · 5 min storm; India 100-200 mm/h" },
            { name: "eaveLen", label: "Eave Length", type: "number", unit: "m", default: 24, min: 0, step: 0.1 },
            { name: "gutterShape", label: "Gutter Profile", type: "select", default: "k150", options: [
                { value: "k125", label: "K-Style 125 mm (5\")" },
                { value: "k150", label: "K-Style 150 mm (6\")" },
                { value: "halfRound150", label: "Half-Round 150 mm" },
                { value: "halfRound200", label: "Half-Round 200 mm" },
            ] },
            { name: "downspoutD", label: "Downspout Diameter", type: "number", unit: "mm", default: 75, min: 50, max: 200, step: 5 },
        ],
        compute: (v) => {
            const A = num(v.roofPlan);
            const i = num(v.rainfall) / 1000; // m/h
            // Q = C × i × A, runoff coefficient C = 1.0 for impervious roof
            const Q = 1.0 * i * A; // m³/h
            const Lps = (Q * 1000) / 3600;
            const Gpm = Lps * 15.85;
            // Gutter capacity (SMACNA approx) — per 1° slope
            const gutterCapMap = { k125: 60, k150: 110, halfRound150: 90, halfRound200: 170 }; // m³/h capacity
            const cap = gutterCapMap[v.gutterShape] || 60;
            // Downspouts: each 75mm round handles ~50 m² roof per IPC at 100 mm/h
            const dspCap = Math.PI * Math.pow(num(v.downspoutD) / 2 / 1000, 2) * 1.0 * 3600 * 0.4; // m³/h crude
            const downspouts = Math.max(2, Math.ceil(Q / Math.max(dspCap, 0.001)));
            const rec = cap >= Q ? "Sized OK" : "Upsize gutter";
            return {
                primary: { label: "Gutter Length", value: round(num(v.eaveLen), 2), unit: "m" },
                breakdown: [
                    { label: "Peak Discharge Q", value: round(Q, 2), unit: "m³/h" },
                    { label: "Peak Flow (L/s)", value: round(Lps, 2), unit: "L/s" },
                    { label: "Peak Flow (US GPM)", value: round(Gpm, 1), unit: "GPM" },
                    { label: "Profile Capacity", value: cap, unit: "m³/h" },
                    { label: "Downspouts Required", value: downspouts, unit: "pcs" },
                    { label: "Spacing per Downspout", value: round(num(v.eaveLen) / downspouts, 1), unit: "m" },
                    { label: "Sizing Status", value: rec, unit: "" },
                ],
                notes: "Slope gutter ≥ 1:200 toward downspouts. SMACNA: 1 downspout per 12 m of gutter or 50 m² of roof.",
                chart: (() => {
                    const intensities = [25, 50, 75, 100, 125, 150, 175, 200];
                    const data = intensities.map((mmh) => ({
                        rainfall: mmh,
                        flow: Number(((mmh / 1000) * A).toFixed(2)),
                        capacity: cap,
                    }));
                    return {
                        id: "rain-gutter",
                        type: "line",
                        title: "Roof flow vs rainfall intensity",
                        subtitle: (A) + " m² catchment · " + (v.gutterShape.startsWith("k") ? "K-style" : "Half-round"),
                        data,
                        xKey: "rainfall",
                        yKey: "flow",
                        yKey2: "capacity",
                        yKeyLabel: "Roof flow (m³/h)",
                        yKey2Label: "Gutter capacity",
                        xLabel: "Rainfall intensity (mm/h)",
                        yLabel: "m³/h",
                        marker: { x: num(v.rainfall), y: Number(Q.toFixed(2)), label: "now" },
                        note: "Intersection of the two curves marks where you need to upsize the gutter profile.",
                    };
                })(),
            };
        },
        formula: {
            equation: "Q = C × i × A;  N_downspouts = ⌈Q / cap_downspout⌉",
            explanation:
                "Rational method: peak discharge Q (m³/h) equals runoff coefficient × rainfall intensity × roof area. C = 1.0 for impervious roofs. Match to gutter capacity per profile and downspout count.",
            steps: [
                "Convert rainfall intensity from mm/h to m/h.",
                "Compute Q = 1.0 × i × roof plan area.",
                "Pick a profile whose capacity ≥ Q.",
                "Provide enough downspouts so each handles ≤ 50 m².",
            ],
        },
        examples: [
            { title: "100 m² roof, 100 mm/h, 24 m eave, K-150", inputs: {}, result: "10 m³/h flow, 2 downspouts at 12 m oc" },
        ],
        faqs: [
            { q: "What rainfall intensity?", a: "Use the 100-year, 5-minute return-period intensity from your local meteorological agency. India: 100-200 mm/h coastal, 80-120 mm/h inland." },
            { q: "K-style vs half-round?", a: "K-style holds more water for the same width. Half-round is cleaner-looking and self-flushing — common on heritage / metal roofs." },
        ],
        relatedIds: ["roof-area", "roofing-material", "roof-pitch"],
        tags: ["gutter", "downspout", "drainage", "rainfall"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
