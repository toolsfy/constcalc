/* eslint-disable no-unused-vars */
import { round, num, safeDiv, clamp } from "./_helpers";

export const materialCalculators = [
    {
        id: "paint",
        slug: "paint-calculator",
        title: "Paint Calculator",
        shortTitle: "Paint",
        category: "material",
        icon: "PaintRoller",
        iconColor: "text-rose-600 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Litres of paint required for walls and ceilings — supports doors/windows deduction.",
        longDescription: "Estimate paint quantity using surface area, coverage and number of coats. Deduct doors and windows from the paintable area.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "height", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
            { name: "doors", label: "Doors", type: "number", default: 1, min: 0, step: 1 },
            { name: "windows", label: "Windows", type: "number", default: 2, min: 0, step: 1 },
            { name: "coats", label: "Coats", type: "number", default: 2, min: 1, max: 5, step: 1 },
            { name: "coverage", label: "Coverage", type: "number", unit: "m²/L", default: 10, min: 1, step: 0.5 },
        ],
        compute: (v) => {
            const peri = 2 * (num(v.length) + num(v.width));
            const wallA = peri * num(v.height);
            const ceilingA = num(v.length) * num(v.width);
            const deduct = num(v.doors) * 1.8 + num(v.windows) * 1.5;
            const paintable = Math.max(0, wallA + ceilingA - deduct);
            const litres = safeDiv(paintable * num(v.coats), Math.max(num(v.coverage), 0.1));
            return {
                primary: { label: "Paint Required", value: round(litres, 1), unit: "L" },
                breakdown: [
                    { label: "Wall Area", value: round(wallA, 1), unit: "m²" },
                    { label: "Ceiling Area", value: round(ceilingA, 1), unit: "m²" },
                    { label: "Paintable Area", value: round(paintable, 1), unit: "m²" },
                    { label: "Gallons (US)", value: round(litres * 0.264172, 2), unit: "gal" },
                ],
            };
        },
        formula: { equation: "L = (Area × coats) / coverage_per_litre", explanation: "Standard paint coverage is 8–12 m²/L per coat." },
        examples: [{ title: "5×4×3 m room, 2 coats", inputs: {}, result: "≈ 13.8 L" }],
        faqs: [
            { q: "How many coats?", a: "Two coats are standard. Use a primer coat first if changing colour drastically or painting bare drywall." },
            { q: "Coverage varies by paint?", a: "Yes — emulsion ≈ 10 m²/L, enamel ≈ 12 m²/L, textured ≈ 4 m²/L." },
        ],
        relatedIds: ["plaster", "wallpaper", "drywall"],
        tags: ["paint", "interior"],
        flags: { trending: true, popular: true, featured: true, newAdded: false },
    },
    {
        id: "tile",
        slug: "tile-calculator",
        title: "Tile Calculator",
        shortTitle: "Tiles",
        category: "material",
        icon: "Squares",
        iconColor: "text-pink-600 dark:text-pink-400",
        iconBg: "bg-pink-100 dark:bg-pink-950/40",
        description: "Number of tiles for floors, walls and bathrooms with wastage allowance.",
        longDescription: "Calculate tile count, total area and adhesive needed. Supports custom tile sizes and grout joint width.",
        inputs: [
            { name: "area", label: "Surface Area", type: "number", unit: "m²", default: 25, min: 0, step: 0.1 },
            { name: "tileL", label: "Tile Length", type: "number", unit: "mm", default: 600, min: 0, step: 10 },
            { name: "tileW", label: "Tile Width", type: "number", unit: "mm", default: 600, min: 0, step: 10 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, step: 0.5 },
        ],
        compute: (v) => {
            const tileA = (num(v.tileL) / 1000) * (num(v.tileW) / 1000);
            const tiles = num(v.area) / tileA;
            const total = Math.ceil(tiles * (1 + num(v.wastage) / 100));
            const adhesive = num(v.area) * 4; // ~4 kg/m²
            return {
                primary: { label: "Tiles Required", value: total, unit: "pcs" },
                breakdown: [
                    { label: "Tile Area", value: round(tileA, 3), unit: "m²" },
                    { label: "Without Wastage", value: Math.ceil(tiles), unit: "pcs" },
                    { label: "Adhesive (≈4 kg/m²)", value: round(adhesive, 1), unit: "kg" },
                ],
            };
        },
        formula: { equation: "Tiles = Area / (tileL × tileW) × (1 + wastage)", explanation: "10–15% wastage is recommended for diagonal layouts and cuts." },
        examples: [{ title: "25 m² floor, 600×600 tiles", inputs: {}, result: "77 tiles" }],
        faqs: [{ q: "Wastage for diagonal layouts?", a: "Use 15% for diagonal or pattern layouts; 10% is enough for straight grid." }],
        relatedIds: ["flooring", "drywall"],
        tags: ["tile", "ceramic", "porcelain"],
        flags: { trending: true, popular: true, featured: false, newAdded: false },
    },
    {
        id: "flooring",
        slug: "flooring-calculator",
        title: "Flooring Calculator",
        shortTitle: "Flooring",
        category: "material",
        icon: "RectangleDashed",
        iconColor: "text-fuchsia-600 dark:text-fuchsia-400",
        iconBg: "bg-fuchsia-100 dark:bg-fuchsia-950/40",
        description: "Laminate, vinyl, hardwood plank quantity for any room layout.",
        longDescription: "Plank-based flooring estimator with cut wastage and total room area. Returns boxes if you supply box coverage.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 6, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "boxCoverage", label: "Coverage per Box", type: "number", unit: "m²", default: 2.2, min: 0, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, step: 0.5 },
        ],
        compute: (v) => {
            const area = num(v.length) * num(v.width);
            const total = area * (1 + num(v.wastage) / 100);
            const boxes = num(v.boxCoverage) > 0 ? Math.ceil(safeDiv(total, num(v.boxCoverage))) : 0;
            return {
                primary: { label: "Boxes Required", value: boxes, unit: "boxes" },
                breakdown: [
                    { label: "Floor Area", value: round(area, 2), unit: "m²" },
                    { label: "With Wastage", value: round(total, 2), unit: "m²" },
                    { label: "Square Feet", value: round(total * 10.7639, 1), unit: "ft²" },
                ],
            };
        },
        formula: { equation: "Boxes = ⌈Area × (1 + wastage) / coverage_per_box⌉", explanation: "Round up to whole boxes — manufacturers don't sell partials." },
        examples: [{ title: "6×4 m room, 2.2 m² boxes", inputs: {}, result: "12 boxes" }],
        faqs: [{ q: "Hardwood vs laminate wastage?", a: "Hardwood: 10%, laminate: 8%, vinyl click: 5%." }],
        relatedIds: ["tile", "drywall"],
        tags: ["flooring", "laminate", "vinyl"],
        flags: { trending: false, popular: false, featured: false, newAdded: true },
    },
    {
        id: "wallpaper",
        slug: "wallpaper-calculator",
        title: "Wallpaper Calculator",
        shortTitle: "Wallpaper",
        category: "material",
        icon: "Scroll",
        iconColor: "text-violet-600 dark:text-violet-400",
        iconBg: "bg-violet-100 dark:bg-violet-950/40",
        description: "Wallpaper rolls needed for room walls, accounting for pattern repeat.",
        longDescription: "Calculate the number of standard wallpaper rolls (10.05 m × 0.53 m) needed for a room with optional pattern-repeat allowance.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "height", label: "Wall Height", type: "number", unit: "m", default: 2.7, min: 0, step: 0.1 },
            { name: "rollLength", label: "Roll Length", type: "number", unit: "m", default: 10.05, min: 0, step: 0.05 },
            { name: "rollWidth", label: "Roll Width", type: "number", unit: "m", default: 0.53, min: 0, step: 0.01 },
            { name: "patternRepeat", label: "Pattern Repeat", type: "number", unit: "cm", default: 0, min: 0, step: 1 },
        ],
        compute: (v) => {
            const peri = 2 * (num(v.length) + num(v.width));
            const stripsPerRoll = Math.floor(num(v.rollLength) / (num(v.height) + num(v.patternRepeat) / 100));
            const stripsNeeded = num(v.rollWidth) > 0 ? Math.ceil(safeDiv(peri, num(v.rollWidth))) : 0;
            const rolls = stripsPerRoll > 0 ? Math.ceil(stripsNeeded / stripsPerRoll) : stripsNeeded;
            return {
                primary: { label: "Rolls Required", value: rolls, unit: "rolls" },
                breakdown: [
                    { label: "Perimeter", value: round(peri, 2), unit: "m" },
                    { label: "Strips per Roll", value: stripsPerRoll, unit: "" },
                    { label: "Strips Needed", value: stripsNeeded, unit: "" },
                ],
            };
        },
        formula: { equation: "Rolls = ⌈strips_needed / strips_per_roll⌉", explanation: "Strips per roll depends on room height and pattern repeat." },
        examples: [{ title: "5×4×2.7 m room, no pattern", inputs: {}, result: "5 rolls" }],
        faqs: [{ q: "Always round up?", a: "Yes — always buy at least one extra roll for repairs and future patches." }],
        relatedIds: ["paint", "tile"],
        tags: ["wallpaper", "decor"],
        flags: { trending: false, popular: false, featured: false, newAdded: false },
    },
    {
        id: "drywall",
        slug: "drywall-calculator",
        title: "Drywall (Gypsum) Calculator",
        shortTitle: "Drywall",
        category: "material",
        icon: "RectangleDashed",
        iconColor: "text-purple-600 dark:text-purple-400",
        iconBg: "bg-purple-100 dark:bg-purple-950/40",
        description: "Gypsum board sheets, screws and joint compound for interior partitions.",
        longDescription: "Estimate drywall sheets, fasteners and joint compound for ceilings and partitions.",
        inputs: [
            { name: "area", label: "Wall/Ceiling Area", type: "number", unit: "m²", default: 50, min: 0, step: 0.1 },
            { name: "sheetA", label: "Sheet Size", type: "number", unit: "m²", default: 2.88, min: 0, step: 0.01 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, step: 0.5 },
        ],
        compute: (v) => {
            const totalA = num(v.area) * (1 + num(v.wastage) / 100);
            const sheets = num(v.sheetA) > 0 ? Math.ceil(safeDiv(totalA, num(v.sheetA))) : 0;
            const screws = Math.ceil(num(v.area) * 18); // 18 per m²
            const compound = num(v.area) * 0.7; // kg/m²
            return {
                primary: { label: "Sheets Required", value: sheets, unit: "sheets" },
                breakdown: [
                    { label: "Screws (≈18/m²)", value: screws, unit: "pcs" },
                    { label: "Joint Compound", value: round(compound, 1), unit: "kg" },
                    { label: "Tape (≈1.5 m/m²)", value: round(num(v.area) * 1.5, 0), unit: "m" },
                ],
            };
        },
        formula: { equation: "Sheets = ⌈Area × (1+wastage) / sheet_area⌉", explanation: "Standard sheet is 1.2 × 2.4 m = 2.88 m²." },
        examples: [{ title: "50 m² wall area", inputs: {}, result: "20 sheets" }],
        faqs: [{ q: "How many screws?", a: "Roughly 18 screws per m² for ½″ drywall on studs at 16″ centres." }],
        relatedIds: ["paint", "wallpaper", "plaster"],
        tags: ["drywall", "gypsum", "partition"],
        flags: { trending: false, popular: false, featured: false, newAdded: true },
    },
    /* ============================================================
       NEW MATERIAL & FINISHING CALCULATORS (10) — added 2026-02
       ============================================================ */
    {
        id: "hardwood-flooring",
        slug: "hardwood-flooring-calculator",
        title: "Hardwood Flooring Calculator",
        shortTitle: "Hardwood Flooring",
        category: "material",
        icon: "Tree",
        iconColor: "text-amber-800 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Estimate hardwood planks (sq ft / boxes), wastage and total cost for solid or engineered floors.",
        longDescription:
            "Plan oak / teak / engineered wood flooring. Inputs: room L×W, plank box coverage, wastage and rate. Outputs: net sqm/sq ft, packs needed and material cost.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 6, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "boxCoverage", label: "Coverage per Box", type: "number", unit: "m²", default: 2.2, min: 0.1, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, max: 25, step: 1, help: "10 % straight, 15 % diagonal patterns" },
            { name: "ratePerBox", label: "Rate per Box", type: "number", unit: "/box", default: 4500, min: 0, step: 100 },
        ],
        compute: (v) => {
            const L = num(v.length), W = num(v.width);
            const area = L * W;
            const w = num(v.wastage, 10);
            const boxCov = num(v.boxCoverage, 1);
            const rate = num(v.ratePerBox);
            const totalArea = area * (1 + w / 100);
            const boxes = Math.ceil(totalArea / boxCov);
            const cost = boxes * rate;
            return {
                primary: { label: "Boxes Required", value: boxes, unit: "boxes" },
                breakdown: [
                    { label: "Net Floor Area", value: round(area, 2), unit: "m²" },
                    { label: "With Wastage", value: round(totalArea, 2), unit: "m²" },
                    { label: "Floor Area (sq ft)", value: round(area * 10.764, 1), unit: "sq ft" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Cost per m²", value: round(cost / area, 0), unit: "/m²" , money: true },
                ],
                notes: "Acclimatise planks in the room for 48 h before installation. Always order one extra box for repairs.",
            };
        },
        formula: {
            equation: "Boxes = ⌈(L × W × (1 + w%)) / coverage⌉",
            explanation:
                "Compute room area, add the chosen wastage allowance, then divide by box coverage and round up. Diagonal or herringbone patterns warrant a higher wastage allowance (15 %).",
        },
        examples: [{ title: "6 × 4 m, 10 % waste, 2.2 m² boxes", inputs: {}, result: "13 boxes" }],
        faqs: [
            { q: "Solid vs engineered hardwood?", a: "Solid is 100 % wood, can be sanded multiple times. Engineered uses a thin veneer over plywood — better for humid climates and concrete subfloors." },
            { q: "Pattern wastage?", a: "Straight: 10 %, diagonal: 12 %, herringbone or chevron: 15-20 %." },
        ],
        relatedIds: ["flooring", "vinyl-flooring", "carpet", "skirting-trim"],
        tags: ["hardwood", "wood", "flooring", "planks"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "vinyl-flooring",
        slug: "vinyl-laminate-flooring-calculator",
        title: "Vinyl / Laminate Flooring Calculator",
        shortTitle: "Vinyl / Laminate",
        category: "material",
        icon: "RowsPlusBottom",
        iconColor: "text-stone-700 dark:text-stone-300",
        iconBg: "bg-stone-100 dark:bg-stone-900/40",
        description: "Number of LVT planks / laminate boxes, underlay and total cost.",
        longDescription:
            "Plan vinyl click-lock or laminate flooring. Adds underlay (foam/IXPE) and skirting beading to the bill.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 3.5, min: 0, step: 0.1 },
            { name: "boxCoverage", label: "Coverage per Box", type: "number", unit: "m²", default: 2.5, min: 0.1, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
            { name: "ratePerBox", label: "Rate per Box", type: "number", unit: "/box", default: 1800, min: 0, step: 50 },
            { name: "underlayRate", label: "Underlay Rate", type: "number", unit: "/m²", default: 80, min: 0, step: 5 },
        ],
        compute: (v) => {
            const L = num(v.length), W = num(v.width);
            const area = L * W;
            const cov = num(v.boxCoverage, 1);
            const w = num(v.wastage, 8);
            const total = area * (1 + w / 100);
            const boxes = Math.ceil(total / cov);
            const matCost = boxes * num(v.ratePerBox);
            const underlayCost = area * num(v.underlayRate);
            const grand = matCost + underlayCost;
            return {
                primary: { label: "Total Cost", value: round(grand, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Floor Area", value: round(area, 2), unit: "m²" },
                    { label: "Boxes Required", value: boxes, unit: "boxes" },
                    { label: "Underlay Required", value: round(area, 2), unit: "m²" },
                    { label: "Material Cost", value: round(matCost, 0), unit: "" , money: true },
                    { label: "Underlay Cost", value: round(underlayCost, 0), unit: "" , money: true },
                    { label: "Cost per m²", value: round(grand / area, 0), unit: "/m²" , money: true },
                ],
            };
        },
        formula: {
            equation: "Boxes = ⌈(area × (1 + w)) / coverage⌉;  Total = boxes·rate + area·underlay",
            explanation:
                "Vinyl LVT and laminate are sold by box (m² coverage). Underlay foam is mandatory for laminate to dampen sound and absorb minor sub-floor unevenness.",
        },
        examples: [{ title: "5 × 3.5 m, 8 % waste", inputs: {}, result: "8 boxes + 17.5 m² underlay" }],
        faqs: [
            { q: "Vinyl vs laminate?", a: "Vinyl is waterproof and flexible — great for kitchens/baths. Laminate is harder, looks more like wood, but warps with water." },
            { q: "Underlay must-have?", a: "Yes for laminate (acoustic + moisture barrier). Many click vinyls already have a built-in pad." },
        ],
        relatedIds: ["hardwood-flooring", "carpet", "flooring", "skirting-trim"],
        tags: ["vinyl", "laminate", "lvt", "flooring"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "carpet",
        slug: "carpet-calculator",
        title: "Carpet Calculator",
        shortTitle: "Carpet",
        category: "material",
        icon: "Selection",
        iconColor: "text-rose-700 dark:text-rose-300",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Carpet area / rolls, padding and total cost from room dimensions.",
        longDescription:
            "Calculate carpet roll length needed (assuming a 12 ft / 4 m roll width), padding area, and total cost. Reduces waste by computing optimal seaming direction.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 3.5, min: 0, step: 0.1 },
            { name: "rollWidth", label: "Carpet Roll Width", type: "number", unit: "m", default: 4, min: 1, max: 5, step: 0.1, help: "12 ft = 3.66 m, 13 ft = 3.96 m" },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, max: 25, step: 1 },
            { name: "ratePerSqm", label: "Carpet Rate", type: "number", unit: "/m²", default: 800, min: 0, step: 50 },
            { name: "paddingRate", label: "Padding Rate", type: "number", unit: "/m²", default: 120, min: 0, step: 10 },
        ],
        compute: (v) => {
            const L = num(v.length), W = num(v.width);
            const rw = num(v.rollWidth, 4);
            const w = num(v.wastage, 10);
            const area = L * W;
            const totalArea = area * (1 + w / 100);
            // Roll length: pick orientation needing fewer running metres
            const opt1 = Math.max(L, Math.ceil(W / rw)) * (W <= rw ? 1 : Math.ceil(W / rw));
            const opt2 = W * (L <= rw ? 1 : Math.ceil(L / rw));
            const rollLen = Math.min(L <= rw ? L * (Math.ceil(W / rw)) : opt1, W <= rw ? W * (Math.ceil(L / rw)) : opt2);
            const matCost = totalArea * num(v.ratePerSqm);
            const padCost = area * num(v.paddingRate);
            return {
                primary: { label: "Carpet Area Required", value: round(totalArea, 2), unit: "m²" },
                breakdown: [
                    { label: "Net Floor Area", value: round(area, 2), unit: "m²" },
                    { label: "Approx Roll Running Length", value: round(rollLen, 2), unit: "m" },
                    { label: "Carpet Cost", value: round(matCost, 0), unit: "" , money: true },
                    { label: "Padding Cost", value: round(padCost, 0), unit: "" , money: true },
                    { label: "Total Cost", value: round(matCost + padCost, 0), unit: "" , money: true },
                    { label: "Yards² (US)", value: round(totalArea * 1.196, 2), unit: "yd²" },
                ],
            };
        },
        formula: {
            equation: "Carpet = L × W × (1 + w);  Roll length depends on roll width and seam direction",
            explanation:
                "Always lay carpet pile in one direction. Choose the seam direction that minimises waste (parallel to the longer wall is usually best for narrow rooms).",
        },
        examples: [{ title: "5 × 3.5 m, 10 % waste, 4 m roll", inputs: {}, result: "19.25 m²" }],
        faqs: [
            { q: "Carpet padding mandatory?", a: "Strongly recommended — extends carpet life by 50 % and adds insulation/comfort." },
            { q: "Pile direction?", a: "Towards the room's main entrance for best visual on entry." },
        ],
        relatedIds: ["hardwood-flooring", "vinyl-flooring", "flooring"],
        tags: ["carpet", "roll", "padding", "flooring"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "ceiling-tile",
        slug: "ceiling-tile-calculator",
        title: "Ceiling Tile Calculator",
        shortTitle: "Ceiling Tile",
        category: "material",
        icon: "Lego",
        iconColor: "text-sky-700 dark:text-sky-300",
        iconBg: "bg-sky-100 dark:bg-sky-950/40",
        description: "Number of suspended-grid acoustic ceiling tiles, T-grid lengths and cost.",
        longDescription:
            "Plan an Armstrong-style suspended ceiling. Outputs tiles needed (typical 600×600 mm or 600×1200 mm), main runners, cross-tees and wall angle.",
        inputs: [
            { name: "length", label: "Ceiling Length", type: "number", unit: "m", default: 6, min: 0, step: 0.1 },
            { name: "width", label: "Ceiling Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "tileLen", label: "Tile Length", type: "number", unit: "mm", default: 600, min: 100, step: 50 },
            { name: "tileWid", label: "Tile Width", type: "number", unit: "mm", default: 600, min: 100, step: 50 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
            { name: "ratePerTile", label: "Rate per Tile", type: "number", unit: "/pc", default: 65, min: 0, step: 5 },
        ],
        compute: (v) => {
            const L = num(v.length), W = num(v.width);
            const tL = num(v.tileLen) / 1000, tW = num(v.tileWid) / 1000;
            const tileArea = tL * tW;
            const area = L * W;
            const tiles = Math.ceil((area / tileArea) * (1 + num(v.wastage, 8) / 100));
            const cost = tiles * num(v.ratePerTile);
            // T-grid: main runners every 1.2 m perpendicular to longer side, cross-tees fill gaps
            const mainRunners = Math.ceil(W / 1.2);
            const mainLen = mainRunners * L;
            const crossTees = Math.ceil(area / tileArea) * 2;
            const wallAngle = 2 * (L + W);
            return {
                primary: { label: "Tiles Required", value: tiles, unit: "pcs" },
                breakdown: [
                    { label: "Ceiling Area", value: round(area, 2), unit: "m²" },
                    { label: "Tile Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Main Runner Length", value: round(mainLen, 1), unit: "m" },
                    { label: "Cross-Tee Pieces (≈)", value: crossTees, unit: "pcs" },
                    { label: "Wall Angle (perimeter)", value: round(wallAngle, 1), unit: "m" },
                    { label: "Cost per m²", value: round(cost / area, 0), unit: "/m²" , money: true },
                ],
            };
        },
        formula: {
            equation: "Tiles = ⌈(area × (1 + w)) / tile_area⌉",
            explanation:
                "Standard tile module is 600 × 600 mm or 600 × 1200 mm. T-grid runners go every 1.2 m perpendicular to the longer side; cross tees finish each tile pocket.",
        },
        examples: [{ title: "6 × 4 m, 600×600 tiles, 8 % waste", inputs: {}, result: "72 tiles" }],
        faqs: [
            { q: "Mineral fibre vs gypsum tiles?", a: "Mineral fibre absorbs sound (NRC ~0.55), gypsum is moisture-resistant. Bath/kitchen → gypsum; office → mineral fibre." },
            { q: "Standard ceiling height drop?", a: "Allow 100-150 mm clear space above tiles for AC ducts and lighting." },
        ],
        relatedIds: ["false-ceiling", "drywall", "gypsum-pop"],
        tags: ["ceiling", "tile", "suspended", "armstrong"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "insulation",
        slug: "insulation-r-value-calculator",
        title: "Insulation (R-value) Calculator",
        shortTitle: "Insulation",
        category: "material",
        icon: "Asterisk",
        iconColor: "text-teal-700 dark:text-teal-300",
        iconBg: "bg-teal-100 dark:bg-teal-950/40",
        description: "Sheets / rolls of insulation needed and the resulting wall/roof R-value.",
        longDescription:
            "Estimate fibre-glass / rockwool / EPS / XPS insulation rolls or sheets, and compute the assembly R-value (thermal resistance). Higher R = lower heat loss.",
        inputs: [
            { name: "area", label: "Area to Insulate", type: "number", unit: "m²", default: 80, min: 0, step: 1 },
            { name: "thickness", label: "Insulation Thickness", type: "number", unit: "mm", default: 100, min: 10, step: 10 },
            { name: "kValue", label: "k-value", type: "number", unit: "W/m·K", default: 0.038, min: 0.015, max: 0.1, step: 0.001, help: "Glass wool 0.038, EPS 0.035, XPS 0.028, PIR 0.022" },
            { name: "rollCoverage", label: "Coverage per Roll/Sheet", type: "number", unit: "m²", default: 7, min: 0.5, step: 0.5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, max: 25, step: 1 },
            { name: "ratePerRoll", label: "Rate per Roll", type: "number", unit: "/roll", default: 950, min: 0, step: 25 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const tMm = num(v.thickness), tM = tMm / 1000;
            const k = num(v.kValue, 0.038);
            const cov = num(v.rollCoverage, 1);
            const w = num(v.wastage, 10);
            const R_si = tM / k;
            const R_imp = R_si * 5.678;
            const Uvalue = 1 / R_si;
            const totalA = A * (1 + w / 100);
            const rolls = Math.ceil(totalA / cov);
            const cost = rolls * num(v.ratePerRoll);
            return {
                primary: { label: "R-value (SI)", value: round(R_si, 2), unit: "m²·K/W" },
                breakdown: [
                    { label: "R-value (Imperial)", value: round(R_imp, 2), unit: "ft²·°F·h/BTU" },
                    { label: "U-value", value: round(Uvalue, 3), unit: "W/m²·K" },
                    { label: "Rolls / Sheets", value: rolls, unit: "pcs" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Net Area", value: round(A, 1), unit: "m²" },
                ],
                notes: "ECBC 2017 envelope minimum: walls R ≥ 1.4, roofs R ≥ 2.1 m²·K/W.",
            };
        },
        formula: {
            equation: "R = thickness / k;  R_imperial = R_SI × 5.678;  U = 1 / R",
            explanation:
                "Thermal resistance of an insulation layer equals its thickness divided by its k-value (thermal conductivity). Lower U-value = better insulation. Imperial R-value units (ft²·°F·h/BTU) follow a 5.678 multiplier.",
        },
        examples: [{ title: "100 mm glass wool", inputs: {}, result: "R ≈ 2.63 m²·K/W (R-15 imperial)" }],
        faqs: [
            { q: "k-value reference?", a: "Glass wool 0.038, EPS 0.035, XPS 0.028, PIR/PUR 0.022, mineral wool 0.040." },
            { q: "How much insulation is enough?", a: "ECBC 2017 sets minimums per climate zone; cold/composite climates benefit from R ≥ 3.5 in roofs." },
        ],
        relatedIds: ["roofing", "drywall", "false-ceiling"],
        tags: ["insulation", "r-value", "thermal", "ecbc"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "gypsum-pop",
        slug: "gypsum-pop-calculator",
        title: "Gypsum / POP Calculator",
        shortTitle: "Gypsum / POP",
        category: "material",
        icon: "PaintBrushHousehold",
        iconColor: "text-purple-700 dark:text-purple-300",
        iconBg: "bg-purple-100 dark:bg-purple-950/40",
        description: "POP / gypsum plaster bags and water needed for ceiling or wall finishing.",
        longDescription:
            "Plaster of Paris / gypsum is applied 8-12 mm thick on walls or 6-10 mm on ceilings. This tool returns total dry mix bags (25 kg or 40 kg) and water.",
        inputs: [
            { name: "area", label: "Surface Area", type: "number", unit: "m²", default: 50, min: 0, step: 1 },
            { name: "thickness", label: "Plaster Thickness", type: "number", unit: "mm", default: 10, min: 4, max: 20, step: 1 },
            { name: "density", label: "Wet Density", type: "number", unit: "kg/m³", default: 950, min: 600, max: 1400, step: 10 },
            { name: "bagSize", label: "Bag Size", type: "select", default: "25", options: [
                { value: "25", label: "25 kg" },
                { value: "40", label: "40 kg" },
            ] },
            { name: "ratePerBag", label: "Rate per Bag", type: "number", unit: "/bag", default: 380, min: 0, step: 10 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const t = num(v.thickness) / 1000;
            const d = num(v.density, 950);
            const w = num(v.wastage, 8);
            const wt = A * t * d * (1 + w / 100); // kg
            const bagSize = num(v.bagSize, 25);
            const bags = Math.ceil(wt / bagSize);
            const cost = bags * num(v.ratePerBag);
            const water = wt * 0.45; // POP needs ~45% water by mass
            return {
                primary: { label: "Bags Required", value: bags, unit: "bags" },
                breakdown: [
                    { label: "Wet Mass", value: round(wt, 1), unit: "kg" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Water Needed", value: round(water, 1), unit: "L" },
                    { label: "Coverage per Bag", value: round((bagSize / d) / t, 1), unit: "m²/bag" },
                    { label: "Net Area", value: round(A, 1), unit: "m²" },
                ],
                notes: "Mix in small batches — POP sets in 5-10 minutes. Gypsum board joint compound has 30+ min working time.",
            };
        },
        formula: {
            equation: "Mass = area × thickness × density × (1 + w);  Bags = ⌈mass / bag size⌉",
            explanation:
                "Plaster mass is volume × wet density (≈950 kg/m³ for POP). Add a wastage allowance of 8-15 %. Each kg of dry POP needs ~0.45 L of water for a workable mix.",
        },
        examples: [{ title: "50 m², 10 mm, 25 kg bags", inputs: {}, result: "≈ 21 bags" }],
        faqs: [
            { q: "POP vs gypsum board?", a: "POP is a wet plaster — labour-intensive and longer drying. Gypsum boards offer faster dry-construction with screw-fix to studs." },
            { q: "Cracks?", a: "Avoid plastering on damp walls; provide chicken-mesh at junctions of dissimilar materials." },
        ],
        relatedIds: ["plaster", "drywall", "false-ceiling", "paint"],
        tags: ["pop", "gypsum", "plaster", "ceiling"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "false-ceiling",
        slug: "false-ceiling-calculator",
        title: "False Ceiling Calculator",
        shortTitle: "False Ceiling",
        category: "material",
        icon: "Shapes",
        iconColor: "text-indigo-700 dark:text-indigo-300",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Gypsum-board false ceiling material — boards, channels, screws and finish cost.",
        longDescription:
            "Bill of materials for a flat gypsum-board false ceiling: boards, GI channels (intermediate, perimeter, ceiling), screws, jointing tape, putty and a per-sqm cost.",
        inputs: [
            { name: "length", label: "Ceiling Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Ceiling Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "boardSize", label: "Board Size", type: "select", default: "1.22x2.44", options: [
                { value: "1.22x2.44", label: "4×8 ft (1.22 × 2.44 m)" },
                { value: "1.22x3.66", label: "4×12 ft (1.22 × 3.66 m)" },
            ] },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, max: 25, step: 1 },
            { name: "ratePerSqm", label: "All-in Rate", type: "number", unit: "/m²", default: 850, min: 0, step: 25, help: "Material + labour per m²" },
        ],
        compute: (v) => {
            const L = num(v.length), W = num(v.width);
            const area = L * W;
            const tot = area * (1 + num(v.wastage, 10) / 100);
            const boardArea = v.boardSize === "1.22x3.66" ? 4.4652 : 2.9768;
            const boards = Math.ceil(tot / boardArea);
            const intermediate = Math.ceil(W / 0.6) * L; // every 600 mm
            const perimeter = 2 * (L + W);
            const ceilingCh = Math.ceil(L / 0.45) * W; // every 450 mm hangers
            const screws = Math.ceil(area * 18); // ~18 screws / m²
            const cost = area * num(v.ratePerSqm);
            return {
                primary: { label: "Total Cost", value: round(cost, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Ceiling Area", value: round(area, 2), unit: "m²" },
                    { label: "Boards Required", value: boards, unit: "pcs" },
                    { label: "Intermediate Channel", value: round(intermediate, 1), unit: "m" },
                    { label: "Perimeter Channel", value: round(perimeter, 1), unit: "m" },
                    { label: "Ceiling Hanger Channel", value: round(ceilingCh, 1), unit: "m" },
                    { label: "Drywall Screws", value: screws, unit: "pcs" },
                ],
            };
        },
        formula: {
            equation: "Boards = ⌈(area × (1 + w)) / board_area⌉; intermediate = (W/0.6) × L",
            explanation:
                "GI grid spacing: ceiling channel every 450 mm and intermediate channel every 600 mm. Screws spaced ≤ 230 mm on edges and ≤ 300 mm on field.",
        },
        examples: [{ title: "5 × 4 m, 4×8 boards", inputs: {}, result: "8 boards + 33 m channels" }],
        faqs: [
            { q: "POP vs gypsum board ceiling?", a: "POP is cheaper but slower; gypsum boards are dry-construction with quicker installation and crisp lines." },
            { q: "Drop?", a: "Allow 150-200 mm below the slab for AC ducts, lights and cabling." },
        ],
        relatedIds: ["ceiling-tile", "gypsum-pop", "drywall", "insulation"],
        tags: ["false ceiling", "gypsum", "ceiling"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "stone-cladding",
        slug: "stone-marble-cladding-calculator",
        title: "Stone / Marble Cladding Calculator",
        shortTitle: "Stone Cladding",
        category: "material",
        icon: "Stamp",
        iconColor: "text-stone-800 dark:text-stone-200",
        iconBg: "bg-stone-100 dark:bg-stone-900/40",
        description: "Slabs / sq ft of marble, granite or sandstone cladding with adhesive and grout.",
        longDescription:
            "Plan exterior or interior stone cladding. Computes slab pieces, area in sq ft, adhesive (cement + epoxy) and grout, plus per m² installed rate.",
        inputs: [
            { name: "length", label: "Wall Length", type: "number", unit: "m", default: 8, min: 0, step: 0.1 },
            { name: "height", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
            { name: "slabL", label: "Slab Length", type: "number", unit: "m", default: 0.6, min: 0.1, step: 0.05 },
            { name: "slabW", label: "Slab Width", type: "number", unit: "m", default: 0.4, min: 0.1, step: 0.05 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 12, min: 0, max: 25, step: 1, help: "Stone needs more wastage due to colour matching" },
            { name: "ratePerSqm", label: "Stone Rate", type: "number", unit: "/m²", default: 1800, min: 0, step: 50 },
            { name: "labourPerSqm", label: "Labour & Adhesive", type: "number", unit: "/m²", default: 450, min: 0, step: 25 },
        ],
        compute: (v) => {
            const A = num(v.length) * num(v.height);
            const slabA = num(v.slabL) * num(v.slabW);
            const totalA = A * (1 + num(v.wastage, 12) / 100);
            const slabs = Math.ceil(totalA / slabA);
            const matCost = slabs * slabA * num(v.ratePerSqm);
            const labCost = A * num(v.labourPerSqm);
            const adhesiveKg = A * 5; // ~5 kg/m² thinset
            return {
                primary: { label: "Total Cost", value: round(matCost + labCost, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Wall Area", value: round(A, 2), unit: "m²" },
                    { label: "Wall Area (sq ft)", value: round(A * 10.764, 1), unit: "sq ft" },
                    { label: "Slabs Required", value: slabs, unit: "pcs" },
                    { label: "Stone Cost", value: round(matCost, 0), unit: "" , money: true },
                    { label: "Labour + Adhesive", value: round(labCost, 0), unit: "" , money: true },
                    { label: "Adhesive Required", value: round(adhesiveKg, 1), unit: "kg" },
                ],
                notes: "Stone needs colour-matched batches — order all slabs from the same lot.",
            };
        },
        formula: {
            equation: "Slabs = ⌈(area × (1 + w)) / slab_area⌉",
            explanation:
                "Wall area divided by individual slab area, padded by 12-15 % wastage for cuts and natural-stone colour matching.",
        },
        examples: [{ title: "8 × 3 m wall, 600 × 400 slabs", inputs: {}, result: "112 slabs" }],
        faqs: [
            { q: "Marble vs granite for cladding?", a: "Granite is harder and weather-resistant — best for facades. Marble is softer, suited to interiors." },
            { q: "Mechanical fix?", a: "For dry-cladding above 3 m height, use stainless-steel anchors per IS 14223 — safer than adhesive alone." },
        ],
        relatedIds: ["tile", "wall-material", "labor-cost"],
        tags: ["stone", "marble", "granite", "cladding"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "skirting-trim",
        slug: "skirting-trim-calculator",
        title: "Skirting & Trim Calculator",
        shortTitle: "Skirting & Trim",
        category: "material",
        icon: "Tray",
        iconColor: "text-orange-700 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Running metres / pieces of skirting board (PVC, MDF, wooden) and matching trim cost.",
        longDescription:
            "Take the room's perimeter, deduct door openings, and convert to standard 2.4 m or 3 m skirting strips, including a 5 % cut-wastage.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "doorWidth", label: "Door / Opening Width", type: "number", unit: "m", default: 0.9, min: 0, step: 0.05 },
            { name: "doors", label: "Number of Openings", type: "number", unit: "", default: 1, min: 0, step: 1 },
            { name: "stripLen", label: "Skirting Strip Length", type: "number", unit: "m", default: 2.4, min: 1, max: 6, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 25, step: 1 },
            { name: "ratePerStrip", label: "Rate per Strip", type: "number", unit: "/strip", default: 280, min: 0, step: 10 },
        ],
        compute: (v) => {
            const peri = 2 * (num(v.length) + num(v.width));
            const eff = peri - num(v.doors) * num(v.doorWidth);
            const total = eff * (1 + num(v.wastage, 5) / 100);
            const strips = num(v.stripLen) > 0 ? Math.ceil(safeDiv(total, num(v.stripLen))) : 0;
            const cost = strips * num(v.ratePerStrip);
            return {
                primary: { label: "Strips Required", value: strips, unit: "pcs" },
                breakdown: [
                    { label: "Room Perimeter", value: round(peri, 2), unit: "m" },
                    { label: "Effective Length", value: round(eff, 2), unit: "m" },
                    { label: "Total Length (with waste)", value: round(total, 2), unit: "m" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Cost per Running Metre", value: round(cost / total, 1), unit: "/m" , money: true },
                ],
            };
        },
        formula: {
            equation: "Strips = ⌈((perimeter − door × n) × (1 + w)) / strip_length⌉",
            explanation:
                "Compute perimeter, deduct door / window openings, add a small wastage and convert to standard strips. PVC and MDF skirtings come in 2.4 m or 3 m lengths.",
        },
        examples: [{ title: "5 × 4 m room, 1 door 0.9 m, 2.4 m strips", inputs: {}, result: "8 strips (≈ 19 m)" }],
        faqs: [
            { q: "Skirting height?", a: "75-100 mm for residential, 120-150 mm for commercial. Match floor pattern direction for clean lines." },
            { q: "Material choice?", a: "PVC is waterproof and cheapest, MDF takes paint well, solid wood is premium and long-lasting." },
        ],
        relatedIds: ["hardwood-flooring", "vinyl-flooring", "flooring", "wood-stain"],
        tags: ["skirting", "trim", "moulding"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "wood-stain",
        slug: "wood-stain-varnish-calculator",
        title: "Wood Stain / Varnish Calculator",
        shortTitle: "Wood Stain",
        category: "material",
        icon: "PaintBrushBroad",
        iconColor: "text-amber-900 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Litres / tins of stain or varnish, by coat, for any wooden surface.",
        longDescription:
            "Estimate finishing-coat volumes for stains, sealers and varnishes on wood — based on coverage rate (8-12 m²/L typical), number of coats and absorption losses on raw wood.",
        inputs: [
            { name: "area", label: "Wood Surface Area", type: "number", unit: "m²", default: 15, min: 0, step: 0.5 },
            { name: "coats", label: "Number of Coats", type: "number", unit: "", default: 3, min: 1, max: 6, step: 1 },
            { name: "coverage", label: "Coverage / Litre", type: "number", unit: "m²/L", default: 10, min: 4, max: 20, step: 0.5 },
            { name: "absorption", label: "First Coat Absorption", type: "number", unit: "%", default: 30, min: 0, max: 80, step: 5, help: "Raw porous wood drinks the first coat" },
            { name: "tinSize", label: "Tin Size", type: "number", unit: "L", default: 1, min: 0.25, step: 0.25 },
            { name: "ratePerTin", label: "Rate per Tin", type: "number", unit: "/tin", default: 750, min: 0, step: 25 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const c = num(v.coats, 1);
            const cov = num(v.coverage, 10);
            const absorb = num(v.absorption, 30) / 100;
            const firstCoat = (A / cov) * (1 + absorb);
            const otherCoats = ((c - 1) * A) / cov;
            const totalL = firstCoat + otherCoats;
            const tins = Math.ceil(totalL / num(v.tinSize, 1));
            const cost = tins * num(v.ratePerTin);
            return {
                primary: { label: "Tins Required", value: tins, unit: "tins" },
                breakdown: [
                    { label: "Total Volume Needed", value: round(totalL, 2), unit: "L" },
                    { label: "First Coat", value: round(firstCoat, 2), unit: "L" },
                    { label: "Subsequent Coats", value: round(otherCoats, 2), unit: "L" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Coverage Achieved", value: round(A * c, 1), unit: "m² total" },
                ],
                notes: "Sand between coats with 320 grit. For exterior use, choose UV-resistant marine varnish.",
            };
        },
        formula: {
            equation: "First coat = (A/cov) × (1 + absorb);  Total = first + (n−1)·A/cov",
            explanation:
                "First coat on raw wood loses 20-40 % to absorption. Subsequent coats use the rated coverage. Multiply by tin size and round up.",
        },
        examples: [{ title: "15 m², 3 coats, 10 m²/L, 30 % absorb", inputs: {}, result: "≈ 4.95 L → 5 × 1 L tins" }],
        faqs: [
            { q: "Stain vs varnish vs polyurethane?", a: "Stain colours wood without sealing it. Varnish/PU adds a protective film. Always finish stained wood with a top coat." },
            { q: "How many coats?", a: "Stain: 1-2; sealer: 1; varnish: 2-3 for interiors, 3-4 for exteriors." },
        ],
        relatedIds: ["paint", "skirting-trim", "hardwood-flooring"],
        tags: ["stain", "varnish", "wood", "polish"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    /* ============================================================
       NEW PAINT-FOCUSED CALCULATORS (8) — added 2026-02
       ============================================================ */
    {
        id: "wall-paint",
        slug: "wall-paint-calculator",
        title: "Wall Paint Calculator",
        shortTitle: "Wall Paint",
        category: "material",
        icon: "PaintBrush",
        iconColor: "text-rose-700 dark:text-rose-300",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Litres of paint per wall — supports door & window deductions, multiple coats and ceiling option.",
        longDescription:
            "Plan paint quantity for any room or façade. Subtracts opening areas from the wall, multiplies by number of coats and divides by the chosen coverage rate.",
        inputs: [
            { name: "wallL", label: "Wall Length", type: "number", unit: "m", default: 12, min: 0, step: 0.1 },
            { name: "wallH", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
            { name: "doors", label: "Doors", type: "number", unit: "", default: 1, min: 0, step: 1 },
            { name: "doorA", label: "Each Door Area", type: "number", unit: "m²", default: 1.89, min: 0, step: 0.05 },
            { name: "windows", label: "Windows", type: "number", unit: "", default: 2, min: 0, step: 1 },
            { name: "windowA", label: "Each Window Area", type: "number", unit: "m²", default: 1.5, min: 0, step: 0.05 },
            { name: "coats", label: "Number of Coats", type: "number", unit: "", default: 2, min: 1, max: 5, step: 1 },
            { name: "coverage", label: "Coverage / Litre", type: "number", unit: "m²/L", default: 12, min: 4, max: 18, step: 0.5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const gross = num(v.wallL) * num(v.wallH);
            const openings = num(v.doors) * num(v.doorA) + num(v.windows) * num(v.windowA);
            const net = Math.max(gross - openings, 0);
            const coats = num(v.coats, 1);
            const cov = num(v.coverage, 12);
            const litres = (net * coats * (1 + num(v.wastage, 0) / 100)) / cov;
            return {
                primary: { label: "Paint Required", value: round(litres, 2), unit: "L" },
                breakdown: [
                    { label: "Gross Wall Area", value: round(gross, 2), unit: "m²" },
                    { label: "Openings Deducted", value: round(openings, 2), unit: "m²" },
                    { label: "Net Paintable Area", value: round(net, 2), unit: "m²" },
                    { label: "Total Coverage Needed", value: round(net * coats, 2), unit: "m²" },
                    { label: "1-Litre Tins (round-up)", value: Math.ceil(litres), unit: "tins" },
                    { label: "4-Litre Tins (round-up)", value: Math.ceil(litres / 4), unit: "tins" },
                ],
            };
        },
        formula: {
            equation: "L = (A_gross − A_openings) × coats × (1 + w) / coverage",
            explanation:
                "Subtract doors and windows from the wall area, multiply by the number of coats and divide by your paint's coverage rate (m²/L). Add a small wastage margin for spills.",
            steps: [
                "A_gross = length × height of the wall.",
                "Subtract sum of door and window areas.",
                "Multiply by number of coats.",
                "Add wastage allowance.",
                "Divide by coverage per litre.",
            ],
        },
        examples: [
            { title: "12×3 m wall, 1 door + 2 windows, 2 coats, 12 m²/L", inputs: {}, result: "≈ 5.7 L" },
        ],
        faqs: [
            { q: "Coverage rate per coat?", a: "Emulsion: 11–14 m²/L. Distemper: 8–10 m²/L. Enamel: 14–16 m²/L. First coat on raw wall consumes more." },
            { q: "How many coats?", a: "Always 2 coats minimum for opacity. 3 coats over dark or stained walls. Add a primer underneath." },
        ],
        relatedIds: ["paint", "interior-paint", "exterior-paint", "primer", "paint-cost"],
        tags: ["paint", "wall", "interior"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "paint-coverage",
        slug: "paint-coverage-calculator",
        title: "Paint Coverage Calculator",
        shortTitle: "Paint Coverage",
        category: "material",
        icon: "SprayBottle",
        iconColor: "text-fuchsia-700 dark:text-fuchsia-300",
        iconBg: "bg-fuchsia-100 dark:bg-fuchsia-950/40",
        description: "Convert between m²/L, sq ft/gal and theoretical vs practical coverage.",
        longDescription:
            "Compute the area one litre or one US gallon of paint covers, given dry-film thickness (DFT) and paint solids volume. Theoretical coverage uses solids%; practical coverage applies a transfer-loss factor.",
        inputs: [
            { name: "mode", label: "Compute From", type: "select", default: "rate", options: [
                { value: "rate", label: "Direct rate (m²/L)" },
                { value: "dft", label: "DFT + solids%" },
            ] },
            { name: "rate", label: "Coverage Rate", type: "number", unit: "m²/L", default: 12, min: 1, max: 25, step: 0.1 },
            { name: "dft", label: "Dry-Film Thickness", type: "number", unit: "µm", default: 35, min: 5, max: 200, step: 1 },
            { name: "solids", label: "Solids by Volume", type: "number", unit: "%", default: 40, min: 5, max: 100, step: 1 },
            { name: "transferLoss", label: "Transfer Loss", type: "number", unit: "%", default: 30, min: 0, max: 60, step: 1, help: "Brush 10 %, roller 20 %, airless spray 30-40 %" },
            { name: "totalArea", label: "Total Area to Paint", type: "number", unit: "m²", default: 100, min: 0, step: 1 },
            { name: "coats", label: "Number of Coats", type: "number", unit: "", default: 2, min: 1, max: 5, step: 1 },
        ],
        compute: (v) => {
            let theoretical;
            if (v.mode === "dft") {
                // theoretical m²/L = solids% × 10 / DFT_µm × 1000 ... derivation:
                // 1 L of paint = 1000 cm³, solids volume = solids% × 1000 cm³,
                // spread to thickness DFT (cm) gives area = solids_vol / DFT
                const solidsVol = (num(v.solids, 40) / 100) * 1000; // cm³ of solids per L
                const dftCm = num(v.dft, 35) / 10000; // µm to cm
                theoretical = (solidsVol / dftCm) / 10000; // cm² to m²
            } else {
                theoretical = num(v.rate);
            }
            const practical = theoretical * (1 - num(v.transferLoss, 0) / 100);
            const totalA = num(v.totalArea) * num(v.coats, 1);
            const litres = totalA / practical;
            return {
                primary: { label: "Practical Coverage", value: round(practical, 2), unit: "m²/L" },
                breakdown: [
                    { label: "Theoretical Coverage", value: round(theoretical, 2), unit: "m²/L" },
                    { label: "Transfer Loss", value: round(num(v.transferLoss, 0), 0), unit: "%" },
                    { label: "Coverage (sq ft/gal)", value: round(practical * 40.746, 1), unit: "sq ft/gal" },
                    { label: "Total Litres for Job", value: round(litres, 2), unit: "L" },
                    { label: "US Gallons for Job", value: round(litres / 3.7854, 2), unit: "gal" },
                    { label: "Total Coverage Needed", value: round(totalA, 2), unit: "m²" },
                ],
            };
        },
        formula: {
            equation: "m²/L_theoretical = (solids% × 10) / DFT_µm;  practical = theoretical × (1 − loss)",
            explanation:
                "Theoretical coverage assumes 100 % paint goes on the wall. In reality 10–40 % is lost to brush/roller/spray. Multiply by (1 − loss) for the realistic value.",
        },
        examples: [
            { title: "DFT 35 µm, solids 40 %, spray loss 30 %", inputs: { mode: "dft", dft: 35, solids: 40, transferLoss: 30 }, result: "≈ 8 m²/L practical" },
        ],
        faqs: [
            { q: "Why is DFT so important?", a: "DFT directly determines durability. Too thin → coating fails early. Too thick → wastes paint and may sag." },
            { q: "Loss factor for rollers?", a: "Brush 10 %, short-nap roller 15 %, long-nap 20 %, conventional spray 25-35 %, airless spray 25-40 %." },
        ],
        relatedIds: ["paint", "wall-paint", "exterior-paint", "interior-paint", "primer"],
        tags: ["coverage", "paint", "dft", "solids"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "primer",
        slug: "primer-calculator",
        title: "Primer Calculator",
        shortTitle: "Primer",
        category: "material",
        icon: "PenNib",
        iconColor: "text-purple-700 dark:text-purple-300",
        iconBg: "bg-purple-100 dark:bg-purple-950/40",
        description: "Litres of primer for new or repainted walls — accounts for surface absorbency.",
        longDescription:
            "Primer demand depends on substrate. Raw plaster drinks 2-3 × more than a previously-painted wall. This tool returns litres + tins for the chosen surface and number of coats.",
        inputs: [
            { name: "area", label: "Area to Prime", type: "number", unit: "m²", default: 100, min: 0, step: 1 },
            { name: "surface", label: "Surface Type", type: "select", default: "raw", options: [
                { value: "raw", label: "Raw Plaster (porous)" },
                { value: "drywall", label: "New Drywall / Gypsum" },
                { value: "wood", label: "Wood / MDF" },
                { value: "metal", label: "Metal" },
                { value: "repaint", label: "Previously Painted" },
            ] },
            { name: "coats", label: "Coats", type: "number", unit: "", default: 1, min: 1, max: 3, step: 1 },
            { name: "coverage", label: "Primer Coverage", type: "number", unit: "m²/L", default: 9, min: 4, max: 16, step: 0.5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 20, step: 1 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const baseCov = num(v.coverage, 9);
            const surfaceFactor = { raw: 0.6, drywall: 0.85, wood: 0.95, metal: 1.0, repaint: 1.05 }[v.surface] || 1;
            const effectiveCov = baseCov * surfaceFactor;
            const litres = (A * num(v.coats, 1) * (1 + num(v.wastage, 0) / 100)) / effectiveCov;
            return {
                primary: { label: "Primer Required", value: round(litres, 2), unit: "L" },
                breakdown: [
                    { label: "Effective Coverage", value: round(effectiveCov, 2), unit: "m²/L" },
                    { label: "Surface Factor", value: round(surfaceFactor, 2), unit: "×" },
                    { label: "1-Litre Tins (round-up)", value: Math.ceil(litres), unit: "tins" },
                    { label: "4-Litre Tins (round-up)", value: Math.ceil(litres / 4), unit: "tins" },
                    { label: "Total Coverage", value: round(A * num(v.coats, 1), 1), unit: "m²" },
                ],
                notes: "Pigmented primer shows next-coat patches better. For stains/water marks use a stain-blocking primer.",
            };
        },
        formula: {
            equation: "L = (A × coats × (1 + w)) / (cov × surface_factor)",
            explanation:
                "Coverage rate is reduced for porous substrates and increased for non-porous. Always use a primer compatible with the topcoat (alkyd / latex / shellac).",
        },
        examples: [
            { title: "100 m² raw plaster, 1 coat, 9 m²/L", inputs: {}, result: "≈ 20 L" },
        ],
        faqs: [
            { q: "Do I really need primer?", a: "Yes for raw walls and stained surfaces. Skipping it on new plaster can drastically increase topcoat consumption." },
            { q: "Tinted primer?", a: "Tint primer to a colour close to the topcoat — fewer top coats needed for full hide." },
        ],
        relatedIds: ["paint", "wall-paint", "interior-paint", "exterior-paint", "paint-coverage"],
        tags: ["primer", "undercoat", "sealer"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "ceiling-paint",
        slug: "ceiling-paint-calculator",
        title: "Ceiling Paint Calculator",
        shortTitle: "Ceiling Paint",
        category: "material",
        icon: "RainbowCloud",
        iconColor: "text-sky-700 dark:text-sky-300",
        iconBg: "bg-sky-100 dark:bg-sky-950/40",
        description: "Ceiling paint volume for any room — accounts for low-spatter formula coverage.",
        longDescription:
            "Estimate paint required to roll a ceiling. Ceiling paint is typically a flat-finish, low-spatter formula with 10-12 m²/L on smooth POP / drywall and 7-9 m²/L on textured surfaces.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "texture", label: "Ceiling Surface", type: "select", default: "smooth", options: [
                { value: "smooth", label: "Smooth POP / Drywall" },
                { value: "popcorn", label: "Popcorn / Stucco" },
                { value: "wood", label: "Wood Plank" },
            ] },
            { name: "coats", label: "Coats", type: "number", unit: "", default: 2, min: 1, max: 5, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const A = num(v.length) * num(v.width);
            const covMap = { smooth: 11, popcorn: 8, wood: 9 };
            const cov = covMap[v.texture] || 11;
            const litres = (A * num(v.coats, 1) * (1 + num(v.wastage, 0) / 100)) / cov;
            return {
                primary: { label: "Ceiling Paint", value: round(litres, 2), unit: "L" },
                breakdown: [
                    { label: "Ceiling Area", value: round(A, 2), unit: "m²" },
                    { label: "Surface Coverage", value: cov, unit: "m²/L" },
                    { label: "Total Coats Coverage", value: round(A * num(v.coats, 1), 2), unit: "m²" },
                    { label: "1-Litre Tins", value: Math.ceil(litres), unit: "tins" },
                    { label: "4-Litre Tins", value: Math.ceil(litres / 4), unit: "tins" },
                ],
                notes: "Use a 9 mm nap roller + extension pole for smooth ceilings. Cut in edges first.",
            };
        },
        formula: {
            equation: "L = (L × W × coats × (1 + w)) / coverage_for_surface",
            explanation:
                "Ceiling area = length × width. Pick coverage based on surface — popcorn ceilings absorb up to 30 % more paint due to surface area.",
        },
        examples: [
            { title: "5 × 4 m smooth ceiling, 2 coats", inputs: {}, result: "≈ 4 L" },
        ],
        faqs: [
            { q: "Ceiling vs wall paint?", a: "Ceiling paint is flatter, thicker and low-spatter; designed to drip less off rollers and hide trowel marks." },
            { q: "Sloped or vault ceilings?", a: "Use the slope area (plan / cos θ), not the floor area." },
        ],
        relatedIds: ["paint", "wall-paint", "interior-paint", "false-ceiling", "ceiling-tile"],
        tags: ["paint", "ceiling", "interior"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "exterior-paint",
        slug: "exterior-paint-calculator",
        title: "Exterior Paint Calculator",
        shortTitle: "Exterior Paint",
        category: "material",
        icon: "Umbrella",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Façade paint quantity with weather-coat factor and substrate adjustments.",
        longDescription:
            "Specify a weather-grade exterior paint for plastered, brick or textured façades. Outputs litres + tins, applies a higher consumption factor than interior emulsions.",
        inputs: [
            { name: "perimeter", label: "Building Perimeter", type: "number", unit: "m", default: 50, min: 0, step: 0.1 },
            { name: "height", label: "Wall Height", type: "number", unit: "m", default: 9, min: 0, step: 0.1 },
            { name: "openingsPct", label: "Door + Window %", type: "number", unit: "%", default: 18, min: 0, max: 50, step: 1 },
            { name: "substrate", label: "Substrate", type: "select", default: "plaster", options: [
                { value: "plaster", label: "Plaster (smooth)" },
                { value: "exposedBrick", label: "Exposed Brick" },
                { value: "textured", label: "Textured Render" },
                { value: "concrete", label: "Bare Concrete" },
            ] },
            { name: "coats", label: "Coats", type: "number", unit: "", default: 2, min: 1, max: 4, step: 1 },
            { name: "coverage", label: "Coverage / Litre", type: "number", unit: "m²/L", default: 9, min: 4, max: 14, step: 0.5 },
        ],
        compute: (v) => {
            const gross = num(v.perimeter) * num(v.height);
            const net = gross * (1 - num(v.openingsPct, 0) / 100);
            const adj = { plaster: 1.0, exposedBrick: 0.65, textured: 0.75, concrete: 0.85 }[v.substrate] || 1;
            const effCov = num(v.coverage, 9) * adj;
            const litres = (net * num(v.coats, 1)) / effCov;
            return {
                primary: { label: "Exterior Paint", value: round(litres, 2), unit: "L" },
                breakdown: [
                    { label: "Gross Façade", value: round(gross, 2), unit: "m²" },
                    { label: "After Opening Deduction", value: round(net, 2), unit: "m²" },
                    { label: "Effective Coverage", value: round(effCov, 2), unit: "m²/L" },
                    { label: "Substrate Factor", value: adj, unit: "×" },
                    { label: "20-Litre Pails", value: Math.ceil(litres / 20), unit: "pails" },
                    { label: "4-Litre Tins", value: Math.ceil(litres / 4), unit: "tins" },
                ],
                notes: "Use 100 % acrylic or silicone-modified emulsion for UV / mildew protection.",
            };
        },
        formula: {
            equation: "L = (perimeter × height × (1 − open%)) × coats / (cov × substrate_factor)",
            explanation:
                "Perimeter × height gives the gross façade. Deduct openings (typical 15-20 %), then divide by coverage adjusted for substrate texture.",
        },
        examples: [
            { title: "50 m perimeter × 9 m × 2 coats, plaster, 9 m²/L", inputs: {}, result: "≈ 82 L (5 × 20 L pails)" },
        ],
        faqs: [
            { q: "How long does exterior paint last?", a: "Premium acrylic: 8-10 yr. Standard emulsion: 4-5 yr. Repaint earlier in salt-spray coastal areas." },
            { q: "Damp wall?", a: "Don't paint over moist substrate — apply a damp-block primer + waterproofing first." },
        ],
        relatedIds: ["paint", "wall-paint", "interior-paint", "primer", "paint-cost"],
        tags: ["exterior", "paint", "weather", "facade"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "interior-paint",
        slug: "interior-paint-calculator",
        title: "Interior Paint Calculator",
        shortTitle: "Interior Paint",
        category: "material",
        icon: "HouseSimple",
        iconColor: "text-pink-700 dark:text-pink-300",
        iconBg: "bg-pink-100 dark:bg-pink-950/40",
        description: "Multi-room interior paint estimator — sum walls + ceilings across any number of rooms.",
        longDescription:
            "Add up to four rooms by L × W × H plus ceiling. Outputs litres of wall paint and ceiling paint separately, with door / window deduction at a global %.",
        inputs: [
            { name: "rooms", label: "Number of Rooms", type: "number", unit: "", default: 3, min: 1, max: 12, step: 1 },
            { name: "avgL", label: "Avg Room Length", type: "number", unit: "m", default: 4.5, min: 0, step: 0.1 },
            { name: "avgW", label: "Avg Room Width", type: "number", unit: "m", default: 3.5, min: 0, step: 0.1 },
            { name: "avgH", label: "Avg Ceiling Height", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
            { name: "openingsPct", label: "Door + Window %", type: "number", unit: "%", default: 12, min: 0, max: 40, step: 1 },
            { name: "coats", label: "Coats", type: "number", unit: "", default: 2, min: 1, max: 5, step: 1 },
            { name: "wallCov", label: "Wall Coverage", type: "number", unit: "m²/L", default: 12, min: 4, max: 18, step: 0.5 },
            { name: "ceilCov", label: "Ceiling Coverage", type: "number", unit: "m²/L", default: 11, min: 4, max: 18, step: 0.5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 10, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const n = num(v.rooms, 1);
            const wallA = n * (2 * (num(v.avgL) + num(v.avgW)) * num(v.avgH));
            const wallNet = wallA * (1 - num(v.openingsPct, 0) / 100);
            const ceilA = n * num(v.avgL) * num(v.avgW);
            const c = num(v.coats, 1);
            const w = 1 + num(v.wastage, 0) / 100;
            const wallL = (wallNet * c * w) / num(v.wallCov, 12);
            const ceilL = (ceilA * c * w) / num(v.ceilCov, 11);
            return {
                primary: { label: "Total Interior Paint", value: round(wallL + ceilL, 2), unit: "L" },
                breakdown: [
                    { label: "Wall Paint", value: round(wallL, 2), unit: "L" },
                    { label: "Ceiling Paint", value: round(ceilL, 2), unit: "L" },
                    { label: "Net Wall Area (all rooms)", value: round(wallNet, 1), unit: "m²" },
                    { label: "Ceiling Area (all rooms)", value: round(ceilA, 1), unit: "m²" },
                    { label: "20-L Pails Required", value: Math.ceil((wallL + ceilL) / 20), unit: "pails" },
                    { label: "4-L Tins Required", value: Math.ceil((wallL + ceilL) / 4), unit: "tins" },
                ],
            };
        },
        formula: {
            equation: "L_walls = (perimeter × H × n × (1 − open%) × coats × (1 + w)) / cov_wall;  add ceiling separately",
            explanation:
                "Treat walls and ceilings as two paint products with their own coverage. Multiply average room dimensions by the number of rooms for a quick whole-house estimate.",
        },
        examples: [
            { title: "3 rooms · 4.5 × 3.5 × 3 m · 2 coats", inputs: {}, result: "≈ 25 L wall + 9 L ceiling = 34 L" },
        ],
        faqs: [
            { q: "Why separate ceiling and wall paint?", a: "Ceilings get flat finish (hides imperfections). Walls usually go satin / eggshell. Each has different coverage." },
            { q: "Bedrooms vs bathrooms?", a: "Bathrooms need anti-mildew paint with 3 coats — bump 'coats' to 3 for bath rooms." },
        ],
        relatedIds: ["paint", "wall-paint", "ceiling-paint", "exterior-paint", "primer"],
        tags: ["interior", "paint", "multi-room"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "texture-paint",
        slug: "texture-paint-calculator",
        title: "Texture Paint Calculator",
        shortTitle: "Texture Paint",
        category: "material",
        icon: "Highlighter",
        iconColor: "text-orange-700 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Material kg / litres for trowel-applied or roller textures (sand, popcorn, knock-down).",
        longDescription:
            "Texture paints (trowel-on or rolled) are heavier than emulsion. Coverage is much lower (3-6 m²/kg). This calculator returns dry-mix kg / wet-mix L plus tins.",
        inputs: [
            { name: "area", label: "Area to Texture", type: "number", unit: "m²", default: 60, min: 0, step: 0.5 },
            { name: "type", label: "Texture Type", type: "select", default: "sand", options: [
                { value: "sand", label: "Sand / Stipple (rolled)" },
                { value: "knockdown", label: "Knock-down" },
                { value: "popcorn", label: "Popcorn / Spray" },
                { value: "trowel", label: "Trowel / Marble Texture" },
                { value: "stucco", label: "Stucco / Italian Plaster" },
            ] },
            { name: "coats", label: "Coats", type: "number", unit: "", default: 2, min: 1, max: 3, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 12, min: 0, max: 25, step: 1 },
            { name: "ratePerKg", label: "Rate per Kg", type: "number", unit: "/kg", default: 90, min: 0, step: 5 },
        ],
        compute: (v) => {
            const A = num(v.area);
            // Coverage in m²/kg per type
            const covMap = { sand: 6, knockdown: 5, popcorn: 4.5, trowel: 3.5, stucco: 3 };
            const cov = covMap[v.type] || 5;
            const c = num(v.coats, 1);
            const w = 1 + num(v.wastage, 0) / 100;
            const dryKg = (A * c * w) / cov;
            const wetL = dryKg * 0.9; // wet density ≈ 0.9 L/kg
            const cost = dryKg * num(v.ratePerKg);
            return {
                primary: { label: "Texture Material", value: round(dryKg, 2), unit: "kg" },
                breakdown: [
                    { label: "Wet Volume", value: round(wetL, 2), unit: "L" },
                    { label: "Coverage Used", value: cov, unit: "m²/kg" },
                    { label: "Total Coverage", value: round(A * c, 1), unit: "m²" },
                    { label: "20-Kg Pails", value: Math.ceil(dryKg / 20), unit: "pails" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                ],
                notes: "Practice the pattern on a 1 m² test panel before starting.",
            };
        },
        formula: {
            equation: "kg = (area × coats × (1 + w)) / coverage_for_pattern",
            explanation:
                "Coverage drops as texture profile gets deeper. A rolled sand texture spreads about 6 m²/kg; trowel marble is around 3 m²/kg.",
        },
        examples: [
            { title: "60 m² sand texture, 2 coats", inputs: {}, result: "≈ 22 kg / 25 L" },
        ],
        faqs: [
            { q: "Texture over old paint?", a: "Sand the surface and roll a bonding primer. Without it, texture peels." },
            { q: "Tools?", a: "Sand: hopper gun or stipple roller. Knock-down: trowel. Stucco: skim trowel + sponge float." },
        ],
        relatedIds: ["paint", "wall-paint", "exterior-paint", "primer", "paint-cost"],
        tags: ["texture", "paint", "stucco", "decorative"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "paint-cost",
        slug: "paint-cost-calculator",
        title: "Paint Cost Calculator",
        shortTitle: "Paint Cost",
        category: "material",
        icon: "Cardholder",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Total painting bill — material + primer + labour + sundries with overhead.",
        longDescription:
            "Build a complete painting estimate. Auto-derives litres from area, then prices paint, primer, labour and sundries. Adds overhead + profit at the end.",
        inputs: [
            { name: "area", label: "Paintable Area", type: "number", unit: "m²", default: 200, min: 0, step: 1 },
            { name: "coats", label: "Coats", type: "number", unit: "", default: 2, min: 1, max: 5, step: 1 },
            { name: "coverage", label: "Coverage / Litre", type: "number", unit: "m²/L", default: 12, min: 4, max: 18, step: 0.5 },
            { name: "paintRatePerL", label: "Paint Rate", type: "number", unit: "/L", default: 320, min: 0, step: 10 },
            { name: "primerArea", label: "Primer Area", type: "number", unit: "m²", default: 200, min: 0, step: 1 },
            { name: "primerCov", label: "Primer Coverage", type: "number", unit: "m²/L", default: 9, min: 4, max: 14, step: 0.5 },
            { name: "primerRate", label: "Primer Rate", type: "number", unit: "/L", default: 220, min: 0, step: 10 },
            { name: "labourPerSqm", label: "Labour Rate", type: "number", unit: "/m²", default: 35, min: 0, step: 1 },
            { name: "sundriesPct", label: "Sundries", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 1, help: "Tape, drop cloths, brushes, sandpaper" },
            { name: "overheadPct", label: "Overhead + Profit", type: "number", unit: "%", default: 18, min: 0, max: 35, step: 1 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const paintL = (A * num(v.coats, 1)) / num(v.coverage, 12);
            const paintCost = paintL * num(v.paintRatePerL);
            const primerL = num(v.primerArea) / num(v.primerCov, 9);
            const primerCost = primerL * num(v.primerRate);
            const labour = A * num(v.labourPerSqm);
            const sub = paintCost + primerCost + labour;
            const sundries = sub * (num(v.sundriesPct, 0) / 100);
            const subSundries = sub + sundries;
            const op = subSundries * (num(v.overheadPct, 0) / 100);
            const total = subSundries + op;
            return {
                primary: { label: "Total Paint Job Cost", value: round(total, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Paint Material", value: round(paintCost, 0), unit: "" , money: true },
                    { label: "Primer Material", value: round(primerCost, 0), unit: "" , money: true },
                    { label: "Labour", value: round(labour, 0), unit: "" , money: true },
                    { label: "Sundries", value: round(sundries, 0), unit: "" , money: true },
                    { label: "Overhead + Profit", value: round(op, 0), unit: "" , money: true },
                    { label: "Paint Volume", value: round(paintL, 2), unit: "L" },
                    { label: "Primer Volume", value: round(primerL, 2), unit: "L" },
                    { label: "Cost per m²", value: round(total / A, 1), unit: "/m²" , money: true },
                ],
            };
        },
        formula: {
            equation: "Total = (paint + primer + labour) × (1 + sundries%) × (1 + OH%)",
            explanation:
                "Sum each line item, then add sundries (consumables) and contractor overhead-profit. Per-m² rate at the end is great for quick benchmark comparison.",
            steps: [
                "Compute paint litres = area × coats / coverage.",
                "Compute primer litres = primer area / primer coverage.",
                "Multiply each by their per-litre rate.",
                "Add labour = area × labour per m².",
                "Add sundries % then overhead-profit %.",
            ],
        },
        examples: [
            { title: "200 m² · 2 coats · 320/L paint · 220/L primer · 35/m² labour", inputs: {}, result: "≈ 28 600 (≈ 143/m²)" },
        ],
        faqs: [
            { q: "What's a fair labour rate?", a: "₹25-50 per m² for emulsion in India, $0.50-1.50/sq ft in the US. Skilled spray work commands more." },
            { q: "Why include sundries?", a: "Drop cloths, painter's tape, sand paper, masking film — small items that add up to 3-7 % of the job." },
        ],
        relatedIds: ["paint", "wall-paint", "interior-paint", "exterior-paint", "primer"],
        tags: ["paint", "cost", "estimate", "quote"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "material-wastage",
        slug: "material-wastage-calculator",
        title: "Material Wastage Calculator",
        shortTitle: "Material Wastage",
        category: "material",
        icon: "Funnel",
        iconColor: "text-rose-600 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Compute total material to order accounting for cutting / handling / breakage wastage. 12 material presets.",
        longDescription:
            "Real-site wastage calculator — enter the net usable quantity needed and the wastage % for your material (cement 1-2 %, tiles 8-10 %, paint 5 %, bricks 5-8 %, steel 3 %, timber 8-12 %). Returns gross order quantity, the wastage portion in absolute units, plus a cost-impact breakdown so you can compare suppliers offering tighter wastage tolerances.",
        inputs: [
            { name: "material", label: "Material", type: "select", default: "tile", options: [
                { value: "cement", label: "Cement (1–2 %)" },
                { value: "sand", label: "Sand (5 %)" },
                { value: "aggregate", label: "Aggregate (5 %)" },
                { value: "brick", label: "Brick (5–8 %)" },
                { value: "block", label: "Concrete Block (3 %)" },
                { value: "tile", label: "Tile (8–10 %)" },
                { value: "marble", label: "Marble / Granite (12 %)" },
                { value: "paint", label: "Paint (5 %)" },
                { value: "steel", label: "Steel Rebar (3 %)" },
                { value: "timber", label: "Timber (8–12 %)" },
                { value: "drywall", label: "Drywall / Gypsum (10 %)" },
                { value: "custom", label: "Custom — enter %" },
            ] },
            { name: "netQty", label: "Net Usable Quantity", type: "number", unit: "units", default: 1000, min: 0, step: 1 },
            { name: "unitLabel", label: "Unit", type: "text", default: "sq ft", help: "e.g. sq ft, kg, bags, m³" },
            { name: "customPct", label: "Custom Wastage", type: "number", unit: "%", default: 8, min: 0, max: 50, step: 0.5 },
            { name: "rate", label: "Rate per Unit", type: "number", unit: "/unit", default: 80, min: 0, step: 1 },
        ],
        compute: (v) => {
            const presetMap = {
                cement: 1.5, sand: 5, aggregate: 5, brick: 7, block: 3, tile: 9,
                marble: 12, paint: 5, steel: 3, timber: 10, drywall: 10,
            };
            const wastagePct = v.material === "custom" ? num(v.customPct, 0) : (presetMap[v.material] || 5);
            const net = num(v.netQty, 0);
            const rate = num(v.rate, 0);
            const gross = net * (1 + wastagePct / 100);
            const wastedQty = gross - net;
            const netCost = net * rate;
            const grossCost = gross * rate;
            const wasteCost = wastedQty * rate;

            return {
                primary: { label: "Total Quantity to Order", value: round(gross, 2), unit: v.unitLabel || "units" },
                breakdown: [
                    { label: "Net Usable Quantity", value: round(net, 2), unit: v.unitLabel || "units" },
                    { label: "Wastage Quantity", value: round(wastedQty, 2), unit: v.unitLabel || "units" },
                    { label: "Wastage %", value: wastagePct, unit: "%" },
                    { label: "Net Cost (Useful)", value: round(netCost, 0), unit: "", money: true },
                    { label: "Wastage Cost", value: round(wasteCost, 0), unit: "", money: true },
                    { label: "Total Order Cost", value: round(grossCost, 0), unit: "", money: true },
                ],
                notes: "Always order the full gross quantity. Wastage is unavoidable from cutting, breakage, drying losses and handling. Lower wastage % = better contractor / supplier.",
            };
        },
        formula: {
            equation: "Order Qty = Net × (1 + Wastage% ÷ 100)",
            explanation:
                "Wastage % varies by material and trade discipline. Cutting waste on tiles is 8-10 %, mortar drop on brickwork is 5-8 %, primer absorption on rough plaster is 5 %. Use site-specific historical wastage data when available.",
            steps: [
                "Determine the net usable quantity from your area / volume calculation.",
                "Pick the wastage % preset (or enter a custom value from supplier datasheet).",
                "Order Qty = Net × (1 + Wastage / 100).",
                "Total Cost = Order Qty × Rate.",
            ],
        },
        examples: [
            { title: "1000 sq ft tiles @ 9 %", inputs: { material: "tile", netQty: 1000, unitLabel: "sq ft", rate: 80 }, result: "Order 1090 sq ft (90 sq ft waste = 7 200)" },
            { title: "200 bags cement @ 1.5 %", inputs: { material: "cement", netQty: 200, unitLabel: "bags", rate: 380 }, result: "Order 203 bags (3 bag wastage = 1 140)" },
        ],
        faqs: [
            { q: "Why is tile wastage so high?", a: "Cutting at edges, corners, around plumbing fixtures and breakage during transport. Diagonal-laid or large-format tiles can hit 12-15 %." },
            { q: "Can I claim wastage from supplier?", a: "Most suppliers don't accept returns of cut tiles. Negotiate buy-back of unopened boxes upfront, especially for big orders (>50 boxes)." },
            { q: "How to reduce wastage?", a: "Plan layout digitally, order full boxes in same dye-lot, pre-mark cuts on a drawing, train the contractor's team. Good contractors stay under 6 % on tiles." },
        ],
        relatedIds: ["material-quantity", "material-inventory", "tile", "paint", "construction-cost"],
        tags: ["wastage", "material", "estimation", "cost"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "material-inventory",
        slug: "daily-material-inventory",
        customPath: "/tool/material-inventory",
        title: "Daily Material Inventory",
        shortTitle: "Inventory",
        category: "material",
        icon: "Notebook",
        iconColor: "text-rose-600 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Site-level material register — add, edit, delete, search & export. Saved to browser, no signup.",
        longDescription:
            "On-site material inventory dashboard. Add line items with quantity, unit, rate and supplier; edit or delete; search and filter live. CSV/Excel export, total cost auto-summed, persisted to browser localStorage so the data survives page reloads. Ideal for site engineers tracking daily incoming and outgoing material.",
        inputs: [],
        compute: () => ({ primary: { label: "Items Tracked", value: 0, unit: "" } }),
        formula: { equation: "Total = Σ(qty × rate)", explanation: "Sum all line items." },
        examples: [],
        faqs: [
            { q: "Where is my data stored?", a: "Locally in your browser — never uploaded. Bookmark this page and revisit; your inventory will be exactly as you left it." },
            { q: "Can I share inventory with my team?", a: "Export to CSV/Excel and email it. We're working on optional cloud sync — coming soon." },
        ],
        relatedIds: ["material-wastage", "material-quantity", "material-reminders", "construction-cost"],
        tags: ["inventory", "stock", "register", "site management"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "material-reminders",
        slug: "material-recorder-reminder",
        customPath: "/tool/material-reminders",
        title: "Material Recorder Reminder",
        shortTitle: "Reorder Reminders",
        category: "material",
        icon: "Bell",
        iconColor: "text-rose-600 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Set reorder reminders with quantity-threshold alerts and due-date notifications.",
        longDescription:
            "Schedule reorder reminders for site materials. Pick a material, set the minimum-stock threshold and a due date — the app will alert you in-browser and via system notification when the reminder is due. Reminders are stored in your browser, work offline, and never sync to a server.",
        inputs: [],
        compute: () => ({ primary: { label: "Active Reminders", value: 0, unit: "" } }),
        formula: { equation: "Alert when stock ≤ threshold OR date ≥ due-date", explanation: "Local browser notifications." },
        examples: [],
        faqs: [
            { q: "Will I get push notifications?", a: "Yes — grant notification permission once and we'll show a system notification on the due date." },
            { q: "Does it work offline?", a: "Yes. All reminders are stored in localStorage; no internet required after first load." },
        ],
        relatedIds: ["material-inventory", "material-wastage", "material-quantity"],
        tags: ["reminder", "reorder", "notification", "stock alert"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
