/* eslint-disable no-unused-vars */
import { round, num, safeDiv, clamp } from "./_helpers";

export const brickBlockCalculators = [
    {
        id: "brick",
        slug: "brick-calculator",
        title: "Brick Calculator",
        shortTitle: "Bricks",
        category: "brick-block-work",
        icon: "Wall",
        iconColor: "text-red-700 dark:text-red-400",
        iconBg: "bg-red-100 dark:bg-red-950/40",
        description: "Number of bricks for a wall — accounts for mortar joints and wastage.",
        longDescription:
            "Calculate brick count, mortar volume and total wall mass. Standard brick = 230 × 110 × 76 mm (Indian) or 215 × 102.5 × 65 mm (UK) — both selectable.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 5, min: 0, step: 0.01 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.01 },
            { name: "wallThickness", label: "Wall Thickness", type: "number", unit: "m", default: 0.23, min: 0, step: 0.01 },
            {
                name: "brickType",
                label: "Brick Type",
                type: "select",
                default: "in",
                options: [
                    { value: "in", label: "Indian (230×110×76 mm)" },
                    { value: "uk", label: "UK (215×102.5×65 mm)" },
                    { value: "us", label: "US Modular (203×92×57 mm)" },
                ],
            },
            { name: "mortarThickness", label: "Mortar Joint", type: "number", unit: "mm", default: 10, min: 5, max: 25, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const sizes = {
                in: [0.23, 0.11, 0.076],
                uk: [0.215, 0.1025, 0.065],
                us: [0.203, 0.092, 0.057],
            };
            const [bL, bW, bH] = sizes[v.brickType] || sizes.in;
            const m = num(v.mortarThickness) / 1000;
            const wallVol = num(v.wallLength) * num(v.wallHeight) * num(v.wallThickness);
            const brickWithMortarVol = (bL + m) * (bW + m) * (bH + m);
            const bricks = wallVol / brickWithMortarVol;
            const totalBricks = Math.ceil(bricks * (1 + num(v.wastage) / 100));
            const brickOnlyVol = bricks * (bL * bW * bH);
            const mortarVol = wallVol - brickOnlyVol;
            return {
                primary: { label: "Total Bricks Needed", value: totalBricks, unit: "bricks" },
                breakdown: [
                    { label: "Wall Volume", value: round(wallVol, 3), unit: "m³" },
                    { label: "Mortar Volume", value: round(mortarVol, 3), unit: "m³" },
                    { label: "Bricks (no wastage)", value: Math.ceil(bricks), unit: "bricks" },
                ],
            };
        },
        formula: {
            equation: "N = V_wall / (L+m)(W+m)(H+m) × (1 + wastage)",
            explanation:
                "Each brick occupies its own volume plus a mortar joint on three sides. Total wall volume divided by this gives the brick count.",
        },
        examples: [{ title: "5 m × 3 m × 0.23 m wall (Indian brick)", inputs: {}, result: "≈ 740 bricks" }],
        faqs: [
            { q: "What if my bricks are a different size?", a: "Most calculators assume 230×110×76 mm. Check the actual brick dimensions used in your region and adjust thickness inputs accordingly." },
            { q: "How much mortar?", a: "Mortar consumption is typically 25–30% of wall volume for 230 mm walls and 15–20% for half-brick (110 mm) walls." },
        ],
        relatedIds: ["block", "mortar", "plaster"],
        tags: ["brick", "masonry", "wall"],
        flags: { trending: true, popular: true, featured: true, newAdded: false },
    },
    {
        id: "block",
        slug: "block-calculator",
        title: "Concrete Block Calculator",
        shortTitle: "Concrete Blocks",
        category: "brick-block-work",
        icon: "CubeFocus",
        iconColor: "text-zinc-700 dark:text-zinc-300",
        iconBg: "bg-zinc-100 dark:bg-zinc-800/60",
        description: "Number of CMU / AAC blocks for a wall area with mortar allowance.",
        longDescription:
            "Calculate concrete blocks (CMU) or AAC blocks for a given wall area. Returns block count, mortar volume and approximate weight.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 6, min: 0, step: 0.1 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
            { name: "blockL", label: "Block Length", type: "number", unit: "mm", default: 400, min: 0, step: 10 },
            { name: "blockH", label: "Block Height", type: "number", unit: "mm", default: 200, min: 0, step: 10 },
            { name: "mortar", label: "Mortar Joint", type: "number", unit: "mm", default: 10, min: 0, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, step: 0.5 },
        ],
        compute: (v) => {
            const wallA = num(v.wallLength) * num(v.wallHeight);
            const bL = (num(v.blockL) + num(v.mortar)) / 1000;
            const bH = (num(v.blockH) + num(v.mortar)) / 1000;
            const blockA = bL * bH;
            const blocks = wallA / blockA;
            const total = Math.ceil(blocks * (1 + num(v.wastage) / 100));
            return {
                primary: { label: "Blocks Required", value: total, unit: "blocks" },
                breakdown: [
                    { label: "Wall Area", value: round(wallA, 2), unit: "m²" },
                    { label: "Effective Block Area", value: round(blockA, 4), unit: "m²" },
                    { label: "Without Wastage", value: Math.ceil(blocks), unit: "blocks" },
                ],
            };
        },
        formula: {
            equation: "Blocks = (L × H) / ((blockL+m)(blockH+m)) × (1 + wastage)",
            explanation: "Wall area divided by the effective area of a block (block + mortar joint).",
        },
        examples: [{ title: "6 × 3 m wall, 400×200 mm blocks", inputs: {}, result: "236 blocks" }],
        faqs: [{ q: "AAC vs CMU?", a: "AAC blocks are lighter (550–650 kg/m³) and cheaper to handle but cost more per unit. CMU offers higher compressive strength." }],
        relatedIds: ["brick", "mortar", "plaster"],
        tags: ["block", "cmu", "aac"],
        flags: { trending: false, popular: false, featured: false, newAdded: true },
    },
    {
        id: "mortar",
        slug: "mortar-calculator",
        title: "Mortar Calculator",
        shortTitle: "Mortar",
        category: "brick-block-work",
        icon: "TrowelBrick",
        iconColor: "text-amber-800 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Cement & sand needed for mortar based on wet volume and ratio (1:3, 1:4, 1:6).",
        longDescription: "Calculate cement bags and sand for mortar used in brick laying, plastering and pointing.",
        inputs: [
            { name: "volume", label: "Wet Mortar Volume", type: "number", unit: "m³", default: 1, min: 0, step: 0.1 },
            {
                name: "ratio",
                label: "Mix Ratio (cement:sand)",
                type: "select",
                default: "1:6",
                options: [
                    { value: "1:3", label: "1:3 (rich – pointing)" },
                    { value: "1:4", label: "1:4 (plaster)" },
                    { value: "1:5", label: "1:5 (brickwork)" },
                    { value: "1:6", label: "1:6 (general)" },
                ],
            },
        ],
        compute: (v) => {
            const map = { "1:3": [1, 3], "1:4": [1, 4], "1:5": [1, 5], "1:6": [1, 6] };
            const [c, s] = map[v.ratio] || map["1:6"];
            const dry = num(v.volume) * 1.33;
            const cementVol = (c / (c + s)) * dry;
            const sandVol = (s / (c + s)) * dry;
            const cementKg = cementVol * 1440;
            return {
                primary: { label: "Cement Bags (50 kg)", value: round(cementKg / 50, 1), unit: "bags" },
                breakdown: [
                    { label: "Cement", value: round(cementKg, 0), unit: "kg" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Sand Mass", value: round(sandVol * 1600, 0), unit: "kg" },
                ],
            };
        },
        formula: { equation: "Dry vol = 1.33 × V_wet (mortar shrinkage factor)", explanation: "Mortar uses 1.33 instead of 1.54 because there is no aggregate." },
        examples: [{ title: "1 m³ of 1:6 mortar", inputs: {}, result: "≈ 5.5 bags + 1.14 m³ sand" }],
        faqs: [{ q: "Why 1.33?", a: "Without coarse aggregate, mortar needs less compensation than concrete for void-filling water." }],
        relatedIds: ["cement-bag", "sand", "plaster"],
        tags: ["mortar", "plaster"],
        flags: { trending: false, popular: false, featured: false, newAdded: false },
    },
    {
        id: "brick-wall",
        slug: "brick-wall-calculator",
        title: "Brick Wall Calculator",
        shortTitle: "Brick Wall",
        category: "brick-block-work",
        icon: "RowsPlusTop",
        iconColor: "text-amber-800 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Bricks + mortar for a wall with single (½-brick) or double (1-brick) thickness — area-based method.",
        longDescription:
            "Faster wall-area method: enter wall length × height, pick wall thickness (single 110 mm or double 230 mm) and brick type. Returns brick count from a per-m² lookup, mortar volume and wastage allowance.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 5, min: 0, step: 0.05 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.05 },
            {
                name: "wallType",
                label: "Wall Thickness",
                type: "select",
                default: "double",
                options: [
                    { value: "single", label: "½-brick wall (110 mm)" },
                    { value: "double", label: "1-brick wall (230 mm)" },
                    { value: "1.5", label: "1½-brick wall (340 mm)" },
                ],
            },
            {
                name: "brickType",
                label: "Brick Standard",
                type: "select",
                default: "in",
                options: [
                    { value: "in", label: "Indian (230×110×76 mm)" },
                    { value: "uk", label: "UK (215×102.5×65 mm)" },
                    { value: "us", label: "US Modular (203×92×57 mm)" },
                ],
            },
            { name: "mortar", label: "Mortar Joint", type: "number", unit: "mm", default: 10, min: 5, max: 25, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const sizes = {
                in: [0.23, 0.11, 0.076],
                uk: [0.215, 0.1025, 0.065],
                us: [0.203, 0.092, 0.057],
            };
            const [bL, bW, bH] = sizes[v.brickType] || sizes.in;
            const m = num(v.mortar) / 1000;
            const area = num(v.wallLength) * num(v.wallHeight);
            // Wall thickness in number of brick widths
            const tFactor = { single: 1, double: 2, "1.5": 3 }[v.wallType] || 2;
            const wallThickness = bW * tFactor + m * (tFactor - 1);
            const wallVol = area * wallThickness;
            const brickWithMortarVol = (bL + m) * (bW + m) * (bH + m);
            const bricks = wallVol / brickWithMortarVol;
            const total = Math.ceil(bricks * (1 + num(v.wastage) / 100));
            const brickOnlyVol = bricks * (bL * bW * bH);
            const mortarVol = wallVol - brickOnlyVol;
            return {
                primary: { label: "Total Bricks Needed", value: total, unit: "bricks" },
                breakdown: [
                    { label: "Wall Area", value: round(area, 2), unit: "m²" },
                    { label: "Wall Thickness", value: round(wallThickness * 1000, 0), unit: "mm" },
                    { label: "Wall Volume", value: round(wallVol, 3), unit: "m³" },
                    { label: "Mortar Volume", value: round(mortarVol, 3), unit: "m³" },
                    { label: "Without Wastage", value: Math.ceil(bricks), unit: "bricks" },
                    { label: "Bricks per m²", value: Math.round(bricks / area), unit: "/m²", money: false },
                ],
            };
        },
        formula: {
            equation: "N = (L × H × t_wall) ÷ (L_b+m)(W_b+m)(H_b+m) × (1 + wastage)",
            explanation:
                "Same volumetric method as the Brick Calculator but with wall thickness chosen from a dropdown. Useful when you know the wall is exactly half-brick or full-brick.",
            steps: [
                "Pick wall thickness type — single (110 mm), double (230 mm) or 1.5-brick (340 mm).",
                "Compute wall volume = area × thickness.",
                "Each brick occupies its own volume + mortar joints on three sides.",
                "Divide wall volume by effective brick volume; round up with wastage.",
            ],
        },
        examples: [
            { title: "5 × 3 m wall, double (230 mm), Indian brick", inputs: {}, result: "≈ 740 bricks" },
            { title: "5 × 3 m wall, single (110 mm), Indian brick", inputs: { wallType: "single" }, result: "≈ 380 bricks" },
        ],
        faqs: [
            { q: "When to use single vs double wall?", a: "Single (½-brick) for internal partitions and infill walls; double (1-brick) for external load-bearing walls; 1½-brick for compound walls and multi-storey load-bearing." },
            { q: "Bricks per m² rule of thumb?", a: "Indian standard brick: ~55 bricks/m² for ½-brick wall, ~110 for 1-brick wall, ~165 for 1½-brick wall." },
        ],
        relatedIds: ["brick", "brick-quantity", "wall-material", "block", "mortar"],
        tags: ["brick wall", "wall thickness", "masonry"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "brick-quantity",
        slug: "brick-quantity-calculator",
        title: "Brick Quantity Calculator",
        shortTitle: "Brick Quantity",
        category: "brick-block-work",
        icon: "ListNumbers",
        iconColor: "text-orange-700 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Brick count with door & window openings deducted from gross wall area.",
        longDescription:
            "Net-area brick count: subtracts doors and windows from the gross wall area before computing bricks, so you don't over-order. Includes per-opening size customisation.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 8, min: 0, step: 0.05 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.05 },
            { name: "wallThickness", label: "Wall Thickness", type: "number", unit: "m", default: 0.23, min: 0, step: 0.01 },
            { name: "doors", label: "Number of Doors", type: "number", default: 1, min: 0, step: 1 },
            { name: "doorArea", label: "Door Size (each)", type: "number", unit: "m²", default: 1.8, min: 0, step: 0.1 },
            { name: "windows", label: "Number of Windows", type: "number", default: 2, min: 0, step: 1 },
            { name: "windowArea", label: "Window Size (each)", type: "number", unit: "m²", default: 1.5, min: 0, step: 0.1 },
            {
                name: "brickType",
                label: "Brick Standard",
                type: "select",
                default: "in",
                options: [
                    { value: "in", label: "Indian (230×110×76 mm)" },
                    { value: "uk", label: "UK (215×102.5×65 mm)" },
                    { value: "us", label: "US Modular (203×92×57 mm)" },
                ],
            },
            { name: "mortar", label: "Mortar Joint", type: "number", unit: "mm", default: 10, min: 5, max: 25, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const sizes = {
                in: [0.23, 0.11, 0.076],
                uk: [0.215, 0.1025, 0.065],
                us: [0.203, 0.092, 0.057],
            };
            const [bL, bW, bH] = sizes[v.brickType] || sizes.in;
            const m = num(v.mortar) / 1000;
            const grossArea = num(v.wallLength) * num(v.wallHeight);
            const openingsArea =
                num(v.doors) * num(v.doorArea) + num(v.windows) * num(v.windowArea);
            const netArea = Math.max(0, grossArea - openingsArea);
            const wallVol = netArea * num(v.wallThickness);
            const brickWithMortarVol = (bL + m) * (bW + m) * (bH + m);
            const bricks = wallVol / brickWithMortarVol;
            const total = Math.ceil(bricks * (1 + num(v.wastage) / 100));
            return {
                primary: { label: "Total Bricks Needed", value: total, unit: "bricks" },
                breakdown: [
                    { label: "Gross Wall Area", value: round(grossArea, 2), unit: "m²" },
                    { label: "Openings Area", value: round(openingsArea, 2), unit: "m²" },
                    { label: "Net Wall Area", value: round(netArea, 2), unit: "m²" },
                    { label: "Net Wall Volume", value: round(wallVol, 3), unit: "m³" },
                    { label: "Without Wastage", value: Math.ceil(bricks), unit: "bricks" },
                    { label: "Savings vs Gross", value: Math.ceil((grossArea - netArea) * num(v.wallThickness) / brickWithMortarVol), unit: "bricks" },
                ],
            };
        },
        formula: {
            equation: "Net Area = (L × H) − (n_door × A_door + n_win × A_win)",
            explanation:
                "Subtract door and window areas before multiplying by wall thickness. Each unit of opening typically saves ~20 bricks on a 230 mm wall.",
            steps: [
                "Compute gross wall area = length × height.",
                "Sum openings area = doors × door size + windows × window size.",
                "Net area = gross − openings.",
                "Apply standard brick formula on net wall volume.",
            ],
        },
        examples: [
            { title: "8 × 3 m wall, 1 door + 2 windows, Indian brick", inputs: {}, result: "≈ 1,873 bricks (saves ~470 vs gross-area count)" },
            { title: "Same wall with no openings", inputs: { doors: 0, windows: 0 }, result: "≈ 2,340 bricks" },
        ],
        faqs: [
            { q: "Typical door/window sizes?", a: "Door: 0.9 × 2.0 m = 1.8 m². Window: 1.2 × 1.25 m = 1.5 m². French window or shopfront: 2.0 × 2.4 m = 4.8 m² — set this manually." },
            { q: "Should I deduct doors/windows for paint and plaster too?", a: "Yes — the same rule applies to plaster, paint and tiles. Use our Plaster and Paint calculators with deductions for accurate totals." },
        ],
        relatedIds: ["brick", "brick-wall", "wall-material", "plaster", "paint"],
        tags: ["brick", "openings", "doors", "windows"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "wall-material",
        slug: "wall-material-calculator",
        title: "Wall Material Calculator",
        shortTitle: "Wall Material",
        category: "brick-block-work",
        icon: "MathOperations",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Full BOQ for a wall — bricks, mortar, cement and sand in one place.",
        longDescription:
            "End-to-end BOQ generator for any masonry wall. Combines the brick count, mortar volume and the cement+sand required for that mortar — saving the brick → mortar → cement chain of calculators.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 5, min: 0, step: 0.05 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.05 },
            { name: "wallThickness", label: "Wall Thickness", type: "number", unit: "m", default: 0.23, min: 0, step: 0.01 },
            {
                name: "brickType",
                label: "Brick Standard",
                type: "select",
                default: "in",
                options: [
                    { value: "in", label: "Indian (230×110×76 mm)" },
                    { value: "uk", label: "UK (215×102.5×65 mm)" },
                    { value: "us", label: "US Modular (203×92×57 mm)" },
                ],
            },
            {
                name: "mortarRatio",
                label: "Mortar Mix Ratio",
                type: "select",
                default: "1:6",
                options: [
                    { value: "1:3", label: "1:3 (rich)" },
                    { value: "1:4", label: "1:4" },
                    { value: "1:5", label: "1:5" },
                    { value: "1:6", label: "1:6 (general)" },
                ],
            },
            { name: "mortar", label: "Mortar Joint", type: "number", unit: "mm", default: 10, min: 5, max: 25, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const sizes = { in: [0.23, 0.11, 0.076], uk: [0.215, 0.1025, 0.065], us: [0.203, 0.092, 0.057] };
            const [bL, bW, bH] = sizes[v.brickType] || sizes.in;
            const m = num(v.mortar) / 1000;
            const ratios = { "1:3": [1, 3], "1:4": [1, 4], "1:5": [1, 5], "1:6": [1, 6] };
            const [c, s] = ratios[v.mortarRatio] || ratios["1:6"];
            const wallVol = num(v.wallLength) * num(v.wallHeight) * num(v.wallThickness);
            const brickWithMortarVol = (bL + m) * (bW + m) * (bH + m);
            const bricks = wallVol / brickWithMortarVol;
            const totalBricks = Math.ceil(bricks * (1 + num(v.wastage) / 100));
            const brickOnlyVol = bricks * (bL * bW * bH);
            const mortarVol = wallVol - brickOnlyVol;
            const dryMortar = mortarVol * 1.33;
            const cementVol = (c / (c + s)) * dryMortar;
            const sandVol = (s / (c + s)) * dryMortar;
            const cementKg = cementVol * 1440;
            return {
                primary: { label: "Bricks Required", value: totalBricks, unit: "bricks" },
                breakdown: [
                    { label: "Wall Volume", value: round(wallVol, 3), unit: "m³" },
                    { label: "Mortar Volume", value: round(mortarVol, 3), unit: "m³" },
                    { label: "Cement (kg)", value: round(cementKg, 0), unit: "kg" },
                    { label: "Cement Bags (50 kg)", value: round(cementKg / 50, 1), unit: "bags" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Sand (kg)", value: round(sandVol * 1600, 0), unit: "kg" },
                    { label: "Mortar / Wall %", value: round((mortarVol / wallVol) * 100, 1), unit: "%" },
                ],
            };
        },
        formula: {
            equation: "Mortar = V_wall − N × V_brick;  Cement = (1.33 × Mortar) × c/(c+s) × 1440 kg/m³",
            explanation:
                "Wall volume minus the volume of all bricks gives mortar volume. Apply the 1.33 dry factor (no aggregate) and split by mortar ratio.",
            steps: [
                "Compute total brick count using brick + mortar joint method.",
                "Subtract brick-only volume from wall volume → mortar volume.",
                "Dry-volume factor 1.33 → split into cement and sand.",
                "Cement mass = volume × 1440 kg/m³ → 50-kg bags.",
            ],
        },
        examples: [
            { title: "5 × 3 × 0.23 m wall, Indian, 1:6 mortar", inputs: {}, result: "≈ 1,463 bricks · ~4.2 cement bags · 0.88 m³ sand" },
            { title: "Same wall with 1:4 (richer) mortar", inputs: { mortarRatio: "1:4" }, result: "≈ 1,463 bricks · ~5.9 cement bags · 0.77 m³ sand" },
        ],
        faqs: [
            { q: "Can I plug this into a BOQ?", a: "Yes — the breakdown rows are line-item ready. Use the .csv download to drop straight into Excel." },
            { q: "How does this differ from Brick Calculator?", a: "Brick Calculator gives bricks only. Wall Material Calculator adds the cement and sand needed for the mortar — a complete wall BOQ in one screen." },
        ],
        relatedIds: ["brick", "brick-wall", "brick-quantity", "mortar", "cement-bag"],
        tags: ["wall", "boq", "brick", "mortar"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "aac-block",
        slug: "aac-block-calculator",
        title: "AAC Block Calculator",
        shortTitle: "AAC Blocks",
        category: "brick-block-work",
        icon: "Diamond",
        iconColor: "text-cyan-700 dark:text-cyan-300",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Lightweight AAC block count + thin-bed adhesive with 3 mm joints.",
        longDescription:
            "Autoclaved Aerated Concrete (AAC) blocks are 3–4× lighter than burnt clay bricks. They use a thin-bed adhesive (≈3 mm joint) instead of cement-sand mortar. This calculator handles both, plus the lightweight wall mass benefit.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 5, min: 0, step: 0.05 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.05 },
            {
                name: "blockSize",
                label: "AAC Block Size",
                type: "select",
                default: "600x200x150",
                options: [
                    { value: "600x200x100", label: "600 × 200 × 100 mm (partition)" },
                    { value: "600x200x150", label: "600 × 200 × 150 mm (internal)" },
                    { value: "600x200x200", label: "600 × 200 × 200 mm (external)" },
                    { value: "600x200x230", label: "600 × 200 × 230 mm (load-bearing)" },
                ],
            },
            { name: "jointThickness", label: "Adhesive Joint", type: "number", unit: "mm", default: 3, min: 1, max: 10, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 3, min: 0, max: 10, step: 0.5 },
            { name: "density", label: "AAC Density", type: "number", unit: "kg/m³", default: 600, min: 400, max: 800, step: 25 },
        ],
        compute: (v) => {
            const dims = v.blockSize.split("x").map(Number);
            const [bL_mm, bH_mm, bW_mm] = dims;
            const j = num(v.jointThickness) / 1000;
            const bL = (bL_mm / 1000) + j;
            const bH = (bH_mm / 1000) + j;
            const bW = bW_mm / 1000;
            const wallArea = num(v.wallLength) * num(v.wallHeight);
            const blockFaceArea = bL * bH;
            const blocks = wallArea / blockFaceArea;
            const total = Math.ceil(blocks * (1 + num(v.wastage) / 100));
            const wallVol = wallArea * bW;
            // Adhesive consumption: typical 3 kg per m² of wall for 3 mm joint
            const adhesiveKg = wallArea * (num(v.jointThickness) / 3) * 3;
            const blockMass = wallVol * num(v.density);
            const equivalentBrickMass = wallVol * 1900; // burnt clay brick wall density
            return {
                primary: { label: "AAC Blocks Required", value: total, unit: "blocks" },
                breakdown: [
                    { label: "Wall Area", value: round(wallArea, 2), unit: "m²" },
                    { label: "Wall Volume", value: round(wallVol, 3), unit: "m³" },
                    { label: "Block Mass (Total)", value: round(blockMass, 0), unit: "kg" },
                    { label: "Adhesive (≈3 kg/m²)", value: round(adhesiveKg, 1), unit: "kg" },
                    { label: "Adhesive Bags (40 kg)", value: round(adhesiveKg / 40, 2), unit: "bags" },
                    { label: "Mass vs Burnt Clay", value: round((blockMass / equivalentBrickMass) * 100, 0), unit: "%" },
                    { label: "Without Wastage", value: Math.ceil(blocks), unit: "blocks" },
                ],
            };
        },
        formula: {
            equation: "Blocks = (L × H) ÷ ((L_b+j) × (H_b+j));  Adhesive ≈ 3 kg/m²/3 mm joint",
            explanation:
                "AAC blocks are placed in courses with a thin-bed adhesive instead of cement-sand mortar. Adhesive consumption is roughly 3 kg per m² of wall for a 3 mm joint.",
            steps: [
                "Compute wall area = length × height.",
                "Effective block face = (L_block + joint) × (H_block + joint).",
                "Blocks = wall area ÷ effective face area, with wastage.",
                "Adhesive ≈ 3 kg/m² wall (scales linearly with joint thickness).",
            ],
        },
        examples: [
            { title: "5 × 3 m wall, 600×200×150 AAC, 3 mm joint", inputs: {}, result: "≈ 130 blocks · 45 kg adhesive (1.1 bags)" },
        ],
        faqs: [
            { q: "AAC vs burnt clay brick?", a: "AAC blocks are 3–4× lighter (550–650 kg/m³ vs 1900 kg/m³), reduce dead load and improve thermal insulation. Slightly more expensive per piece but offset by labour savings (fewer pieces) and concrete savings (lighter structure)." },
            { q: "Why use thin-bed adhesive?", a: "AAC blocks have very precise dimensions, so a 2–3 mm polymer-modified adhesive joint is sufficient. It also avoids the thermal-bridge effect of thick mortar joints." },
            { q: "Can I use cement-sand mortar with AAC?", a: "Yes, but it negates the precision/insulation benefit. Most AAC suppliers strongly recommend their thin-bed adhesive." },
        ],
        relatedIds: ["block", "brick", "partition-wall", "wall-material"],
        tags: ["aac", "block", "lightweight", "adhesive"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "retaining-wall",
        slug: "retaining-wall-calculator",
        title: "Retaining Wall Calculator",
        shortTitle: "Retaining Wall",
        category: "civil",
        icon: "ShieldCheck",
        iconColor: "text-slate-700 dark:text-slate-300",
        iconBg: "bg-slate-100 dark:bg-slate-800/60",
        description: "Concrete + steel for a tapered RCC retaining wall with footing.",
        longDescription:
            "Sizes a typical tapered cantilever retaining wall — trapezoidal stem (thinner at top, thicker at base) plus footing slab. Returns concrete volume, materials and a 0.5–1% steel estimate.",
        inputs: [
            { name: "length", label: "Wall Length (run)", type: "number", unit: "m", default: 10, min: 0, step: 0.5 },
            { name: "height", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
            { name: "topT", label: "Stem Top Thickness", type: "number", unit: "mm", default: 200, min: 0, step: 10 },
            { name: "bottomT", label: "Stem Bottom Thickness", type: "number", unit: "mm", default: 400, min: 0, step: 10 },
            { name: "footW", label: "Footing Width", type: "number", unit: "m", default: 2.0, min: 0, step: 0.1 },
            { name: "footT", label: "Footing Thickness", type: "number", unit: "mm", default: 400, min: 0, step: 10 },
            {
                name: "mix",
                label: "Mix Grade",
                type: "select",
                default: "M25",
                options: [
                    { value: "M20", label: "M20" },
                    { value: "M25", label: "M25 (standard)" },
                    { value: "M30", label: "M30 (saturated soil)" },
                ],
            },
            { name: "steelPct", label: "Steel %", type: "number", unit: "%", default: 0.7, min: 0.3, max: 3, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 0.5 },
        ],
        compute: (v) => {
            const ratios = { M20: [1, 1.5, 3], M25: [1, 1, 2], M30: [1, 0.75, 1.5] };
            const parts = ratios[v.mix] || ratios.M25;
            const sum = parts[0] + parts[1] + parts[2];
            const stemAvgT = (num(v.topT) + num(v.bottomT)) / 2 / 1000;
            const stemVol = stemAvgT * num(v.height) * num(v.length);
            const footVol = num(v.footW) * (num(v.footT) / 1000) * num(v.length);
            const totalVol = (stemVol + footVol) * (1 + num(v.wastage) / 100);
            const dry = totalVol * 1.54;
            const cementKg = (parts[0] / sum) * dry * 1440;
            const bags = cementKg / 50;
            const steelKg = totalVol * (num(v.steelPct) / 100) * 7850;
            return {
                primary: { label: "Total RCC Volume", value: round(totalVol, 2), unit: "m³" },
                breakdown: [
                    { label: "Stem Volume", value: round(stemVol, 2), unit: "m³" },
                    { label: "Footing Volume", value: round(footVol, 2), unit: "m³" },
                    { label: "Cement Bags", value: round(bags, 1), unit: "bags" },
                    { label: "Sand", value: round((parts[1] / sum) * dry, 2), unit: "m³" },
                    { label: "Aggregate", value: round((parts[2] / sum) * dry, 2), unit: "m³" },
                    { label: "Steel (" + v.steelPct + "%)", value: round(steelKg, 0), unit: "kg" },
                    { label: "Steel per Metre", value: round(safeDiv(steelKg, Math.max(num(v.length), 0.01)), 1), unit: "kg/m" },
                ],
            };
        },
        formula: {
            equation: "V_stem = (t_top+t_bot)/2 × H × L;  V_foot = W × t_foot × L",
            explanation:
                "Stem is a trapezoid (thicker at base for moment resistance). Footing width is typically 60–70 % of wall height to resist overturning. Steel ≈ 0.5–1 % for cantilever walls.",
            steps: [
                "Average stem thickness = (top + bottom) / 2.",
                "Stem volume = average thickness × height × length.",
                "Footing volume = width × thickness × length.",
                "Total = (stem + footing) × wastage factor.",
                "Steel = total volume × steel % × 7850 kg/m³.",
            ],
        },
        examples: [
            { title: "10 m × 3 m wall, 200/400 mm stem, 2 m × 400 mm footing, M25, 0.7%", inputs: {}, result: "17.85 m³ · ~143 bags · ~981 kg steel" },
        ],
        faqs: [
            { q: "Footing width rule of thumb?", a: "60–70 % of wall height for cantilever walls — 1.8–2.1 m wide for a 3 m wall. Saturated cohesive soils may need wider." },
            { q: "Why taper the stem?", a: "Bending moment is highest at the base. Tapering puts more concrete where it's needed and saves volume up top." },
            { q: "Drainage?", a: "Always provide weep holes (50 mm PVC) at 1.5 m spacing and a 200 mm drain trench filled with gravel behind the wall to prevent hydrostatic pressure build-up." },
        ],
        relatedIds: ["concrete-slab", "footing-concrete", "column-concrete", "concrete-calculator"],
        tags: ["retaining wall", "rcc", "earth", "cantilever"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "partition-wall",
        slug: "partition-wall-calculator",
        title: "Partition Wall Calculator",
        shortTitle: "Partition Wall",
        category: "brick-block-work",
        icon: "ColumnsPlusLeft",
        iconColor: "text-violet-700 dark:text-violet-300",
        iconBg: "bg-violet-100 dark:bg-violet-950/40",
        description: "Internal partition wall — bricks/blocks/AAC + adhesive or mortar with door deductions.",
        longDescription:
            "Estimates an internal non-load-bearing partition. Choose between burnt clay (½-brick), 100/150 mm AAC blocks, with or without door openings.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 4, min: 0, step: 0.05 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 2.7, min: 0, step: 0.05 },
            {
                name: "wallType",
                label: "Wall Type",
                type: "select",
                default: "aac100",
                options: [
                    { value: "brick110", label: "½-brick wall (110 mm)" },
                    { value: "aac75", label: "AAC 75 mm partition" },
                    { value: "aac100", label: "AAC 100 mm partition" },
                    { value: "aac150", label: "AAC 150 mm internal" },
                ],
            },
            { name: "doors", label: "Doors", type: "number", default: 1, min: 0, step: 1 },
            { name: "doorArea", label: "Door Size", type: "number", unit: "m²", default: 1.8, min: 0, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const grossArea = num(v.wallLength) * num(v.wallHeight);
            const netArea = Math.max(0, grossArea - num(v.doors) * num(v.doorArea));
            const w = (1 + num(v.wastage) / 100);
            const t = v.wallType;
            let primary, breakdown;
            if (t === "brick110") {
                // Indian brick ½-brick wall: ~55 bricks/m² gross
                const bricks = Math.ceil(netArea * 55 * w);
                // Mortar volume ≈ 18% of wall volume for ½-brick wall
                const wallVol = netArea * 0.11;
                const mortarVol = wallVol * 0.18;
                const dry = mortarVol * 1.33;
                const cementKg = (1 / 7) * dry * 1440;
                breakdown = [
                    { label: "Net Wall Area", value: round(netArea, 2), unit: "m²" },
                    { label: "Wall Thickness", value: 110, unit: "mm" },
                    { label: "Mortar Volume", value: round(mortarVol, 3), unit: "m³" },
                    { label: "Cement Bags", value: round(cementKg / 50, 1), unit: "bags" },
                ];
                primary = { label: "Bricks Required", value: bricks, unit: "bricks" };
            } else {
                // AAC partition wall
                const sizes = { aac75: 0.075, aac100: 0.1, aac150: 0.15 };
                const thick = sizes[t];
                // Effective block face = (0.6+0.003)×(0.2+0.003) ≈ 0.1224 m²
                const blockFace = 0.603 * 0.203;
                const blocks = Math.ceil((netArea / blockFace) * w);
                const adhesiveKg = netArea * 3;
                breakdown = [
                    { label: "Net Wall Area", value: round(netArea, 2), unit: "m²" },
                    { label: "Wall Thickness", value: thick * 1000, unit: "mm" },
                    { label: "Adhesive (≈3 kg/m²)", value: round(adhesiveKg, 1), unit: "kg" },
                    { label: "Adhesive Bags (40 kg)", value: round(adhesiveKg / 40, 2), unit: "bags" },
                ];
                primary = { label: "AAC Blocks Required", value: blocks, unit: "blocks" };
            }
            return {
                primary,
                breakdown: [
                    { label: "Gross Wall Area", value: round(grossArea, 2), unit: "m²" },
                    { label: "Openings Deducted", value: round(grossArea - netArea, 2), unit: "m²" },
                    ...breakdown,
                ],
                notes: t === "brick110" ? "Half-brick walls suit short partitions ≤ 4 m. For longer runs, add piers or use AAC 100 mm." : null,
            };
        },
        formula: {
            equation: "Net Area = (L × H) − doors × door size;  Material from per-m² lookup",
            explanation:
                "Partition walls don't carry load, so bricks are usually placed on edge in a half-brick wall (110 mm), or AAC 75–100 mm blocks are used for speed and lightness.",
            steps: [
                "Compute gross wall area.",
                "Subtract door openings.",
                "Apply per-m² brick or block count + wastage.",
                "Estimate mortar (brick) or adhesive (AAC).",
            ],
        },
        examples: [
            { title: "4 × 2.7 m, AAC 100 mm, 1 door", inputs: {}, result: "≈ 78 AAC blocks · ~26 kg adhesive" },
            { title: "4 × 2.7 m, ½-brick (110 mm), 1 door", inputs: { wallType: "brick110" }, result: "≈ 521 bricks" },
        ],
        faqs: [
            { q: "Can a partition wall carry any load?", a: "No — partitions only support their own weight plus minor lateral loads. Don't run beams onto them; build a column or beam instead." },
            { q: "Why is AAC popular for partitions?", a: "AAC partitions are 3–4× faster to lay (large blocks, thin adhesive), 60 % lighter and offer better acoustic + thermal insulation than half-brick walls." },
        ],
        relatedIds: ["aac-block", "brick-wall", "wall-material", "brick"],
        tags: ["partition", "internal wall", "aac"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "masonry",
        slug: "masonry-calculator",
        title: "Masonry Calculator",
        shortTitle: "Masonry",
        category: "brick-block-work",
        icon: "PencilRuler",
        iconColor: "text-stone-700 dark:text-stone-300",
        iconBg: "bg-stone-100 dark:bg-stone-800/60",
        description: "Generic masonry estimator — brick, stone or concrete block + mortar.",
        longDescription:
            "Single tool for any masonry wall — burnt-clay brick, random rubble stone or concrete block. Outputs masonry units, mortar volume and cement+sand for that mortar based on the typical mortar-to-wall percentage of each masonry type.",
        inputs: [
            { name: "wallLength", label: "Wall Length", type: "number", unit: "m", default: 5, min: 0, step: 0.05 },
            { name: "wallHeight", label: "Wall Height", type: "number", unit: "m", default: 3, min: 0, step: 0.05 },
            { name: "wallThickness", label: "Wall Thickness", type: "number", unit: "m", default: 0.3, min: 0, step: 0.01 },
            {
                name: "type",
                label: "Masonry Type",
                type: "select",
                default: "brick",
                options: [
                    { value: "brick", label: "Brick (≈25 % mortar)" },
                    { value: "stone", label: "Stone — random rubble (≈30 % mortar)" },
                    { value: "block", label: "Concrete Block (≈18 % mortar)" },
                ],
            },
            {
                name: "mortarRatio",
                label: "Mortar Mix",
                type: "select",
                default: "1:6",
                options: [
                    { value: "1:3", label: "1:3 (rich)" },
                    { value: "1:4", label: "1:4" },
                    { value: "1:5", label: "1:5" },
                    { value: "1:6", label: "1:6 (general)" },
                ],
            },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const mortarPct = { brick: 0.25, stone: 0.30, block: 0.18 }[v.type] || 0.25;
            const ratios = { "1:3": [1, 3], "1:4": [1, 4], "1:5": [1, 5], "1:6": [1, 6] };
            const [c, s] = ratios[v.mortarRatio] || ratios["1:6"];
            const wallVol = num(v.wallLength) * num(v.wallHeight) * num(v.wallThickness);
            const wasteFactor = 1 + num(v.wastage) / 100;
            const mortarVol = wallVol * mortarPct;
            const masonryUnitVol = wallVol - mortarVol;
            const dryMortar = mortarVol * 1.33;
            const cementVol = (c / (c + s)) * dryMortar;
            const sandVol = (s / (c + s)) * dryMortar;
            const cementKg = cementVol * 1440;
            // Per-m³ unit counts (rough): bricks ~500/m³, blocks ~62/m³, stone ~8 stones/m³ random rubble
            const unitsPerM3 = { brick: 500, stone: 8, block: 62 }[v.type] || 500;
            const units = Math.ceil(masonryUnitVol * unitsPerM3 * wasteFactor);
            return {
                primary: {
                    label: "Masonry Units Required (" + v.type + ")",
                    value: units,
                    unit: v.type === "brick" ? "bricks" : v.type === "block" ? "blocks" : "stones",
                },
                breakdown: [
                    { label: "Wall Volume", value: round(wallVol, 3), unit: "m³" },
                    { label: "Masonry Volume", value: round(masonryUnitVol, 3), unit: "m³" },
                    { label: "Mortar Volume", value: round(mortarVol, 3), unit: "m³" },
                    { label: "Cement Bags (50 kg)", value: round(cementKg / 50, 1), unit: "bags" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Mortar / Wall %", value: round(mortarPct * 100, 1), unit: "%" },
                ],
            };
        },
        formula: {
            equation: "Mortar = V_wall × mortar%;  Units = (V_wall − Mortar) × units/m³ × wastage",
            explanation:
                "Mortar fraction depends on masonry type: ~25 % for burnt-clay brick, ~30 % for random-rubble stone, ~18 % for concrete block. The remaining wall volume is solid masonry units.",
            steps: [
                "Pick masonry type → look up mortar fraction.",
                "Wall volume = L × H × T.",
                "Mortar volume = wall volume × mortar fraction.",
                "Apply 1.33 dry factor to mortar; split by ratio for cement + sand.",
                "Units = remaining volume × per-m³ unit count × wastage.",
            ],
        },
        examples: [
            { title: "5 × 3 × 0.3 m brick wall, 1:6 mortar", inputs: {}, result: "1,772 bricks · ~6.4 cement bags · 1.2 m³ sand" },
            { title: "Same wall — random rubble stone", inputs: { type: "stone" }, result: "27 stones · ~7.7 cement bags · 1.4 m³ sand" },
        ],
        faqs: [
            { q: "Why does stone need more mortar?", a: "Random-rubble stones have irregular surfaces — gaps require more mortar to fill, typically 30 % of wall volume vs 25 % for bricks." },
            { q: "Stones per m³?", a: "Highly variable. We use 8 large stones/m³ as a working average for random-rubble; dressed stone work uses 25–60 small stones/m³." },
        ],
        relatedIds: ["brick", "block", "wall-material", "mortar", "cement-bag"],
        tags: ["masonry", "stone", "wall", "mortar"],
        flags: { trending: true, popular: false, featured: true, newAdded: true },
    },
];
