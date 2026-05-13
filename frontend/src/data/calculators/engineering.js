/* eslint-disable no-unused-vars */
import { round, num, safeDiv } from "./_helpers";

// NOTE: 3 entries here have been re-categorised by the `category:` field —
// excavation→civil, stairs→civil, land-area→measurement. They physically remain
// in engineering.js but appear on their target category pages.

export const engineeringCalculators = [
    {
        id: "building-cost",
        slug: "building-cost-estimator",
        title: "Quick Build Cost (per m²) Estimator",
        shortTitle: "Quick Build Cost",
        category: "engineering",
        icon: "CurrencyCircleDollar",
        iconColor: "text-emerald-600 dark:text-emerald-400",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Order-of-magnitude cost estimate by built-up area × quality grade.",
        longDescription: "Quick rule-of-thumb estimate using built-up area × cost per square metre. For a richer commercial vs residential breakdown by floors and stage, see the Building Cost Estimator under Construction.",
        inputs: [
            { name: "area", label: "Built-up Area", type: "number", unit: "m²", default: 150, min: 0, step: 1 },
            {
                name: "grade",
                label: "Construction Grade",
                type: "select",
                default: "standard",
                options: [
                    { value: "economy", label: "Economy ($550 / m²)" },
                    { value: "standard", label: "Standard ($800 / m²)" },
                    { value: "premium", label: "Premium ($1300 / m²)" },
                    { value: "luxury", label: "Luxury ($2000 / m²)" },
                ],
            },
            { name: "customRatePerM2", label: "Override Rate", type: "number", unit: "/m² (optional)", default: 0, min: 0, step: 10, help: "Enter your own rate/m² to override the grade lookup. Leave 0 to use the grade-based rate." },
        ],
        compute: (v) => {
            const rates = { economy: 550, standard: 800, premium: 1300, luxury: 2000 };
            // Manual Override: if user entered a custom rate, use it instead of the lookup table
            const r = (num(v.customRatePerM2) > 0) ? num(v.customRatePerM2) : (rates[v.grade] || 800);
            const total = num(v.area) * r;
            return {
                primary: { label: "Total Estimated Cost", value: round(total, 0), unit: "" },
                breakdown: [
                    { label: "Area", value: num(v.area), unit: "m²" },
                    { label: "Rate", value: r, unit: "/m²" },
                    { label: "Foundation (≈15%)", value: round(total * 0.15, 0), unit: "" },
                    { label: "Structure (≈40%)", value: round(total * 0.4, 0), unit: "" },
                    { label: "Finishing (≈30%)", value: round(total * 0.3, 0), unit: "" },
                ],
            };
        },
        formula: { equation: "Cost = Area × rate_per_m²", explanation: "Indicative rates only — region-specific." },
        examples: [{ title: "150 m² standard build", inputs: {}, result: " 120 000" }],
        faqs: [{ q: "How accurate is this?", a: "It's a quick order-of-magnitude estimate. For tendering, use a bill of quantities." }],
        relatedIds: ["concrete-volume", "brick", "paint", "steel-weight"],
        tags: ["cost", "estimate", "budget"],
        flags: { trending: true, popular: true, featured: true, newAdded: false },
    },
    {
        id: "excavation",
        slug: "excavation-volume-calculator",
        title: "Excavation Volume Calculator",
        shortTitle: "Excavation",
        category: "civil",
        icon: "Shovel",
        iconColor: "text-lime-700 dark:text-lime-400",
        iconBg: "bg-lime-100 dark:bg-lime-950/40",
        description: "Earthwork volume in cubic metres for trenches, footings and basements.",
        longDescription: "Compute excavation volume with optional bulking factor (loose volume after digging).",
        inputs: [
            { name: "L", label: "Length", type: "number", unit: "m", default: 10, min: 0, step: 0.1 },
            { name: "W", label: "Width", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "D", label: "Depth", type: "number", unit: "m", default: 2, min: 0, step: 0.1 },
            { name: "bulking", label: "Bulking", type: "number", unit: "%", default: 25, min: 0, max: 50, step: 1 },
        ],
        compute: (v) => {
            const bank = num(v.L) * num(v.W) * num(v.D);
            const loose = bank * (1 + num(v.bulking) / 100);
            return {
                primary: { label: "Bank Volume", value: round(bank, 2), unit: "m³" },
                breakdown: [
                    { label: "Loose (after digging)", value: round(loose, 2), unit: "m³" },
                    { label: "Tonnes (≈1.6 t/m³)", value: round(bank * 1.6, 2), unit: "t" },
                    { label: "Truckloads (≈8 m³)", value: Math.ceil(loose / 8), unit: "trips" },
                ],
            };
        },
        formula: { equation: "V_loose = V_bank × (1 + bulking)", explanation: "Soil swells 20–30% when excavated." },
        examples: [{ title: "10×5×2 m basement", inputs: {}, result: "100 m³ bank, 125 m³ loose" }],
        faqs: [{ q: "Why does soil swell?", a: "Excavation breaks up compacted soil, introducing air voids — increases volume by 15–35% depending on soil type." }],
        relatedIds: ["concrete-volume", "land-area", "cement-bag"],
        tags: ["excavation", "earthwork"],
        flags: { trending: false, popular: false, featured: false, newAdded: false },
    },
    {
        id: "land-area",
        slug: "land-area-calculator",
        title: "Land Area Calculator",
        shortTitle: "Land Area",
        category: "measurement",
        icon: "Polygon",
        iconColor: "text-green-600 dark:text-green-400",
        iconBg: "bg-green-100 dark:bg-green-950/40",
        description: "Convert a rectangular or triangular plot to m², sq ft, acres and hectares.",
        longDescription: "Calculate land area for rectangular and triangular plots; converts to all common units (acres, hectares, marla, gunta, kanal).",
        inputs: [
            {
                name: "shape",
                label: "Plot Shape",
                type: "select",
                default: "rect",
                options: [
                    { value: "rect", label: "Rectangle (L × W)" },
                    { value: "triangle", label: "Triangle (½ × b × h)" },
                ],
            },
            { name: "a", label: "Length / Base", type: "number", unit: "m", default: 30, min: 0, step: 0.1 },
            { name: "b", label: "Width / Height", type: "number", unit: "m", default: 20, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const a = num(v.a), b = num(v.b);
            const area = v.shape === "triangle" ? 0.5 * a * b : a * b;
            return {
                primary: { label: "Area", value: round(area, 2), unit: "m²" },
                breakdown: [
                    { label: "Square Feet", value: round(area * 10.7639, 2), unit: "ft²" },
                    { label: "Acres", value: round(area / 4046.86, 5), unit: "ac" },
                    { label: "Hectares", value: round(area / 10000, 5), unit: "ha" },
                    { label: "Square Yards", value: round(area * 1.19599, 2), unit: "yd²" },
                ],
            };
        },
        formula: { equation: "Rect: A = L × W; Triangle: A = ½ × b × h", explanation: "Choose shape from the dropdown." },
        examples: [{ title: "30 × 20 m plot", inputs: {}, result: "600 m² (≈ 0.06 ha)" }],
        faqs: [{ q: "How big is 1 acre?", a: "1 acre = 4046.86 m² = 4840 yd² = 43 560 ft²." }],
        relatedIds: ["building-cost", "excavation"],
        tags: ["area", "plot", "land"],
        flags: { trending: false, popular: true, featured: false, newAdded: false },
    },
    {
        id: "slope",
        slug: "slope-gradient-calculator",
        title: "Slope / Gradient Calculator",
        shortTitle: "Slope",
        category: "engineering",
        icon: "TrendingUp",
        iconColor: "text-teal-700 dark:text-teal-400",
        iconBg: "bg-teal-100 dark:bg-teal-950/40",
        description: "Convert between rise/run, percentage slope, ratio (1:n) and angle in degrees.",
        longDescription: "Multi-format slope calculator for ramps, drainage, accessibility and roof pitches.",
        inputs: [
            { name: "rise", label: "Rise", type: "number", unit: "m", default: 1, min: 0, step: 0.01 },
            { name: "run", label: "Run", type: "number", unit: "m", default: 12, min: 0, step: 0.01 },
        ],
        compute: (v) => {
            const r = num(v.rise), R = num(v.run);
            const pct = R > 0 ? (r / R) * 100 : 0;
            const deg = R > 0 ? (Math.atan(r / R) * 180) / Math.PI : 90;
            const ratio = r > 0 ? R / r : 0;
            return {
                primary: { label: "Slope Percentage", value: round(pct, 2), unit: "%" },
                breakdown: [
                    { label: "Angle", value: round(deg, 2), unit: "°" },
                    { label: "Ratio (1:n)", value: round(ratio, 2), unit: "" },
                    { label: "Recommendation", value: pct <= 8.33 ? "OK for ramp (ADA)" : "Too steep for ADA ramp", unit: "" },
                ],
            };
        },
        formula: { equation: "% = rise / run × 100; angle = atan(rise / run)", explanation: "ADA limits ramp slopes to 1:12 (8.33%)." },
        examples: [{ title: "Rise 1 m, Run 12 m", inputs: {}, result: "8.33% (1:12)" }],
        faqs: [{ q: "What is 1:12?", a: "1 unit of rise per 12 units of run — the maximum slope for accessible ramps under ADA / IS 4963." }],
        relatedIds: ["roofing", "stairs"],
        tags: ["slope", "ramp", "gradient"],
        flags: { trending: false, popular: false, featured: false, newAdded: true },
    },
    {
        id: "stairs",
        slug: "stairs-calculator",
        title: "Stairs (Rise / Run) Calculator",
        shortTitle: "Stairs",
        category: "civil",
        icon: "Steps",
        iconColor: "text-cyan-700 dark:text-cyan-400",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Compute riser height, tread depth and number of steps for a stair flight.",
        longDescription: "Designs a comfortable straight stair flight using the 2R + T = 600 mm rule. Returns step count, riser height and tread depth.",
        inputs: [
            { name: "totalRise", label: "Total Floor Height", type: "number", unit: "mm", default: 3000, min: 0, step: 10 },
            { name: "totalRun", label: "Available Length", type: "number", unit: "mm", default: 4000, min: 0, step: 10 },
            { name: "preferredRiser", label: "Preferred Riser", type: "number", unit: "mm", default: 175, min: 100, max: 220, step: 5 },
        ],
        compute: (v) => {
            const steps = num(v.preferredRiser) > 0 ? Math.ceil(safeDiv(num(v.totalRise), num(v.preferredRiser))) : 0;
            const riser = num(v.totalRise) / steps;
            const tread = num(v.totalRun) / (steps - 1);
            const rule = 2 * riser + tread;
            return {
                primary: { label: "Number of Risers", value: steps, unit: "" },
                breakdown: [
                    { label: "Riser Height", value: round(riser, 1), unit: "mm" },
                    { label: "Tread Depth", value: round(tread, 1), unit: "mm" },
                    { label: "2R + T (target 600)", value: round(rule, 1), unit: "mm" },
                ],
                notes: rule < 580 || rule > 620 ? "Outside comfort zone of 2R+T ≈ 600 mm." : "Within ergonomic comfort range.",
            };
        },
        formula: { equation: "2R + T ≈ 600 mm (Blondel rule)", explanation: "Riser ≈ 150–180 mm; tread ≈ 250–300 mm." },
        examples: [{ title: "3 m floor, 4 m run", inputs: {}, result: "18 risers @ 167 mm, tread 235 mm" }],
        faqs: [{ q: "Maximum riser?", a: "IS 8888 recommends max 190 mm; IRC limits to 7¾″ (197 mm)." }],
        relatedIds: ["slope", "concrete-volume"],
        tags: ["stairs", "rise", "run", "blondel"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
];
