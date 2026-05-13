/* eslint-disable no-unused-vars */
import { round, num, safeDiv, clamp } from "./_helpers";

export const concreteCementCalculators = [
    {
        id: "concrete-volume",
        slug: "concrete-volume-calculator",
        title: "Concrete Volume Calculator",
        shortTitle: "Concrete Volume",
        category: "concrete-cement",
        icon: "Cube",
        iconColor: "text-orange-600 dark:text-orange-400",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description:
            "Compute concrete volume in cubic metres / cubic feet for slabs, footings and columns.",
        longDescription:
            "Estimate the volume of concrete required for any rectangular pour. Returns metric (m³) and imperial (ft³, yd³) units along with a 5% wastage allowance recommended by most contractors.",
        inputs: [
            { name: "length", label: "Length", type: "number", unit: "m", default: 5, min: 0, step: 0.01 },
            { name: "width", label: "Width", type: "number", unit: "m", default: 4, min: 0, step: 0.01 },
            { name: "thickness", label: "Thickness / Depth", type: "number", unit: "m", default: 0.15, min: 0, step: 0.01 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 25, step: 0.5 },
        ],
        compute: (v) => {
            const L = num(v.length), W = num(v.width), T = num(v.thickness), w = num(v.wastage);
            const vol = L * W * T;
            const total = vol * (1 + w / 100);
            return {
                primary: { label: "Total Concrete Volume (with wastage)", value: round(total, 3), unit: "m³" },
                breakdown: [
                    { label: "Net Volume", value: round(vol, 3), unit: "m³" },
                    { label: "With Wastage", value: round(total, 3), unit: "m³" },
                    { label: "Cubic Feet", value: round(total * 35.3147, 2), unit: "ft³" },
                    { label: "Cubic Yards", value: round(total * 1.30795, 3), unit: "yd³" },
                    { label: "Litres", value: round(total * 1000, 0), unit: "L" },
                ],
                chart: (() => {
                    // Volume vs thickness curve at the chosen plan area
                    const plan = L * W;
                    const data = [];
                    for (let t = 0.05; t <= 0.5; t += 0.025) {
                        const v_t = plan * t * (1 + w / 100);
                        data.push({
                            thickness: Number((t * 1000).toFixed(0)),
                            volume: Number(v_t.toFixed(3)),
                        });
                    }
                    return {
                        id: "concrete-volume",
                        type: "line",
                        title: "Volume vs slab thickness",
                        subtitle: plan + " m\u00b2 plan area · +" + w + "% waste",
                        data,
                        xKey: "thickness",
                        yKey: "volume",
                        yKeyLabel: "Volume (m³)",
                        xLabel: "Thickness (mm)",
                        yLabel: "m³",
                        marker: { x: Math.round(T * 1000), y: Number(total.toFixed(3)), label: "now" },
                        note: "Doubling thickness doubles concrete & cost — choose just enough for load + cover.",
                    };
                })(),
            };
        },
        formula: {
            equation: "V = L × W × T × (1 + wastage)",
            explanation:
                "Volume equals length multiplied by width multiplied by thickness. Add a wastage factor (typically 5–10 %) to account for spillage and over-excavation.",
        },
        examples: [
            { title: "Driveway slab 5×4×0.15 m, 5% wastage", inputs: { length: 5, width: 4, thickness: 0.15, wastage: 5 }, result: "3.150 m³" },
        ],
        faqs: [
            { q: "How much wastage should I add?", a: "Industry practice is 5 % for ready-mix concrete and up to 10 % for site-mixed concrete on uneven sub-grades." },
            { q: "What is 1 m³ of concrete in bags of cement?", a: "For an M20 mix (1:1.5:3) you need about 8 bags (50 kg) of cement per m³ of concrete." },
        ],
        relatedIds: ["cement-bag", "sand", "aggregate", "concrete-mix"],
        tags: ["concrete", "slab", "footing", "volume"],
        flags: { trending: true, popular: true, featured: true, newAdded: false },
    },
    {
        id: "cement-bag",
        slug: "cement-bag-calculator",
        title: "Cement Calculator",
        shortTitle: "Cement",
        category: "concrete-cement",
        icon: "Package",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Calculate the number of 50 kg cement bags needed for a given concrete volume and mix ratio.",
        longDescription:
            "Determine cement consumption (in 50 kg bags or kg) using the dry-volume method. Supports common nominal mixes (M5 to M25) used in residential and commercial construction. Works hand-in-hand with our Concrete Volume Calculator.",
        inputs: [
            { name: "volume", label: "Wet Concrete Volume", type: "number", unit: "m³", default: 1, min: 0, step: 0.1 },
            {
                name: "mix",
                label: "Mix Ratio",
                type: "select",
                default: "M20",
                options: [
                    { value: "M5", label: "M5 (1:5:10)", parts: [1, 5, 10] },
                    { value: "M7.5", label: "M7.5 (1:4:8)", parts: [1, 4, 8] },
                    { value: "M10", label: "M10 (1:3:6)", parts: [1, 3, 6] },
                    { value: "M15", label: "M15 (1:2:4)", parts: [1, 2, 4] },
                    { value: "M20", label: "M20 (1:1.5:3)", parts: [1, 1.5, 3] },
                    { value: "M25", label: "M25 (1:1:2)", parts: [1, 1, 2] },
                ],
            },
        ],
        compute: (v) => {
            const wet = num(v.volume);
            const dry = wet * 1.54; // dry volume factor
            const map = { M5: [1, 5, 10], "M7.5": [1, 4, 8], M10: [1, 3, 6], M15: [1, 2, 4], M20: [1, 1.5, 3], M25: [1, 1, 2] };
            const parts = map[v.mix] || map.M20;
            const sum = parts[0] + parts[1] + parts[2];
            const cementVol = (parts[0] / sum) * dry; // m³
            const cementKg = cementVol * 1440; // density of cement
            const bags = cementKg / 50;
            const sandVol = (parts[1] / sum) * dry;
            const aggVol = (parts[2] / sum) * dry;
            return {
                primary: { label: "Cement Bags Required (50 kg)", value: round(bags, 1), unit: "bags" },
                breakdown: [
                    { label: "Cement (kg)", value: round(cementKg, 0), unit: "kg" },
                    { label: "Cement (m³)", value: round(cementVol, 3), unit: "m³" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Aggregate", value: round(aggVol, 3), unit: "m³" },
                ],
            };
        },
        formula: {
            equation: "Cement bags = (1.54 × V × ratio₁ / Σ ratio) × 1440 / 50",
            explanation:
                "Wet volume is multiplied by 1.54 (dry-volume factor). The cement portion of the dry volume is converted to mass using cement density 1440 kg/m³ and divided by the bag weight 50 kg.",
        },
        examples: [
            { title: "1 m³ of M20 concrete", inputs: { volume: 1, mix: "M20" }, result: "≈ 8 bags" },
        ],
        faqs: [
            { q: "Why multiply by 1.54?", a: "Wet concrete shrinks when it dries because voids fill with water. Multiplying by 1.54 yields the dry volume of materials needed." },
            { q: "Is a 50 kg bag standard worldwide?", a: "Yes — 50 kg / 110 lb is the standard Portland cement bag in most countries; the USA also uses 94 lb bags (~42.6 kg)." },
        ],
        relatedIds: ["concrete-volume", "sand", "aggregate", "concrete-mix"],
        tags: ["cement", "bags", "mix"],
        flags: { trending: true, popular: true, featured: false, newAdded: false },
    },
    {
        id: "concrete-calculator",
        slug: "concrete-calculator",
        title: "Concrete Calculator",
        shortTitle: "Concrete (All-in-one)",
        category: "concrete-cement",
        icon: "BoundingBox",
        iconColor: "text-stone-700 dark:text-stone-300",
        iconBg: "bg-stone-100 dark:bg-stone-800/60",
        description: "All-in-one concrete calc: volume + cement bags + sand + aggregate + water for any rectangular pour.",
        longDescription:
            "Single tool to size a rectangular pour and its full materials BOQ in one step. Pick a mix, enter dimensions, and get concrete volume, cement bags, sand, aggregate and water — using the standard 1.54 dry-volume factor and a 0.5 water-cement ratio.",
        inputs: [
            { name: "length", label: "Length", type: "number", unit: "m", default: 5, min: 0, step: 0.01 },
            { name: "width", label: "Width", type: "number", unit: "m", default: 4, min: 0, step: 0.01 },
            { name: "thickness", label: "Thickness / Depth", type: "number", unit: "m", default: 0.15, min: 0, step: 0.01 },
            {
                name: "mix",
                label: "Mix Ratio",
                type: "select",
                default: "M20",
                options: [
                    { value: "M5", label: "M5 (1:5:10)" },
                    { value: "M7.5", label: "M7.5 (1:4:8)" },
                    { value: "M10", label: "M10 (1:3:6)" },
                    { value: "M15", label: "M15 (1:2:4)" },
                    { value: "M20", label: "M20 (1:1.5:3)" },
                    { value: "M25", label: "M25 (1:1:2)" },
                ],
            },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 25, step: 0.5 },
        ],
        compute: (v) => {
            const map = { M5: [1, 5, 10], "M7.5": [1, 4, 8], M10: [1, 3, 6], M15: [1, 2, 4], M20: [1, 1.5, 3], M25: [1, 1, 2] };
            const parts = map[v.mix] || map.M20;
            const sum = parts[0] + parts[1] + parts[2];
            const L = num(v.length), W = num(v.width), T = num(v.thickness);
            const wet = L * W * T;
            const total = wet * (1 + num(v.wastage) / 100);
            const dry = total * 1.54;
            const cementVol = (parts[0] / sum) * dry;
            const sandVol = (parts[1] / sum) * dry;
            const aggVol = (parts[2] / sum) * dry;
            const cementKg = cementVol * 1440;
            const bags = cementKg / 50;
            const waterL = cementKg * 0.5; // W/C ratio 0.5
            const massKg = total * 2400; // density of concrete
            return {
                primary: { label: "Concrete Volume (with wastage)", value: round(total, 3), unit: "m³" },
                breakdown: [
                    { label: "Cement Bags (50 kg)", value: round(bags, 1), unit: "bags" },
                    { label: "Cement", value: round(cementKg, 0), unit: "kg" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Aggregate", value: round(aggVol, 3), unit: "m³" },
                    { label: "Water", value: round(waterL, 0), unit: "L" },
                    { label: "Cubic Feet", value: round(total * 35.3147, 2), unit: "ft³" },
                    { label: "Estimated Mass", value: round(massKg, 0), unit: "kg" },
                ],
            };
        },
        formula: {
            equation: "V_wet = L × W × T × (1+w);  V_dry = 1.54 × V_wet;  Materials = V_dry × ratio_i / Σ ratio",
            explanation:
                "Multiply dimensions for wet volume, scale by 1.54 for dry volume, then split into cement / sand / aggregate by your mix ratio. Cement mass uses density 1440 kg/m³.",
            steps: [
                "Compute wet volume: L × W × T.",
                "Apply wastage: V_wet × (1 + wastage%).",
                "Scale to dry volume: × 1.54.",
                "Split by mix ratio into cement, sand, aggregate.",
                "Convert cement volume to mass × 1440 kg/m³, then to 50-kg bags.",
                "Water = cement mass × 0.50 (W/C ratio).",
            ],
        },
        examples: [
            { title: "5 × 4 × 0.15 m M20 slab, 5% wastage", inputs: {}, result: "3.15 m³ → ≈25 bags + 1.32 m³ sand + 2.65 m³ aggregate + 631 L water" },
        ],
        faqs: [
            { q: "Why 1.54 dry-volume factor?", a: "Wet concrete contains water that fills voids. When dried, the volume shrinks. Multiplying by 1.54 gives the dry materials needed to yield the wet pour." },
            { q: "What water-cement ratio should I use?", a: "0.45–0.55 for general structural concrete. Lower W/C → higher strength but harder to place. We use 0.5 as a sensible default." },
            { q: "How does this differ from the Concrete Volume Calculator?", a: "Concrete Volume only outputs cubic metres. This tool also breaks the volume into materials — cement bags, sand, aggregate and water — saving the second-tool step." },
        ],
        relatedIds: ["concrete-volume", "cement-bag", "concrete-slab", "ready-mix-concrete", "cement-sand-aggregate-ratio"],
        tags: ["concrete", "all-in-one", "boq", "mix"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "ready-mix-concrete",
        slug: "ready-mix-concrete-calculator",
        title: "Ready Mix Concrete Calculator",
        shortTitle: "Ready Mix",
        category: "concrete-cement",
        icon: "Truck",
        iconColor: "text-blue-700 dark:text-blue-300",
        iconBg: "bg-blue-100 dark:bg-blue-950/40",
        description: "Truck loads, total cost and weight for a ready-mix concrete (RMC) order.",
        longDescription:
            "Plan a ready-mix concrete order: enter pour volume, mix grade and your supplier's per-m³ price. Returns total RMC cost, number of truck loads (default 6 m³ / load) and a wastage allowance.",
        inputs: [
            { name: "volume", label: "Concrete Volume Required", type: "number", unit: "m³", default: 10, min: 0, step: 0.1 },
            {
                name: "grade",
                label: "Mix Grade",
                type: "select",
                default: "M25",
                options: [
                    { value: "M15", label: "M15 — pathways, mass concrete" },
                    { value: "M20", label: "M20 — slabs, footings (residential)" },
                    { value: "M25", label: "M25 — RCC slabs, beams, columns" },
                    { value: "M30", label: "M30 — high-rise structures" },
                    { value: "M35", label: "M35 — heavy commercial" },
                    { value: "M40", label: "M40 — bridges, marine" },
                ],
            },
            { name: "pricePerM3", label: "Price per m³", type: "number", unit: "/m³", default: 130, min: 0, step: 1 },
            { name: "truckCapacity", label: "Truck Capacity", type: "number", unit: "m³/truck", default: 6, min: 1, step: 0.5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 0.5 },
        ],
        compute: (v) => {
            const cur = "";
            const order = num(v.volume) * (1 + num(v.wastage) / 100);
            const trucks = num(v.truckCapacity) > 0 ? Math.ceil(safeDiv(order, num(v.truckCapacity))) : 0;
            const truckLoads = Math.ceil(trucks);
            const cost = order * num(v.pricePerM3);
            const massKg = order * 2400;
            return {
                primary: { label: "Total Order Cost (with wastage)", value: round(cost, 0), unit: cur , money: true },
                breakdown: [
                    { label: "Order Volume", value: round(order, 2), unit: "m³" },
                    { label: "Truck Loads", value: truckLoads, unit: "\u00d7 " + v.truckCapacity + " m\u00b3" },
                    { label: "Exact Trucks Needed", value: round(trucks, 2), unit: "" },
                    { label: "Cost per Truck", value: round(num(v.truckCapacity) * num(v.pricePerM3), 0), unit: cur },
                    { label: "Concrete Mass", value: round(massKg / 1000, 2), unit: "tonnes" },
                    { label: "Cubic Yards", value: round(order * 1.30795, 2), unit: "yd³" },
                ],
                notes:
                    truckLoads * num(v.truckCapacity) - order > num(v.truckCapacity) / 2
                        ? "You'll have over half a truckload of leftover capacity — consider negotiating a part-load or splitting the pour."
                        : null,
            };
        },
        formula: {
            equation: "Order = V × (1+wastage);  Trucks = ⌈Order ÷ Truck Cap⌉;  Cost = Order × price",
            explanation:
                "Add a wastage allowance to your design volume, divide by truck capacity (typically 6 m³ in many regions, 8 m³ in the US, 7 m³ EU), and multiply by your supplier's per-m³ price.",
            steps: [
                "Multiply pour volume by (1 + wastage%) to get order volume.",
                "Divide by truck capacity to get exact trucks; round up.",
                "Multiply order volume by per-m³ price for total cost.",
            ],
        },
        examples: [
            { title: "10 m³ M25 @ $130, 6 m³ trucks, 5% wastage", inputs: {}, result: "1,365 · 2 trucks · 25.2 t" },
        ],
        faqs: [
            { q: "What's typical wastage on RMC orders?", a: "5% for well-prepared sites with experienced crew; up to 10% for awkward pours or first-time crews." },
            { q: "How do I avoid paying for unused capacity?", a: "Most suppliers charge for the full truck. Plan multiple pours together so each truck arrives full, or pre-negotiate a part-load surcharge." },
            { q: "Why does grade affect price?", a: "Higher grades (M30+) require more cement and quality control — typically 10–25% pricier per m³ than M20." },
        ],
        relatedIds: ["concrete-calculator", "concrete-volume", "concrete-slab", "concrete-curing-time"],
        tags: ["ready mix", "rmc", "truck", "delivery"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "concrete-slab",
        slug: "concrete-slab-calculator",
        title: "Concrete Slab Calculator",
        shortTitle: "Slab",
        category: "concrete-cement",
        icon: "Square",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Volume, cement, sand, aggregate and steel for a rectangular RCC slab.",
        longDescription:
            "Optimised for floor and roof slab pours: enter slab dimensions and get the full BOQ — concrete volume, cement bags, sand, aggregate plus a 1% steel reinforcement estimate.",
        inputs: [
            { name: "length", label: "Slab Length", type: "number", unit: "m", default: 6, min: 0, step: 0.05 },
            { name: "width", label: "Slab Width", type: "number", unit: "m", default: 4, min: 0, step: 0.05 },
            { name: "thickness", label: "Slab Thickness", type: "number", unit: "mm", default: 150, min: 50, max: 400, step: 5 },
            {
                name: "mix",
                label: "Mix Grade",
                type: "select",
                default: "M20",
                options: [
                    { value: "M20", label: "M20 — residential floor / roof" },
                    { value: "M25", label: "M25 — commercial floor" },
                    { value: "M30", label: "M30 — high-rise floor" },
                ],
            },
            { name: "steelPct", label: "Steel %", type: "number", unit: "%", default: 1.0, min: 0, max: 5, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 0.5 },
        ],
        compute: (v) => {
            const ratios = { M20: [1, 1.5, 3], M25: [1, 1, 2], M30: [1, 0.75, 1.5] };
            const parts = ratios[v.mix] || ratios.M20;
            const sum = parts[0] + parts[1] + parts[2];
            const L = num(v.length), W = num(v.width), T = num(v.thickness) / 1000;
            const wet = L * W * T;
            const totalVol = wet * (1 + num(v.wastage) / 100);
            const dry = totalVol * 1.54;
            const cementVol = (parts[0] / sum) * dry;
            const cementKg = cementVol * 1440;
            const bags = cementKg / 50;
            const sandVol = (parts[1] / sum) * dry;
            const aggVol = (parts[2] / sum) * dry;
            const steelKg = totalVol * (num(v.steelPct) / 100) * 7850;
            return {
                primary: { label: "Slab Concrete Volume", value: round(totalVol, 3), unit: "m³" },
                breakdown: [
                    { label: "Slab Area", value: round(L * W, 2), unit: "m²" },
                    { label: "Cement Bags", value: round(bags, 1), unit: "bags" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Aggregate", value: round(aggVol, 3), unit: "m³" },
                    { label: "Steel (" + v.steelPct + "%)", value: round(steelKg, 0), unit: "kg" },
                    { label: "Cubic Feet", value: round(totalVol * 35.3147, 2), unit: "ft³" },
                ],
            };
        },
        formula: {
            equation: "V = L × W × T;  Steel ≈ V × steel% × 7850 kg/m³",
            explanation:
                "For a typical residential slab use 150 mm thickness and 1% steel; commercial/roof slabs often need 200 mm and 1.2–1.5% steel.",
            steps: [
                "Compute slab volume from L × W × thickness.",
                "Apply wastage and 1.54 dry-volume factor.",
                "Split into cement / sand / aggregate by mix ratio.",
                "Estimate steel: V × steel% × 7850 (steel density).",
            ],
        },
        examples: [
            { title: "6 × 4 × 150 mm M20 slab, 1% steel", inputs: {}, result: "3.78 m³ → 30 bags · 0.95 m³ sand · 1.89 m³ aggregate · 297 kg steel" },
        ],
        faqs: [
            { q: "Recommended slab thickness?", a: "Residential floor: 100–125 mm; roof: 125–150 mm; commercial floor: 150–200 mm; basement: 200–250 mm." },
            { q: "How is the 1% steel estimate derived?", a: "Standard residential RCC slabs use roughly 80–100 kg of steel per m³ of concrete (≈1% by volume)." },
        ],
        relatedIds: ["concrete-calculator", "concrete-volume", "footing-concrete", "beam-concrete", "column-concrete"],
        tags: ["slab", "concrete", "rcc"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "footing-concrete",
        slug: "footing-concrete-calculator",
        title: "Footing Concrete Calculator",
        shortTitle: "Footing",
        category: "concrete-cement",
        icon: "Anchor",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Concrete + excavation + steel for isolated, strip or combined footings.",
        longDescription:
            "Computes per-footing volume, total volume across multiple footings, materials breakdown plus excavation volume (with a 200 mm working space allowance).",
        inputs: [
            { name: "length", label: "Footing Length", type: "number", unit: "m", default: 1.5, min: 0, step: 0.05 },
            { name: "width", label: "Footing Width", type: "number", unit: "m", default: 1.5, min: 0, step: 0.05 },
            { name: "depth", label: "Footing Depth", type: "number", unit: "m", default: 0.4, min: 0, step: 0.05 },
            { name: "qty", label: "Number of Footings", type: "number", default: 10, min: 1, step: 1 },
            {
                name: "mix",
                label: "Mix Grade",
                type: "select",
                default: "M25",
                options: [
                    { value: "M20", label: "M20" },
                    { value: "M25", label: "M25 (standard for footings)" },
                    { value: "M30", label: "M30" },
                ],
            },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 0.5 },
        ],
        compute: (v) => {
            const ratios = { M20: [1, 1.5, 3], M25: [1, 1, 2], M30: [1, 0.75, 1.5] };
            const parts = ratios[v.mix] || ratios.M25;
            const sum = parts[0] + parts[1] + parts[2];
            const perVol = num(v.length) * num(v.width) * num(v.depth);
            const totalVol = perVol * num(v.qty) * (1 + num(v.wastage) / 100);
            const dry = totalVol * 1.54;
            const cementKg = (parts[0] / sum) * dry * 1440;
            const bags = cementKg / 50;
            // Excavation = footing dimensions + 200 mm working space all around + 100 mm pcc bedding
            const exL = num(v.length) + 0.4;
            const exW = num(v.width) + 0.4;
            const exD = num(v.depth) + 0.1;
            const exVol = exL * exW * exD * num(v.qty);
            return {
                primary: { label: "Total Footing Concrete", value: round(totalVol, 2), unit: "m³" },
                breakdown: [
                    { label: "Per-footing Volume", value: round(perVol, 3), unit: "m³" },
                    { label: "Cement Bags", value: round(bags, 1), unit: "bags" },
                    { label: "Sand", value: round((parts[1] / sum) * dry, 2), unit: "m³" },
                    { label: "Aggregate", value: round((parts[2] / sum) * dry, 2), unit: "m³" },
                    { label: "Excavation Volume", value: round(exVol, 2), unit: "m³" },
                    { label: "PCC Bedding (75 mm)", value: round(num(v.length) * num(v.width) * 0.075 * num(v.qty), 2), unit: "m³" },
                ],
            };
        },
        formula: {
            equation: "V = L × W × D × N × (1+w);  V_excav = (L+0.4) × (W+0.4) × (D+0.1) × N",
            explanation:
                "Includes a 200 mm working space on all sides for shuttering and 100 mm extra depth for PCC bedding.",
            steps: [
                "Per-footing volume = L × W × D.",
                "Total = per-footing × number of footings × wastage factor.",
                "Excavation adds a 200 mm working margin and 100 mm bedding depth.",
                "Apply 1.54 dry factor and split by mix ratio.",
            ],
        },
        examples: [
            { title: "10 footings @ 1.5×1.5×0.4 m, M25", inputs: {}, result: "9.45 m³ concrete + 16.34 m³ excavation" },
        ],
        faqs: [
            { q: "Why M25 for footings?", a: "Footings carry concentrated loads. M25 offers a good balance of strength and cost; use M30 in aggressive soils or high-rise buildings." },
            { q: "Should I include PCC?", a: "Yes — most footings have a 75–100 mm PCC layer (M10) below the structural footing for level surface and protection. We list it separately." },
        ],
        relatedIds: ["concrete-slab", "column-concrete", "excavation", "concrete-calculator"],
        tags: ["footing", "foundation", "rcc"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "column-concrete",
        slug: "column-concrete-calculator",
        title: "Column Concrete Calculator",
        shortTitle: "Column",
        category: "concrete-cement",
        icon: "Building",
        iconColor: "text-zinc-700 dark:text-zinc-300",
        iconBg: "bg-zinc-100 dark:bg-zinc-800/60",
        description: "Concrete + steel for rectangular or circular RCC columns.",
        longDescription:
            "Compute volume and material BOQ for any number of identical columns. Supports rectangular and circular shapes and a configurable steel percentage (typically 1–4%).",
        inputs: [
            {
                name: "shape",
                label: "Column Shape",
                type: "select",
                default: "rect",
                options: [
                    { value: "rect", label: "Rectangular" },
                    { value: "circ", label: "Circular" },
                ],
            },
            { name: "dim1", label: "Width / Diameter", type: "number", unit: "mm", default: 300, min: 0, step: 5 },
            { name: "dim2", label: "Depth (rectangular only)", type: "number", unit: "mm", default: 450, min: 0, step: 5 },
            { name: "height", label: "Column Height", type: "number", unit: "m", default: 3, min: 0, step: 0.05 },
            { name: "qty", label: "Number of Columns", type: "number", default: 12, min: 1, step: 1 },
            {
                name: "mix",
                label: "Mix Grade",
                type: "select",
                default: "M25",
                options: [
                    { value: "M20", label: "M20" },
                    { value: "M25", label: "M25 (residential)" },
                    { value: "M30", label: "M30 (commercial)" },
                    { value: "M35", label: "M35 (high-rise)" },
                ],
            },
            { name: "steelPct", label: "Steel %", type: "number", unit: "%", default: 1.5, min: 0.8, max: 6, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 0.5 },
        ],
        compute: (v) => {
            const ratios = { M20: [1, 1.5, 3], M25: [1, 1, 2], M30: [1, 0.75, 1.5], M35: [1, 0.6, 1.2] };
            const parts = ratios[v.mix] || ratios.M25;
            const sum = parts[0] + parts[1] + parts[2];
            let perVol;
            if (v.shape === "circ") {
                const r = num(v.dim1) / 1000 / 2;
                perVol = Math.PI * r * r * num(v.height);
            } else {
                perVol = (num(v.dim1) / 1000) * (num(v.dim2) / 1000) * num(v.height);
            }
            const totalVol = perVol * num(v.qty) * (1 + num(v.wastage) / 100);
            const dry = totalVol * 1.54;
            const cementKg = (parts[0] / sum) * dry * 1440;
            const bags = cementKg / 50;
            const steelKg = totalVol * (num(v.steelPct) / 100) * 7850;
            return {
                primary: { label: "Total Column Concrete", value: round(totalVol, 2), unit: "m³" },
                breakdown: [
                    { label: "Per-column Volume", value: round(perVol, 3), unit: "m³" },
                    { label: "Cement Bags", value: round(bags, 1), unit: "bags" },
                    { label: "Sand", value: round((parts[1] / sum) * dry, 2), unit: "m³" },
                    { label: "Aggregate", value: round((parts[2] / sum) * dry, 2), unit: "m³" },
                    { label: "Steel (" + v.steelPct + "%)", value: round(steelKg, 0), unit: "kg" },
                    { label: "Steel per Column", value: round(safeDiv(steelKg, Math.max(num(v.qty), 1)), 1), unit: "kg" },
                ],
            };
        },
        formula: {
            equation: "Rect: V = b × d × h;  Circ: V = π × r² × h;  Steel = V × steel% × 7850",
            explanation:
                "Rectangular columns use width × depth × height; circular columns use πr²h. Steel is computed by volume percentage; 1.5% is typical for residential, 2–3% for high-rise.",
            steps: [
                "Compute per-column volume by shape.",
                "Multiply by quantity and wastage factor.",
                "Apply 1.54 dry factor and split by mix ratio.",
                "Steel = total volume × steel% × 7850 kg/m³.",
            ],
        },
        examples: [
            { title: "12 × 300×450×3000 mm M25, 1.5%", inputs: {}, result: "5.10 m³ · 41 bags · 60 kg steel/column" },
            { title: "8 × 450 mm dia × 4 m M30, 2%", inputs: { shape: "circ", dim1: 450, height: 4, qty: 8, mix: "M30", steelPct: 2 }, result: "5.34 m³ · 838 kg steel" },
        ],
        faqs: [
            { q: "Why is column steel % so much higher than slab?", a: "Columns carry axial loads and resist buckling — they need 1.5–4% steel; slabs (mostly bending) need only 0.5–1%." },
            { q: "Rectangular vs circular?", a: "Circular columns offer equal strength in all directions and look cleaner; rectangular columns hide easily in walls and are simpler to shutter." },
        ],
        relatedIds: ["beam-concrete", "footing-concrete", "concrete-slab", "column-load"],
        tags: ["column", "rcc", "vertical"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "beam-concrete",
        slug: "beam-concrete-calculator",
        title: "Beam Concrete Calculator",
        shortTitle: "Beam",
        category: "concrete-cement",
        icon: "LineSegment",
        iconColor: "text-rose-700 dark:text-rose-300",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Concrete + steel for rectangular RCC beams (T-beams approximated).",
        longDescription:
            "Calculate concrete volume, materials and reinforcement for one or more identical RCC beams. Default 1.8% steel matches typical practice for residential beams.",
        inputs: [
            { name: "span", label: "Beam Span", type: "number", unit: "m", default: 5, min: 0, step: 0.05 },
            { name: "width", label: "Beam Width", type: "number", unit: "mm", default: 230, min: 0, step: 5 },
            { name: "depth", label: "Beam Depth", type: "number", unit: "mm", default: 450, min: 0, step: 5 },
            { name: "qty", label: "Number of Beams", type: "number", default: 8, min: 1, step: 1 },
            {
                name: "mix",
                label: "Mix Grade",
                type: "select",
                default: "M25",
                options: [
                    { value: "M20", label: "M20" },
                    { value: "M25", label: "M25 (standard)" },
                    { value: "M30", label: "M30" },
                ],
            },
            { name: "steelPct", label: "Steel %", type: "number", unit: "%", default: 1.8, min: 0.5, max: 6, step: 0.1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 0.5 },
        ],
        compute: (v) => {
            const ratios = { M20: [1, 1.5, 3], M25: [1, 1, 2], M30: [1, 0.75, 1.5] };
            const parts = ratios[v.mix] || ratios.M25;
            const sum = parts[0] + parts[1] + parts[2];
            const perVol = num(v.span) * (num(v.width) / 1000) * (num(v.depth) / 1000);
            const totalVol = perVol * num(v.qty) * (1 + num(v.wastage) / 100);
            const dry = totalVol * 1.54;
            const cementKg = (parts[0] / sum) * dry * 1440;
            const bags = cementKg / 50;
            const steelKg = totalVol * (num(v.steelPct) / 100) * 7850;
            return {
                primary: { label: "Total Beam Concrete", value: round(totalVol, 2), unit: "m³" },
                breakdown: [
                    { label: "Per-beam Volume", value: round(perVol, 3), unit: "m³" },
                    { label: "Cement Bags", value: round(bags, 1), unit: "bags" },
                    { label: "Sand", value: round((parts[1] / sum) * dry, 2), unit: "m³" },
                    { label: "Aggregate", value: round((parts[2] / sum) * dry, 2), unit: "m³" },
                    { label: "Steel (" + v.steelPct + "%)", value: round(steelKg, 0), unit: "kg" },
                    { label: "Steel per Beam", value: round(safeDiv(steelKg, Math.max(num(v.qty), 1)), 1), unit: "kg" },
                ],
            };
        },
        formula: {
            equation: "V = span × b × d × N × (1 + wastage);  Steel = V × steel% × 7850",
            explanation:
                "Beams are designed for bending — typical width 200–300 mm, depth = span/12 (≈400–600 mm for 5–7 m spans).",
            steps: [
                "Compute per-beam volume = span × width × depth.",
                "Multiply by quantity and wastage factor.",
                "Apply 1.54 dry factor and split by mix ratio.",
                "Steel = volume × steel% × 7850 kg/m³.",
            ],
        },
        examples: [
            { title: "8 × 5 m × 230 × 450 mm M25, 1.8%", inputs: {}, result: "4.35 m³ · 35 bags · 76 kg steel/beam" },
        ],
        faqs: [
            { q: "Beam depth rule of thumb?", a: "Span / 12 for simply-supported, span / 15 for continuous. A 5 m span needs ~400–450 mm depth." },
            { q: "Should I add stirrup steel separately?", a: "The 1.8% default already includes longitudinal + stirrups. For exact BBS, use our Bar Bending Schedule calculator." },
        ],
        relatedIds: ["column-concrete", "concrete-slab", "beam-load", "bbs"],
        tags: ["beam", "rcc", "horizontal"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "cement-sand-aggregate-ratio",
        slug: "cement-sand-aggregate-ratio-calculator",
        title: "Cement Sand Aggregate Ratio Calculator",
        shortTitle: "CSA Ratio",
        category: "concrete-cement",
        icon: "Faders",
        iconColor: "text-indigo-700 dark:text-indigo-300",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Custom mix ratio → exact cement, sand & aggregate quantities for any volume.",
        longDescription:
            "Enter any custom cement-sand-aggregate ratio (or pick a standard nominal mix) and a wet volume — get exact materials in m³ and kg. Useful when working with non-standard or PCC mixes.",
        inputs: [
            { name: "volume", label: "Wet Concrete Volume", type: "number", unit: "m³", default: 1, min: 0, step: 0.01 },
            { name: "cement", label: "Cement Part", type: "number", default: 1, min: 0, step: 0.5 },
            { name: "sand", label: "Sand Part", type: "number", default: 1.5, min: 0, step: 0.5 },
            { name: "aggregate", label: "Aggregate Part", type: "number", default: 3, min: 0, step: 0.5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 0.5 },
        ],
        compute: (v) => {
            const c = num(v.cement), s = num(v.sand), a = num(v.aggregate);
            const sum = c + s + a;
            const total = num(v.volume) * (1 + num(v.wastage) / 100);
            const dry = total * 1.54;
            const cementVol = (c / sum) * dry;
            const sandVol = (s / sum) * dry;
            const aggVol = (a / sum) * dry;
            const cementKg = cementVol * 1440;
            const bags = cementKg / 50;
            return {
                primary: { label: "Cement Bags Required", value: round(bags, 1), unit: "bags" },
                breakdown: [
                    { label: "Mix Ratio", value: `1 : ${round(s / c, 2)} : ${round(a / c, 2)}`, unit: "" },
                    { label: "Total Wet Volume", value: round(total, 3), unit: "m³" },
                    { label: "Cement (kg)", value: round(cementKg, 0), unit: "kg" },
                    { label: "Sand", value: round(sandVol, 3), unit: "m³" },
                    { label: "Aggregate", value: round(aggVol, 3), unit: "m³" },
                    { label: "Sand (kg)", value: round(sandVol * 1600, 0), unit: "kg" },
                    { label: "Aggregate (kg)", value: round(aggVol * 1500, 0), unit: "kg" },
                ],
            };
        },
        formula: {
            equation: "Material_i = (part_i ÷ Σ parts) × 1.54 × V_wet",
            explanation:
                "Common mixes: M5 (1:5:10) · M7.5 (1:4:8) · M10 (1:3:6) · M15 (1:2:4) · M20 (1:1.5:3) · M25 (1:1:2) · M30 (1:0.75:1.5).",
            steps: [
                "Sum the parts (cement + sand + aggregate).",
                "Apply wastage and the 1.54 dry-volume factor to get total dry volume.",
                "Each material's volume = (its part / sum) × dry volume.",
                "Convert cement m³ to kg × 1440, then to 50-kg bags.",
            ],
        },
        examples: [
            { title: "1 m³ of 1:1.5:3 (M20)", inputs: {}, result: "≈ 8 bags + 0.42 m³ sand + 0.84 m³ aggregate" },
            { title: "0.5 m³ of 1:4:8 (M7.5)", inputs: { volume: 0.5, cement: 1, sand: 4, aggregate: 8 }, result: "≈ 1.3 bags + 0.32 m³ sand + 0.65 m³ aggregate" },
        ],
        faqs: [
            { q: "Why use 1:4:8 vs 1:1.5:3?", a: "Lean mixes (1:4:8, 1:5:10) save cement for non-structural applications like PCC, blinding and mass concrete. Structural concrete needs richer mixes." },
            { q: "Volume vs mass batching?", a: "Site work is mostly volumetric. For high-grade concrete, weight-batching produces more consistent strength." },
        ],
        relatedIds: ["concrete-calculator", "cement-bag", "sand", "aggregate", "concrete-volume"],
        tags: ["mix ratio", "csa", "cement sand aggregate", "boq"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "concrete-curing-time",
        slug: "concrete-curing-time-calculator",
        title: "Concrete Curing Time Calculator",
        shortTitle: "Curing Time",
        category: "concrete-cement",
        icon: "HourglassHigh",
        iconColor: "text-cyan-700 dark:text-cyan-300",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Recommended wet curing duration based on cement type, ambient temperature & target strength.",
        longDescription:
            "Estimates initial / final setting time, recommended wet curing duration (per IS 456 / ACI 308) and the time to reach a chosen percentage of 28-day strength. Adjusts for ambient temperature using a simplified maturity-method approximation.",
        inputs: [
            {
                name: "cementType",
                label: "Cement Type",
                type: "select",
                default: "OPC",
                options: [
                    { value: "OPC", label: "OPC (Ordinary Portland)" },
                    { value: "PPC", label: "PPC (Pozzolanic)" },
                    { value: "PSC", label: "PSC (Slag-blended)" },
                    { value: "RHC", label: "Rapid-Hardening" },
                    { value: "SRC", label: "Sulphate-Resistant" },
                ],
            },
            { name: "ambientTemp", label: "Average Ambient Temperature", type: "number", unit: "°C", default: 25, min: -5, max: 50, step: 1 },
            { name: "targetStrength", label: "Target % of 28-day strength", type: "number", unit: "%", default: 100, min: 30, max: 100, step: 5 },
        ],
        compute: (v) => {
            const types = {
                OPC: { initial: 30, final: 600, minCure: 7, idealCure: 14 },
                PPC: { initial: 30, final: 600, minCure: 10, idealCure: 14 },
                PSC: { initial: 30, final: 600, minCure: 10, idealCure: 14 },
                RHC: { initial: 30, final: 600, minCure: 5, idealCure: 7 },
                SRC: { initial: 30, final: 600, minCure: 14, idealCure: 21 },
            };
            const t = types[v.cementType] || types.OPC;
            const T = num(v.ambientTemp);
            // Simplified maturity factor relative to 20°C (Saul's law-style)
            // factor = (T+10)/30, clamped
            const factor = Math.max(0.3, Math.min(2.0, (T + 10) / 30));
            const target = num(v.targetStrength);
            // Reference: at 20°C, 100% strength reached in 28 days; 70% at 7 days; 90% at 14 days
            // Empirical curve: t_days(%S) = 28 × (S/100)^2.2  (rough power-law fit)
            const refDays = 28 * Math.pow(target / 100, 2.2);
            const adjustedDays = refDays / factor;
            const minCureAdj = Math.max(3, Math.ceil(t.minCure / factor));
            const idealCureAdj = Math.max(5, Math.ceil(t.idealCure / factor));
            const note =
                T < 5
                    ? "Cold-weather concreting — temperatures below 5 °C dramatically slow curing. Use admixtures, insulation or heated enclosures."
                    : T > 35
                      ? "Hot-weather concreting — protect from rapid moisture loss with continuous wet curing or curing compounds."
                      : "Curing within recommended temperature band.";
            return {
                primary: { label: "Time to reach " + target + "% strength", value: round(adjustedDays, 1), unit: "days" },
                breakdown: [
                    { label: "Initial Setting Time", value: t.initial, unit: "min" },
                    { label: "Final Setting Time", value: t.final, unit: "min" },
                    { label: "Minimum Wet Curing", value: minCureAdj, unit: "days" },
                    { label: "Recommended Wet Curing", value: idealCureAdj, unit: "days" },
                    { label: "Maturity Factor (vs 20 °C)", value: round(factor, 2), unit: "" },
                    { label: "70% Strength Reached In", value: round(7 / factor, 1), unit: "days" },
                    { label: "90% Strength Reached In", value: round(14 / factor, 1), unit: "days" },
                ],
                notes: note,
            };
        },
        formula: {
            equation: "MaturityFactor = max(0.3, (T+10)/30);  t_actual = t_20°C / MaturityFactor",
            explanation:
                "Higher temperatures accelerate hydration; lower temperatures slow it down. Below 5 °C concrete must be protected with insulation, heated enclosures or accelerators.",
            steps: [
                "Pick cement type → look up initial/final setting times and minimum curing days.",
                "Compute maturity factor relative to 20 °C reference temperature.",
                "Adjust the standard 28-day curve by the inverse of the maturity factor.",
                "Recommend a minimum and ideal wet curing duration for that cement.",
            ],
        },
        examples: [
            { title: "OPC at 25 °C, 100% target", inputs: {}, result: "≈ 24 days · min cure 6 d, ideal 12 d" },
            { title: "PPC at 10 °C, 90% target", inputs: { cementType: "PPC", ambientTemp: 10, targetStrength: 90 }, result: "≈ 33 days" },
        ],
        faqs: [
            { q: "Why does PPC need longer curing than OPC?", a: "Pozzolanic cements gain strength more slowly because the fly-ash reaction (with calcium hydroxide) takes longer than C3S hydration." },
            { q: "Can concrete be cured under water?", a: "Yes — submerged and even pondded concrete cures perfectly. The constant water supply is ideal as long as temperature stays above 5 °C." },
            { q: "Is steam curing different?", a: "Steam curing accelerates strength gain dramatically — used in precast yards. Equivalent maturity factors can exceed 3-4×." },
        ],
        relatedIds: ["concrete-calculator", "cement-bag", "ready-mix-concrete", "concrete-slab"],
        tags: ["curing", "time", "strength", "maturity"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
