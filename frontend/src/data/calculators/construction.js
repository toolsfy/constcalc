/* eslint-disable no-unused-vars */
import { round, num } from "./_helpers";

export const constructionCalculators = [
    {
        id: "construction-cost",
        slug: "construction-cost-calculator",
        title: "Construction Cost Calculator",
        shortTitle: "Construction Cost",
        category: "construction",
        icon: "Coins",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Total construction cost by area × rate, with material, labor and overhead breakdown.",
        longDescription:
            "Order-of-magnitude construction cost based on built-up area and cost per square unit. Splits the total into Material, Labor and Overhead components using your own percentage allocation — perfect for tenders, feasibility studies and client conversations.",
        inputs: [
            // ── Project Information ─────────────────────────────────────
            { name: "projectName", label: "Project Name", type: "text", default: "My Construction Project", help: "e.g. Downtown Office Block" },
            {
                name: "projectType", label: "Project Type", type: "select", default: "residential",
                options: [
                    { value: "residential", label: "Residential / Home" },
                    { value: "commercial", label: "Commercial" },
                    { value: "industrial", label: "Industrial" },
                    { value: "institutional", label: "Institutional / Public" },
                    { value: "renovation", label: "Renovation / Remodel" },
                    { value: "mixed", label: "Mixed Use" },
                ],
            },
            { name: "floors", label: "Number of Floors", type: "number", default: 1, min: 1, max: 100, step: 1, help: "Above-ground floors" },
            { name: "durationMonths", label: "Project Duration", type: "number", unit: "months", default: 12, min: 1, step: 1 },
            {
                name: "location", label: "Location / Region", type: "select", default: "tier1",
                options: [
                    { value: "tier1", label: "Tier 1 City / Metro (×1.2)" },
                    { value: "tier2", label: "Tier 2 City (×1.0)" },
                    { value: "tier3", label: "Tier 3 / Rural (×0.8)" },
                    { value: "international", label: "International (×1.5)" },
                ],
                help: "Applies a regional cost multiplier",
            },
            // ── Area & Rate ─────────────────────────────────────────────
            { name: "area", label: "Total Built-up Area", type: "number", unit: "sq ft", default: 2000, min: 0, step: 1 },
            {
                name: "areaUnit", label: "Area Unit", type: "select", default: "sqft",
                options: [
                    { value: "sqft", label: "Square Feet (ft²)" },
                    { value: "sqm", label: "Square Meter (m²)" },
                    { value: "sqyd", label: "Square Yard (yd²)" },
                ],
            },
            { name: "rate", label: "Rate per Area Unit", type: "number", unit: "/unit", default: 150, min: 0, step: 1, help: "Cost per sq ft / m² / sq yd in your selected currency" },
            { name: "costMultiplier", label: "Standard Cost Area Multiplier", type: "number", default: 1.0, min: 0.1, max: 5.0, step: 0.05, help: "Regional or quality adjustment (1.0 = standard)" },
            // ── Cost Allocation ─────────────────────────────────────────
            { name: "materialPct", label: "Material %", type: "number", unit: "%", default: 60, min: 0, max: 100, step: 1 },
            { name: "laborPct", label: "Labor %", type: "number", unit: "%", default: 25, min: 0, max: 100, step: 1 },
            { name: "overheadPct", label: "Overhead %", type: "number", unit: "%", default: 15, min: 0, max: 100, step: 1, help: "Site management, insurance, equipment" },
            { name: "profitPct", label: "Profit Margin %", type: "number", unit: "%", default: 10, min: 0, max: 50, step: 0.5 },
        ],
        compute: (v) => {
            // ── Area conversion to sq ft base ──────────────────────────
            const rawArea = num(v.area);
            const unitConv = { sqft: 1, sqm: 10.7639, sqyd: 9 };
            const areaInSqft = rawArea * (unitConv[v.areaUnit] || 1);

            // ── Regional & quality multiplier ──────────────────────────
            const locMult = { tier1: 1.2, tier2: 1.0, tier3: 0.8, international: 1.5 };
            const locationFactor = locMult[v.location] || 1.0;
            const costMult = num(v.costMultiplier, 1.0) || 1.0;
            const effectiveMult = locationFactor * costMult;

            const rate = num(v.rate);
            const baseTotal = areaInSqft * rate * effectiveMult;
            const floors = Math.max(1, num(v.floors, 1));
            // Multi-floor factor: 5% cost adder per additional floor (slabs, lifts, etc.)
            const multiFloorFactor = 1 + (floors - 1) * 0.05;
            const total = baseTotal * multiFloorFactor;

            const mat = total * num(v.materialPct) / 100;
            const lab = total * num(v.laborPct) / 100;
            const oh  = total * num(v.overheadPct) / 100;
            const profit = total * num(v.profitPct) / 100;
            const grandTotal = total + profit;
            const dur = Math.max(1, num(v.durationMonths, 12));
            const monthlyBurn = grandTotal / dur;
            const sum = num(v.materialPct) + num(v.laborPct) + num(v.overheadPct);

            const projectTypeLabel = {
                residential: "Residential", commercial: "Commercial", industrial: "Industrial",
                institutional: "Institutional", renovation: "Renovation", mixed: "Mixed Use",
            }[v.projectType] || v.projectType;

            return {
                primary: { label: "Total Project Cost (incl. Profit)", value: round(grandTotal, 0), unit: "", money: true },
                breakdown: [
                    { label: "Base Construction Cost", value: round(total, 0), unit: "", money: true },
                    { label: "Material", value: round(mat, 0), unit: "", money: true },
                    { label: "Labor", value: round(lab, 0), unit: "", money: true },
                    { label: "Overhead", value: round(oh, 0), unit: "", money: true },
                    { label: "Contractor Profit", value: round(profit, 0), unit: "", money: true },
                    { label: "Monthly Cash Flow", value: round(monthlyBurn, 0), unit: "", money: true },
                    { label: "Effective Rate/sq ft", value: round(grandTotal / Math.max(areaInSqft * floors, 1), 2), unit: "/sq ft" },
                    { label: "Total Floors", value: floors, unit: "floors" },
                    { label: "Duration", value: dur, unit: "months" },
                    { label: "Project Type", value: 0, unit: projectTypeLabel, money: false },
                ],
                notes: Math.abs(sum - 100) > 0.1
                    ? `Material + Labor + Overhead = ${sum}% (should sum to 100%). Adjust for accurate breakdown.`
                    : (v.projectName ? `Project: ${v.projectName} · Multiplier: ×${round(effectiveMult, 2)}` : null),
            };
        },
        formula: {
            equation: "Total = Area × Rate;  Material = Total × m%;  Labor = Total × l%;  Overhead = Total × o%",
            explanation:
                "Multiply built-up area by your per-area rate to get the total. Allocate material/labor/overhead percentages — they should sum to 100%. Typical split: 60/25/15.",
            steps: [
                "Multiply Area × Rate per sq ft → Total Cost.",
                "Apply Material % to Total → Material budget.",
                "Apply Labor % to Total → Labor budget.",
                "Apply Overhead % to Total → Overhead & profit budget.",
            ],
        },
        examples: [
            { title: "1500 sq ft @ 150 / sq ft", inputs: {}, result: "225,000 (135K mat / 56K lab / 34K OH)" },
            { title: "2000 sq ft @ $200 / sq ft", inputs: { area: 2000, rate: 200 }, result: "400,000" },
        ],
        faqs: [
            { q: "What's a typical material/labor/overhead split?", a: "60% material · 25% labor · 15% overhead & profit is industry-standard for residential projects in most markets." },
            { q: "Are these numbers exact?", a: "No — they're order-of-magnitude. For binding quotes, generate a Bill of Quantities (BOQ) with detailed line items." },
            { q: "Should overhead include profit?", a: "Yes — typical contractor overhead absorbs site management, equipment, insurance, and a 5–10% profit margin." },
        ],
        relatedIds: ["cost-per-sqft", "material-cost", "labor-cost"],
        tags: ["construction cost", "estimate", "budget", "rate"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "aggregate",
        slug: "aggregate-calculator",
        title: "Aggregate Calculator",
        shortTitle: "Aggregate",
        category: "construction",
        icon: "Stack",
        iconColor: "text-stone-700 dark:text-stone-300",
        iconBg: "bg-stone-100 dark:bg-stone-800/60",
        description: "Coarse aggregate (gravel/stone) volume and weight for concrete works.",
        longDescription:
            "Calculate coarse aggregate (typically 20 mm or 10 mm) needed for nominal concrete mixes. Returns volume and tonnes assuming 1500 kg/m³ bulk density.",
        inputs: [
            { name: "volume", label: "Wet Volume", type: "number", unit: "m³", default: 1, min: 0, step: 0.1 },
            { name: "ratioCement", label: "Cement part", type: "number", default: 1, min: 0, step: 0.5 },
            { name: "ratioSand", label: "Sand part", type: "number", default: 1.5, min: 0, step: 0.5 },
            { name: "ratioAgg", label: "Aggregate part", type: "number", default: 3, min: 0, step: 0.5 },
        ],
        compute: (v) => {
            const wet = num(v.volume);
            const a = num(v.ratioCement), b = num(v.ratioSand), c = num(v.ratioAgg);
            const dry = wet * 1.54;
            const aggVol = (c / (a + b + c)) * dry;
            return {
                primary: { label: "Aggregate Volume", value: round(aggVol, 3), unit: "m³" },
                breakdown: [
                    { label: "Cubic Feet", value: round(aggVol * 35.3147, 2), unit: "ft³" },
                    { label: "Tonnes (≈1.5 t/m³)", value: round(aggVol * 1.5, 2), unit: "t" },
                    { label: "Kilograms", value: round(aggVol * 1500, 0), unit: "kg" },
                ],
            };
        },
        formula: { equation: "Aggregate = (agg_part / Σ parts) × 1.54 × V_wet", explanation: "Dry-volume method with 1500 kg/m³ density." },
        examples: [{ title: "1 m³ of M20", inputs: { volume: 1, ratioCement: 1, ratioSand: 1.5, ratioAgg: 3 }, result: "0.840 m³" }],
        faqs: [{ q: "What is the typical aggregate size?", a: "20 mm graded coarse aggregate is standard for structural concrete; 10 mm is used for thinner sections." }],
        relatedIds: ["cement-bag", "sand", "concrete-volume"],
        tags: ["aggregate", "gravel", "stone"],
        flags: { trending: false, popular: false, featured: false, newAdded: false },
    },
    {
        id: "plaster",
        slug: "plaster-calculator",
        title: "Plaster Calculator",
        shortTitle: "Plaster",
        category: "construction",
        icon: "PaintBucket",
        iconColor: "text-orange-700 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Cement-sand plaster quantities for given area and thickness.",
        longDescription: "Estimate cement and sand for internal/external wall and ceiling plaster (typically 12 mm or 20 mm thick).",
        inputs: [
            { name: "area", label: "Wall Area", type: "number", unit: "m²", default: 100, min: 0, step: 1 },
            { name: "thickness", label: "Plaster Thickness", type: "number", unit: "mm", default: 12, min: 6, max: 50, step: 1 },
            {
                name: "ratio",
                label: "Mix Ratio",
                type: "select",
                default: "1:4",
                options: [
                    { value: "1:3", label: "1:3" },
                    { value: "1:4", label: "1:4" },
                    { value: "1:5", label: "1:5" },
                    { value: "1:6", label: "1:6" },
                ],
            },
        ],
        compute: (v) => {
            const map = { "1:3": [1, 3], "1:4": [1, 4], "1:5": [1, 5], "1:6": [1, 6] };
            const [c, s] = map[v.ratio] || map["1:4"];
            const wet = num(v.area) * (num(v.thickness) / 1000);
            const dry = wet * 1.33;
            const cementVol = (c / (c + s)) * dry;
            const sandVol = (s / (c + s)) * dry;
            return {
                primary: { label: "Cement Bags", value: round((cementVol * 1440) / 50, 1), unit: "bags" },
                breakdown: [
                    { label: "Wet Volume", value: round(wet, 3), unit: "m³" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Cement (kg)", value: round(cementVol * 1440, 0), unit: "kg" },
                ],
            };
        },
        formula: { equation: "Wet vol = Area × thickness; Dry = 1.33 × Wet", explanation: "Same dry-volume principle as mortar." },
        examples: [{ title: "100 m² × 12 mm at 1:4", inputs: {}, result: "≈ 4.6 bags" }],
        faqs: [{ q: "Internal vs external thickness?", a: "Internal plaster is typically 12 mm; external is 15–20 mm to handle weather exposure." }],
        relatedIds: ["mortar", "paint", "cement-bag"],
        tags: ["plaster", "render"],
        flags: { trending: false, popular: true, featured: false, newAdded: false },
    },
    {
        id: "sand",
        slug: "sand-calculator",
        title: "Sand Calculator",
        shortTitle: "Sand",
        category: "construction",
        icon: "Mountains",
        iconColor: "text-yellow-700 dark:text-yellow-300",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Calculate sand quantity in m³, ft³ and tonnes for any concrete or mortar mix.",
        longDescription:
            "Sand calculator for concrete, plaster and mortar. Returns volume in m³ and ft³ as well as estimated mass in tonnes (using a typical bulk density of 1600 kg/m³).",
        inputs: [
            { name: "volume", label: "Wet Volume", type: "number", unit: "m³", default: 1, min: 0, step: 0.1 },
            { name: "ratioCement", label: "Cement part", type: "number", default: 1, min: 0, step: 0.5 },
            { name: "ratioSand", label: "Sand part", type: "number", default: 1.5, min: 0, step: 0.5 },
            { name: "ratioAgg", label: "Aggregate part", type: "number", default: 3, min: 0, step: 0.5 },
        ],
        compute: (v) => {
            const wet = num(v.volume);
            const a = num(v.ratioCement), b = num(v.ratioSand), c = num(v.ratioAgg);
            const dry = wet * 1.54;
            const sandVol = (b / (a + b + c)) * dry;
            return {
                primary: { label: "Sand Volume", value: round(sandVol, 3), unit: "m³" },
                breakdown: [
                    { label: "Cubic Feet", value: round(sandVol * 35.3147, 2), unit: "ft³" },
                    { label: "Tonnes (≈1.6 t/m³)", value: round(sandVol * 1.6, 2), unit: "t" },
                    { label: "Kilograms", value: round(sandVol * 1600, 0), unit: "kg" },
                ],
            };
        },
        formula: { equation: "Sand = (sand_part / Σ parts) × 1.54 × V_wet", explanation: "Standard dry-volume method." },
        examples: [{ title: "1 m³ of M20 (1:1.5:3)", inputs: { volume: 1, ratioCement: 1, ratioSand: 1.5, ratioAgg: 3 }, result: "0.420 m³" }],
        faqs: [
            { q: "What is the bulk density of sand?", a: "Approximately 1600 kg/m³ for dry, loose sand. Damp sand can be 1700–1800 kg/m³." },
        ],
        relatedIds: ["cement-bag", "aggregate", "mortar", "plaster"],
        tags: ["sand", "fine aggregate"],
        flags: { trending: false, popular: true, featured: false, newAdded: false },
    },
    {
        id: "cost-per-sqft",
        slug: "cost-per-square-foot-calculator",
        title: "Cost Per Square Foot Calculator",
        shortTitle: "Cost / sq ft",
        category: "construction",
        icon: "Scales",
        iconColor: "text-cyan-600 dark:text-cyan-400",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Convert any total project cost into cost per square foot, square metre and square yard.",
        longDescription:
            "Quickly normalise any total cost to a per-area rate. Useful for comparing competing quotes, benchmarking against published rates, or back-calculating your own historic projects.",
        inputs: [
            { name: "totalCost", label: "Total Cost", type: "number", default: 225000, min: 0, step: 100 },
            { name: "area", label: "Total Area", type: "number", default: 1500, min: 0, step: 1 },
            {
                name: "unit",
                label: "Area Unit",
                type: "select",
                default: "sqft",
                options: [
                    { value: "sqft", label: "Square Feet" },
                    { value: "sqm", label: "Square Metres" },
                    { value: "sqyd", label: "Square Yards" },
                ],
            },
        ],
        compute: (v) => {
            const cost = num(v.totalCost), area = num(v.area);
            const cur = ""; // currency symbol is applied by formatMoney()
            // convert to sqft
            let sqft = area;
            if (v.unit === "sqm") sqft = area * 10.7639;
            else if (v.unit === "sqyd") sqft = area * 9;
            const perSqFt = sqft > 0 ? cost / sqft : 0;
            const perSqM = perSqFt * 10.7639;
            const perSqYd = perSqFt * 9;
            return {
                primary: { label: "Cost per Square Foot", value: round(perSqFt, 2), unit: "/sq ft" },
                breakdown: [
                    { label: "Cost per Square Metre", value: round(perSqM, 2), unit: "/m²" },
                    { label: "Cost per Square Yard", value: round(perSqYd, 2), unit: "/yd2" },
                    { label: "Total Area (sq ft)", value: round(sqft, 0), unit: "sq ft" },
                    { label: "Total Cost", value: round(cost, 0), unit: "" , money: true },
                ],
            };
        },
        formula: {
            equation: "Cost/sqft = Total Cost ÷ Total Area (in sqft)",
            explanation:
                "Divide the total cost by the area in square feet. If your area is in m² or yd², convert first (1 m² = 10.764 sq ft, 1 yd² = 9 sq ft).",
            steps: [
                "Convert area to square feet if needed.",
                "Divide total cost by area in sq ft.",
                "Cross-derive cost per m² and yd² for comparison.",
            ],
        },
        examples: [
            { title: "225,000 over 1,500 sq ft", inputs: {}, result: "150 / sq ft" },
            { title: "3M over 1,000 m²", inputs: { totalCost: 3000000, area: 1000, unit: "sqm" }, result: "278.71 / sq ft (≈3,000 / m²)" },
        ],
        faqs: [
            { q: "Should I use built-up or carpet area?", a: "Use built-up (gross) area when comparing construction quotes and carpet area when evaluating rentable/usable space." },
            { q: "Is $/sq ft a fair benchmark?", a: "It's a quick benchmark but doesn't capture quality differences. Always compare specs alongside the rate." },
        ],
        relatedIds: ["construction-cost", ],
        tags: ["per sqft", "rate", "benchmark"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "material-cost",
        slug: "material-cost-calculator",
        title: "Material Cost Calculator",
        shortTitle: "Material Cost",
        category: "construction",
        icon: "Toolbox",
        iconColor: "text-yellow-700 dark:text-yellow-300",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Total bill for cement, sand, aggregate, steel and bricks at your unit prices.",
        longDescription:
            "Multiply each material quantity by your local unit price and add them up. Ideal as a quick BOQ for residential projects — change the quantities to match your concrete-volume / cement-bag / brick / steel-weight calculator outputs.",
        inputs: [
            { name: "cementBags", label: "Cement (50 kg bags)", type: "number", default: 50, min: 0, step: 1 },
            { name: "cementPrice", label: "Cement price", type: "number", unit: "/bag", default: 8, min: 0, step: 0.25 },
            { name: "sandM3", label: "Sand", type: "number", unit: "m³", default: 4, min: 0, step: 0.1 },
            { name: "sandPrice", label: "Sand price", type: "number", unit: "/m³", default: 25, min: 0, step: 1 },
            { name: "aggM3", label: "Aggregate", type: "number", unit: "m³", default: 6, min: 0, step: 0.1 },
            { name: "aggPrice", label: "Aggregate price", type: "number", unit: "/m³", default: 30, min: 0, step: 1 },
            { name: "steelKg", label: "Steel", type: "number", unit: "kg", default: 800, min: 0, step: 10 },
            { name: "steelPrice", label: "Steel price", type: "number", unit: "/kg", default: 0.85, min: 0, step: 0.05 },
            { name: "bricks", label: "Bricks", type: "number", default: 4000, min: 0, step: 50 },
            { name: "brickPrice", label: "Brick price", type: "number", unit: "/each", default: 0.15, min: 0, step: 0.01 },
        ],
        compute: (v) => {
            const cur = ""; // currency symbol is applied by formatMoney()
            const cement = num(v.cementBags) * num(v.cementPrice);
            const sand = num(v.sandM3) * num(v.sandPrice);
            const agg = num(v.aggM3) * num(v.aggPrice);
            const steel = num(v.steelKg) * num(v.steelPrice);
            const bricks = num(v.bricks) * num(v.brickPrice);
            const total = cement + sand + agg + steel + bricks;
            return {
                primary: { label: "Total Material Cost", value: round(total, 2), unit: "" , money: true },
                breakdown: [
                    { label: "Cement", value: round(cement, 2), unit: "" , money: true },
                    { label: "Sand", value: round(sand, 2), unit: "" },
                    { label: "Aggregate", value: round(agg, 2), unit: "" },
                    { label: "Steel", value: round(steel, 2), unit: "" , money: true },
                    { label: "Bricks", value: round(bricks, 2), unit: "" , money: true },
                    { label: "Steel share", value: round(total > 0 ? (steel / total) * 100 : 0, 1), unit: "%" },
                ],
            };
        },
        formula: {
            equation: "Σ (qty_i × price_i)",
            explanation:
                "Sum of every material's quantity multiplied by its unit price. Pull quantities from our concrete, brick, and steel calculators for a consistent BOQ.",
            steps: [
                "Estimate cement bags using the Cement Bag Calculator.",
                "Estimate sand and aggregate using the Sand and Aggregate Calculators.",
                "Estimate steel using the Steel Weight Calculator.",
                "Estimate brick count using the Brick Calculator.",
                "Enter unit prices and sum.",
            ],
        },
        examples: [
            { title: "Default mid-size house", inputs: {}, result: "1,810" },
        ],
        faqs: [
            { q: "Are these defaults realistic?", a: "Defaults are approximate quantities for a 100–150 m² single-storey RCC house. Override with your own BOQ numbers for accuracy." },
            { q: "Should I include sundries?", a: "This calculator covers the big-five materials. Add 5–8% to the total for nails, binding wire, admixtures, water and shuttering oil." },
        ],
        relatedIds: ["cement-bag", "sand", "aggregate", "steel-weight", "brick", "construction-cost"],
        tags: ["material", "boq", "cement", "steel"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "labor-cost",
        slug: "labor-cost-calculator",
        title: "Labor Cost Calculator",
        shortTitle: "Labor Cost",
        category: "construction",
        icon: "UsersThree",
        iconColor: "text-rose-600 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Daily-rate × headcount × duration for masons, helpers, carpenters and electricians.",
        longDescription:
            "Compute the labor portion of your construction budget by entering each trade's daily wage, the number of workers and the project duration in days. Returns total labor cost and per-trade breakdown.",
        inputs: [
            { name: "masons", label: "Masons", type: "number", default: 3, min: 0, step: 1 },
            { name: "masonsRate", label: "Mason rate", type: "number", unit: "/day", default: 30, min: 0, step: 1 },
            { name: "helpers", label: "Helpers", type: "number", default: 5, min: 0, step: 1 },
            { name: "helpersRate", label: "Helper rate", type: "number", unit: "/day", default: 15, min: 0, step: 1 },
            { name: "carpenters", label: "Carpenters", type: "number", default: 2, min: 0, step: 1 },
            { name: "carpentersRate", label: "Carpenter rate", type: "number", unit: "/day", default: 35, min: 0, step: 1 },
            { name: "electricians", label: "Electricians", type: "number", default: 1, min: 0, step: 1 },
            { name: "electriciansRate", label: "Electrician rate", type: "number", unit: "/day", default: 45, min: 0, step: 1 },
            { name: "plumbers", label: "Plumbers", type: "number", default: 1, min: 0, step: 1 },
            { name: "plumbersRate", label: "Plumber rate", type: "number", unit: "/day", default: 40, min: 0, step: 1 },
            { name: "days", label: "Project Duration", type: "number", unit: "days", default: 60, min: 0, step: 1 },
        ],
        compute: (v) => {
            const cur = ""; // currency symbol is applied by formatMoney()
            const days = num(v.days);
            const trades = [
                ["Masons", num(v.masons), num(v.masonsRate)],
                ["Helpers", num(v.helpers), num(v.helpersRate)],
                ["Carpenters", num(v.carpenters), num(v.carpentersRate)],
                ["Electricians", num(v.electricians), num(v.electriciansRate)],
                ["Plumbers", num(v.plumbers), num(v.plumbersRate)],
            ];
            const lines = trades.map(([n, c, r]) => ({ name: n, count: c, cost: c * r * days }));
            const total = lines.reduce((s, l) => s + l.cost, 0);
            const totalHeads = lines.reduce((s, l) => s + l.count, 0);
            return {
                primary: { label: "Total Labor Cost", value: round(total, 0), unit: "" , money: true },
                breakdown: [
                    ...lines.map((l) => ({ label: l.name + " (" + l.count + ")", value: round(l.cost, 0), unit: "" })),
                    { label: "Daily Burn", value: round(days > 0 ? total / days : 0, 0), unit: "/day" },
                    { label: "Total Headcount", value: totalHeads, unit: "workers" },
                ],
            };
        },
        formula: {
            equation: "Total = Σ (headcount × daily rate × days)",
            explanation:
                "Daily wages remain the simplest, most transparent way to estimate labor. Use real local rates and an honest project duration for best results.",
            steps: [
                "List every trade involved in the build.",
                "Multiply trade headcount × daily wage × number of days each trade is on site.",
                "Sum across all trades for total labor cost.",
            ],
        },
        examples: [
            { title: "Default crew over 60 days", inputs: {}, result: "19,200" },
        ],
        faqs: [
            { q: "Should I include supervisors and project managers?", a: "Yes — add a 'supervisor' line at $80–120/day or include them under overhead in the Construction Cost Calculator." },
            { q: "Are weekends counted?", a: "Counted only if your crew works weekends. For a 5-day week, multiply effective days × 5/7." },
        ],
        relatedIds: ["construction-cost", "material-cost", "contractor-profit"],
        tags: ["labor", "daily wage", "crew"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "renovation-cost",
        slug: "renovation-cost-calculator",
        title: "Renovation Cost Calculator",
        shortTitle: "Renovation Cost",
        category: "construction",
        icon: "Repeat",
        iconColor: "text-purple-600 dark:text-purple-400",
        iconBg: "bg-purple-100 dark:bg-purple-950/40",
        description: "Renovation budget by room type and scope (cosmetic / standard / full gut-rehab).",
        longDescription:
            "Estimate a renovation budget for any room or whole-house refurbishment. Choose the scope (cosmetic, standard or full) and the room type — kitchens and bathrooms naturally cost more per sq ft than bedrooms.",
        inputs: [
            { name: "area", label: "Room Area", type: "number", unit: "sq ft", default: 200, min: 0, step: 1 },
            {
                name: "roomType",
                label: "Room Type",
                type: "select",
                default: "kitchen",
                options: [
                    { value: "kitchen", label: "Kitchen ($120 / sq ft)" },
                    { value: "bathroom", label: "Bathroom ($200 / sq ft)" },
                    { value: "bedroom", label: "Bedroom ($50 / sq ft)" },
                    { value: "living-room", label: "Living Room ($60 / sq ft)" },
                    { value: "office", label: "Home Office ($55 / sq ft)" },
                    { value: "full-house", label: "Full House Refresh ($80 / sq ft)" },
                ],
            },
            {
                name: "scope",
                label: "Scope",
                type: "select",
                default: "standard",
                options: [
                    { value: "cosmetic", label: "Cosmetic — paint, fixtures (×0.5)" },
                    { value: "standard", label: "Standard — finishes + light work (×1.0)" },
                    { value: "full", label: "Full — gut & rebuild (×1.6)" },
                ],
            },
        ],
        compute: (v) => {
            const rates = { kitchen: 120, bathroom: 200, bedroom: 50, "living-room": 60, office: 55, "full-house": 80 };
            const scope = { cosmetic: 0.5, standard: 1, full: 1.6 };
            const cur = ""; // currency symbol is applied by formatMoney()
            const total = num(v.area) * (rates[v.roomType] || 60) * (scope[v.scope] || 1);
            const split = [
                ["Demolition & disposal", 0.10],
                ["Flooring", 0.20],
                ["Plumbing", 0.15],
                ["Electrical", 0.15],
                ["Paint & finishes", 0.15],
                ["Fittings & cabinetry", 0.15],
                ["Labor", 0.10],
            ];
            return {
                primary: { label: "Renovation Cost", value: round(total, 0), unit: "" , money: true },
                breakdown: split.map(([name, pct]) => ({ label: name, value: round(total * pct, 0), unit: "" })),
            };
        },
        formula: {
            equation: "Cost = Area × RoomRate × ScopeMultiplier",
            explanation:
                "Each room type has its own per-sq-ft rate. Multiply by the scope factor and your area to get the total. Kitchens and bathrooms are 2–4× more expensive than bedrooms because of plumbing and cabinetry.",
            steps: [
                "Pick the room type — sets the base $/sq ft.",
                "Pick the scope — cosmetic (×0.5), standard (×1.0), or full (×1.6).",
                "Multiply by area to get total.",
            ],
        },
        examples: [
            { title: "200 sq ft kitchen, standard", inputs: {}, result: "24,000" },
            { title: "60 sq ft bathroom, full gut", inputs: { area: 60, roomType: "bathroom", scope: "full" }, result: "19,200" },
        ],
        faqs: [
            { q: "Why are kitchens so expensive?", a: "Cabinets, countertops, appliances, plumbing rework and electrical upgrades all stack up. $120/sq ft is a realistic standard-grade rate." },
            { q: "Should I add contingency?", a: "Yes — add 15–20% on top of any renovation budget. Hidden damage during demolition is the #1 reason renovations go over budget." },
        ],
        relatedIds: ["construction-cost", "material-cost", "labor-cost"],
        tags: ["renovation", "remodel", "rehab"],
        flags: { trending: true, popular: false, featured: false, newAdded: true },
    },
    {
        id: "house-budget-planner",
        slug: "house-budget-planner",
        title: "House Budget Planner",
        shortTitle: "Budget Planner",
        category: "construction",
        icon: "ChartPieSlice",
        iconColor: "text-emerald-600 dark:text-emerald-400",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Allocate a fixed total budget across foundation, structure, MEP, finishes and contingency.",
        longDescription:
            "Plan a fixed-budget house build by allocating percentages to each construction stage. Tweak the percentages — the planner shows the dollar amount per stage in real-time, plus any surplus or deficit.",
        inputs: [
            { name: "budget", label: "Total Budget", type: "number", default: 200000, min: 0, step: 1000 },
            { name: "foundationPct", label: "Foundation", type: "number", unit: "%", default: 12, min: 0, max: 100, step: 0.5 },
            { name: "structurePct", label: "Structure", type: "number", unit: "%", default: 25, min: 0, max: 100, step: 0.5 },
            { name: "wallsRoofPct", label: "Walls & Roof", type: "number", unit: "%", default: 18, min: 0, max: 100, step: 0.5 },
            { name: "mepPct", label: "MEP", type: "number", unit: "%", default: 15, min: 0, max: 100, step: 0.5 },
            { name: "finishesPct", label: "Finishes", type: "number", unit: "%", default: 18, min: 0, max: 100, step: 0.5 },
            { name: "fittingsPct", label: "Fittings", type: "number", unit: "%", default: 7, min: 0, max: 100, step: 0.5 },
            { name: "contingencyPct", label: "Contingency", type: "number", unit: "%", default: 5, min: 0, max: 100, step: 0.5 },
        ],
        compute: (v) => {
            const cur = ""; // currency symbol is applied by formatMoney()
            const budget = num(v.budget);
            const stages = [
                ["Foundation", num(v.foundationPct)],
                ["Structure", num(v.structurePct)],
                ["Walls & Roof", num(v.wallsRoofPct)],
                ["MEP (Plumbing + Electrical)", num(v.mepPct)],
                ["Finishes", num(v.finishesPct)],
                ["Fittings & Fixtures", num(v.fittingsPct)],
                ["Contingency", num(v.contingencyPct)],
            ];
            const sumPct = stages.reduce((s, [, p]) => s + p, 0);
            const allocated = stages.reduce((s, [, p]) => s + (budget * p) / 100, 0);
            const surplus = budget - allocated;
            return {
                primary: { label: "Allocated Total", value: round(allocated, 0), unit: "" , money: true },
                breakdown: [
                    ...stages.map(([name, pct]) => ({
                        label: name + " (" + pct + "%)",
                        value: round((budget * pct) / 100, 0),
                        unit: "",
                    })),
                    { label: "Surplus / Deficit", value: round(surplus, 0), unit: "" },
                    { label: "Total Allocation", value: round(sumPct, 1), unit: "%" },
                ],
                notes:
                    Math.abs(sumPct - 100) > 0.5
                        ? `Allocation is ${sumPct}% — adjust until it equals 100%.`
                        : "Allocation balanced at 100%.",
            };
        },
        formula: {
            equation: "Stage Amount = Budget × (Stage % ÷ 100)",
            explanation:
                "Distribute the total budget across construction stages. The default percentages reflect industry norms — adjust to match your project priorities.",
            steps: [
                "Enter the total budget.",
                "Adjust each stage percentage; they should sum to 100%.",
                "The planner displays dollar amounts and warns if the split is unbalanced.",
            ],
        },
        examples: [
            { title: "200,000 budget, default split", inputs: {}, result: "Foundation 24K · Structure 50K · Finishes 36K …" },
        ],
        faqs: [
            { q: "What's a healthy contingency?", a: "5–10% for new construction; 15–20% for renovation. Site surprises always happen." },
            { q: "Why call out fittings separately?", a: "Fittings (taps, switches, lights, hardware) are easy to under-budget. Earmarking 5–8% prevents nasty surprises near hand-over." },
        ],
        relatedIds: ["construction-cost", "construction-loan", "material-cost"],
        tags: ["budget", "planner", "allocation"],
        flags: { trending: false, popular: false, featured: true, newAdded: true },
    },
    {
        id: "construction-loan",
        slug: "construction-loan-calculator",
        title: "Construction Loan Calculator",
        shortTitle: "Construction Loan",
        category: "construction",
        icon: "Bank",
        iconColor: "text-blue-600 dark:text-blue-400",
        iconBg: "bg-blue-100 dark:bg-blue-950/40",
        description: "Monthly EMI, total interest and total payment for a construction or home loan.",
        longDescription:
            "Compute the exact monthly EMI of any construction loan using the standard amortisation formula. Returns total interest, total repayment and the principal/interest split for the very first instalment.",
        inputs: [
            { name: "principal", label: "Loan Amount", type: "number", default: 100000, min: 0, step: 100 },
            { name: "rate", label: "Annual Interest", type: "number", unit: "%", default: 7.5, min: 0, max: 30, step: 0.05 },
            { name: "tenure", label: "Tenure", type: "number", unit: "years", default: 20, min: 1, max: 40, step: 1 },
        ],
        compute: (v) => {
            const cur = ""; // currency symbol is applied by formatMoney()
            const P = num(v.principal);
            const r = num(v.rate) / 100 / 12;
            const n = num(v.tenure) * 12;
            let emi = 0;
            if (r === 0) emi = n > 0 ? P / n : 0;
            else emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
            const totalPay = emi * n;
            const totalInterest = totalPay - P;
            const firstInterest = P * r;
            const firstPrincipal = emi - firstInterest;
            return {
                primary: { label: "Monthly EMI", value: round(emi, 0), unit: "" },
                breakdown: [
                    { label: "Total Interest Payable", value: round(totalInterest, 0), unit: "" , money: true },
                    { label: "Total Repayment", value: round(totalPay, 0), unit: "" , money: true },
                    { label: "Number of Instalments", value: n, unit: "months" },
                    { label: "1st Month Interest", value: round(firstInterest, 2), unit: "" },
                    { label: "1st Month Principal", value: round(firstPrincipal, 2), unit: "" },
                    { label: "Interest as % of Principal", value: round(P > 0 ? (totalInterest / P) * 100 : 0, 1), unit: "%" },
                ],
            };
        },
        formula: {
            equation: "EMI = P × r × (1+r)ⁿ / [(1+r)ⁿ − 1]",
            explanation:
                "Where P is the principal, r is the monthly interest rate (annual rate ÷ 12 ÷ 100) and n is the number of monthly instalments (years × 12).",
            steps: [
                "Convert annual rate to monthly: r = annual% ÷ 12 ÷ 100.",
                "Convert tenure to months: n = years × 12.",
                "Apply the EMI formula above.",
                "Total interest = EMI × n − P.",
            ],
        },
        examples: [
            { title: "100,000 @ 7.5%, 20 years", inputs: {}, result: "EMI 806 · Total interest 93K" },
            { title: "50,000 @ 6%, 10 years", inputs: { principal: 50000, rate: 6, tenure: 10 }, result: "EMI 555 · Total interest 16.6K" },
        ],
        faqs: [
            { q: "Is this a fixed or floating rate calculation?", a: "It's a fixed-rate amortisation. For floating rates, the EMI changes each time the rate resets." },
            { q: "What about pre-EMI during construction?", a: "Many construction loans charge interest-only (pre-EMI) until possession, then start full EMI. Use this calculator for the post-possession EMI; multiply principal × monthly rate for pre-EMI." },
            { q: "Can I prepay?", a: "Yes — most lenders allow part-prepayment without penalty. Each prepayment reduces total interest substantially because of how amortisation front-loads interest." },
        ],
        relatedIds: ["construction-cost", "house-budget-planner", "contractor-profit"],
        tags: ["loan", "emi", "interest", "mortgage"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "contractor-profit",
        slug: "contractor-profit-calculator",
        title: "Contractor Profit Calculator",
        shortTitle: "Contractor Profit",
        category: "construction",
        icon: "Briefcase",
        iconColor: "text-teal-600 dark:text-teal-400",
        iconBg: "bg-teal-100 dark:bg-teal-950/40",
        description: "Net profit, gross margin and break-even revenue from project costs and revenue.",
        longDescription:
            "Plug in a project's revenue and the four major cost categories (material, labor, equipment, overhead) to instantly see gross profit, net profit and profit margin. Also computes break-even revenue if margin is too thin.",
        inputs: [
            { name: "revenue", label: "Project Revenue", type: "number", default: 100000, min: 0, step: 100 },
            { name: "materialCost", label: "Material Cost", type: "number", default: 40000, min: 0, step: 100 },
            { name: "laborCost", label: "Labor Cost", type: "number", default: 25000, min: 0, step: 100 },
            { name: "equipmentCost", label: "Equipment / Machinery", type: "number", default: 5000, min: 0, step: 100 },
            { name: "overheadCost", label: "Overhead (site, transport, fees)", type: "number", default: 10000, min: 0, step: 100 },
        ],
        compute: (v) => {
            const cur = ""; // currency symbol is applied by formatMoney()
            const rev = num(v.revenue);
            const mat = num(v.materialCost);
            const lab = num(v.laborCost);
            const eq = num(v.equipmentCost);
            const oh = num(v.overheadCost);
            const totalCost = mat + lab + eq + oh;
            const gross = rev - mat - lab; // Gross = revenue minus direct cost
            const net = rev - totalCost;
            const margin = rev > 0 ? (net / rev) * 100 : 0;
            const grossMargin = rev > 0 ? (gross / rev) * 100 : 0;
            return {
                primary: { label: "Net Profit", value: round(net, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Total Cost", value: round(totalCost, 0), unit: "" , money: true },
                    { label: "Gross Profit (Revenue − Direct)", value: round(gross, 0), unit: "" , money: true },
                    { label: "Gross Margin", value: round(grossMargin, 2), unit: "%" },
                    { label: "Net Profit Margin", value: round(margin, 2), unit: "%" },
                    { label: "Markup on Cost", value: round(totalCost > 0 ? ((rev - totalCost) / totalCost) * 100 : 0, 2), unit: "%" },
                ],
                notes:
                    margin < 8
                        ? "Net margin under 8% — review pricing or cost discipline."
                        : margin > 25
                          ? "Net margin above 25% — strong project."
                          : "Net margin in healthy 8–25% range.",
            };
        },
        formula: {
            equation: "Net Profit = Revenue − (Material + Labor + Equipment + Overhead)",
            explanation:
                "Gross profit subtracts only direct (material + labor) costs. Net profit subtracts every cost. Profit margin = net profit ÷ revenue × 100.",
            steps: [
                "Sum all costs: Material + Labor + Equipment + Overhead = Total Cost.",
                "Gross Profit = Revenue − Material − Labor.",
                "Net Profit = Revenue − Total Cost.",
                "Net Margin = Net Profit ÷ Revenue × 100.",
            ],
        },
        examples: [
            { title: "$100K project, default cost split", inputs: {}, result: "Net profit 20K (20% margin)" },
            { title: "Razor-thin job: $80K rev, $76K cost", inputs: { revenue: 80000, materialCost: 35000, laborCost: 25000, equipmentCost: 6000, overheadCost: 10000 }, result: "Net 4K (5% margin)" },
        ],
        faqs: [
            { q: "What's a healthy profit margin in construction?", a: "8–15% net margin for general contractors is considered healthy. Specialised trades can hit 20–30%; commercial GCs often run 5–8% on large bid-driven jobs." },
            { q: "Should I include my own time as overhead?", a: "Yes — owner labour should be priced at a market rate. Otherwise the calculator overstates real profit." },
            { q: "Difference between markup and margin?", a: "Markup is profit ÷ cost; margin is profit ÷ revenue. A 20% margin equals a 25% markup. Don't confuse the two when bidding." },
        ],
        relatedIds: ["labor-cost", "material-cost", "construction-cost", "construction-loan"],
        tags: ["profit", "margin", "contractor", "bid"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
