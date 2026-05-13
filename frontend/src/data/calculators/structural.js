/* eslint-disable no-unused-vars */
import { round, num, safeDiv, clamp } from "./_helpers";

export const structuralCalculators = [
    {
        id: "steel-weight",
        slug: "steel-weight-calculator",
        title: "Steel Weight Calculator",
        shortTitle: "Steel Weight",
        category: "structural",
        icon: "Plugs",
        iconColor: "text-slate-700 dark:text-slate-300",
        iconBg: "bg-slate-100 dark:bg-slate-800/60",
        description: "Unit weight of round bars (rebar) using d²/162 formula.",
        longDescription: "Calculate the weight of TMT / mild-steel reinforcement bars per metre and total weight for a given length.",
        inputs: [
            { name: "diameter", label: "Bar Diameter", type: "number", unit: "mm", default: 12, min: 0, step: 1 },
            { name: "length", label: "Total Length", type: "number", unit: "m", default: 100, min: 0, step: 1 },
            { name: "qty", label: "Number of Bars", type: "number", default: 1, min: 1, step: 1 },
        ],
        compute: (v) => {
            const d = num(v.diameter);
            const perM = (d * d) / 162; // kg/m
            const total = perM * num(v.length) * num(v.qty);
            return {
                primary: { label: "Total Weight", value: round(total, 2), unit: "kg" },
                breakdown: [
                    { label: "Weight per Metre", value: round(perM, 3), unit: "kg/m" },
                    { label: "Length × Qty", value: round(num(v.length) * num(v.qty), 1), unit: "m" },
                    { label: "Tonnes", value: round(total / 1000, 3), unit: "t" },
                ],
            };
        },
        formula: {
            equation: "W (kg/m) = d² / 162",
            explanation: "Where d is bar diameter in mm. Derived from steel density 7850 kg/m³ × cross-section area.",
        },
        examples: [{ title: "100 m of 12 mm bar", inputs: {}, result: "≈ 88.9 kg" }],
        faqs: [
            { q: "Is d²/162 universal?", a: "Yes — for round mild-steel bars; deformed TMT bars follow the same nominal mass per IS 1786 / ASTM A615." },
        ],
        relatedIds: ["beam-load", "column-load", "cement-bag"],
        tags: ["steel", "rebar", "tmt"],
        flags: { trending: true, popular: true, featured: false, newAdded: false },
    },
    {
        id: "bbs",
        slug: "bbs-bar-bending-schedule",
        title: "Bar Bending Schedule (BBS)",
        shortTitle: "BBS",
        category: "structural",
        icon: "ListChecks",
        iconColor: "text-zinc-700 dark:text-zinc-300",
        iconBg: "bg-zinc-100 dark:bg-zinc-800/60",
        description: "Total cutting length and weight for a standard BBS row.",
        longDescription: "Calculate the cutting length of a single BBS row including hooks, bends and stirrup laps. Returns total weight.",
        inputs: [
            { name: "diameter", label: "Bar Diameter", type: "number", unit: "mm", default: 16, min: 0, step: 1 },
            { name: "straightLength", label: "Straight Length", type: "number", unit: "m", default: 4, min: 0, step: 0.01 },
            { name: "hooks", label: "Number of Hooks (9d each)", type: "number", default: 2, min: 0, step: 1 },
            { name: "bends90", label: "90° Bends (deduct 2d)", type: "number", default: 0, min: 0, step: 1 },
            { name: "qty", label: "Quantity", type: "number", default: 10, min: 1, step: 1 },
        ],
        compute: (v) => {
            const d = num(v.diameter) / 1000; // m
            const cutL = num(v.straightLength) + num(v.hooks) * 9 * d - num(v.bends90) * 2 * d;
            const totalL = cutL * num(v.qty);
            const perM = (num(v.diameter) * num(v.diameter)) / 162;
            const weight = perM * totalL;
            return {
                primary: { label: "Total Weight", value: round(weight, 2), unit: "kg" },
                breakdown: [
                    { label: "Cutting Length / bar", value: round(cutL, 3), unit: "m" },
                    { label: "Total Length", value: round(totalL, 2), unit: "m" },
                    { label: "Weight / bar", value: round(perM * cutL, 3), unit: "kg" },
                ],
            };
        },
        formula: {
            equation: "Cut = L_straight + n_hook × 9d − n_bend × 2d",
            explanation: "Hooks add 9d (≈ 9 × diameter); each 90° bend deducts 2d for over-stretch.",
        },
        examples: [{ title: "16 mm × 4 m, 2 hooks, 10 nos", inputs: {}, result: "≈ 65 kg" }],
        faqs: [{ q: "What is 9d?", a: "Standard hook length is 9 × bar diameter per IS 2502 / ACI 315." }],
        relatedIds: ["steel-weight", "beam-load"],
        tags: ["bbs", "schedule", "rebar"],
        flags: { trending: false, popular: false, featured: false, newAdded: true },
    },
    {
        id: "beam-load",
        slug: "beam-load-calculator",
        title: "Simply-Supported Beam Calculator",
        shortTitle: "Beam Load",
        category: "civil",
        icon: "Ruler",
        iconColor: "text-slate-600 dark:text-slate-300",
        iconBg: "bg-slate-100 dark:bg-slate-800/60",
        description: "Maximum bending moment, shear and deflection for a UDL on a simply-supported beam.",
        longDescription: "For a simply-supported beam with uniformly distributed load, returns maximum bending moment, shear force and deflection (E·I provided).",
        inputs: [
            { name: "udl", label: "UDL (w)", type: "number", unit: "kN/m", default: 10, min: 0, step: 0.1 },
            { name: "length", label: "Span (L)", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "E", label: "Young's Modulus E", type: "number", unit: "GPa", default: 200, min: 0, step: 1 },
            { name: "I", label: "Moment of Inertia I", type: "number", unit: "×10⁶ mm⁴", default: 50, min: 0, step: 1 },
        ],
        compute: (v) => {
            const w = num(v.udl); // kN/m
            const L = num(v.length); // m
            const M = (w * L * L) / 8; // kN·m
            const V = (w * L) / 2; // kN
            const E = num(v.E) * 1e9; // Pa
            const I = num(v.I) * 1e-6; // input is ×10⁶ mm⁴; ×1e6 gives mm⁴; ×1e-12 gives m⁴ → net 1e-6
            const delta = (5 * (w * 1000) * Math.pow(L, 4)) / (384 * E * I); // m
            return {
                primary: { label: "Max Bending Moment", value: round(M, 2), unit: "kN·m" },
                breakdown: [
                    { label: "Max Shear", value: round(V, 2), unit: "kN" },
                    { label: "Max Deflection", value: round(delta * 1000, 3), unit: "mm" },
                    { label: "L/250 Limit", value: round((L * 1000) / 250, 1), unit: "mm" },
                ],
            };
        },
        formula: {
            equation: "M = wL²/8,  V = wL/2,  δ = 5wL⁴/(384·EI)",
            explanation: "Standard equations for a simply-supported beam under uniform load.",
        },
        examples: [{ title: "10 kN/m on 5 m span", inputs: {}, result: "M = 31.25 kN·m" }],
        faqs: [{ q: "Deflection limit?", a: "Span/250 (live load) or span/360 (total) is typical for floors per IS 456 / ACI." }],
        relatedIds: ["steel-weight", "column-load", "concrete-volume"],
        tags: ["beam", "moment", "shear", "deflection"],
        flags: { trending: false, popular: true, featured: true, newAdded: false },
    },
    {
        id: "column-load",
        slug: "column-load-calculator",
        title: "RCC Column Capacity",
        shortTitle: "Column Load",
        category: "civil",
        icon: "Columns",
        iconColor: "text-stone-600 dark:text-stone-400",
        iconBg: "bg-stone-100 dark:bg-stone-800/60",
        description: "Axial load capacity of a short rectangular RCC column (Pu) per IS 456.",
        longDescription: "Calculate the ultimate axial capacity of a short, tied, rectangular RCC column using Pu = 0.4 fck Ac + 0.67 fy Asc.",
        inputs: [
            { name: "b", label: "Width b", type: "number", unit: "mm", default: 300, min: 0, step: 5 },
            { name: "d", label: "Depth d", type: "number", unit: "mm", default: 450, min: 0, step: 5 },
            { name: "fck", label: "fck (concrete)", type: "number", unit: "N/mm²", default: 25, min: 0, step: 1 },
            { name: "fy", label: "fy (steel)", type: "number", unit: "N/mm²", default: 500, min: 0, step: 10 },
            { name: "steelPct", label: "Steel %", type: "number", unit: "%", default: 1.5, min: 0.8, max: 6, step: 0.1 },
        ],
        compute: (v) => {
            const Ag = num(v.b) * num(v.d);
            const Asc = (num(v.steelPct) / 100) * Ag;
            const Ac = Ag - Asc;
            const Pu = 0.4 * num(v.fck) * Ac + 0.67 * num(v.fy) * Asc; // N
            return {
                primary: { label: "Ultimate Axial Capacity Pu", value: round(Pu / 1000, 1), unit: "kN" },
                breakdown: [
                    { label: "Gross Area Ag", value: round(Ag, 0), unit: "mm²" },
                    { label: "Steel Area Asc", value: round(Asc, 0), unit: "mm²" },
                    { label: "Tonnes", value: round(Pu / 1000 / 9.81, 1), unit: "t" },
                ],
            };
        },
        formula: { equation: "Pu = 0.4 fck Ac + 0.67 fy Asc", explanation: "Per IS 456:2000 cl. 39.3 for short axially-loaded columns." },
        examples: [{ title: "300×450 column, M25, Fe500, 1.5%", inputs: {}, result: "≈ 2 010 kN" }],
        faqs: [{ q: "Short or slender?", a: "Short if Le/b ≤ 12 and Le/d ≤ 12; otherwise reduction factors apply." }],
        relatedIds: ["beam-load", "steel-weight"],
        tags: ["column", "rcc", "load", "pu"],
        flags: { trending: false, popular: false, featured: false, newAdded: false },
    },
    {
        id: "rebar",
        slug: "rebar-calculator",
        title: "Rebar Calculator",
        shortTitle: "Rebar",
        category: "structural",
        icon: "Spiral",
        iconColor: "text-orange-700 dark:text-orange-400",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Number of rebars + total weight from concrete volume and steel percentage.",
        longDescription:
            "Inverse of the steel-weight calculator: enter your concrete volume and target steel %, choose a bar diameter and bar length, get the total rebar weight and the number of straight bars to order.",
        inputs: [
            { name: "concreteVol", label: "Concrete Volume", type: "number", unit: "m³", default: 10, min: 0, step: 0.1 },
            { name: "steelPct", label: "Steel Percentage", type: "number", unit: "%", default: 1.0, min: 0.3, max: 6, step: 0.1 },
            {
                name: "barDia",
                label: "Bar Diameter",
                type: "select",
                default: "12",
                options: [
                    { value: "8", label: "8 mm" },
                    { value: "10", label: "10 mm" },
                    { value: "12", label: "12 mm" },
                    { value: "16", label: "16 mm" },
                    { value: "20", label: "20 mm" },
                    { value: "25", label: "25 mm" },
                    { value: "32", label: "32 mm" },
                ],
            },
            { name: "barLength", label: "Standard Bar Length", type: "number", unit: "m", default: 12, min: 6, max: 18, step: 0.5 },
        ],
        compute: (v) => {
            const d = parseFloat(v.barDia);
            const steelKg = num(v.concreteVol) * (num(v.steelPct) / 100) * 7850;
            const perM = (d * d) / 162;
            const perBar = perM * num(v.barLength);
            const bars = perBar > 0 ? Math.ceil(steelKg / perBar) : 0;
            return {
                primary: { label: "Total Steel Weight", value: round(steelKg, 0), unit: "kg" },
                breakdown: [
                    { label: "Bar Weight per Metre", value: round(perM, 3), unit: "kg/m" },
                    { label: "Weight per Bar", value: round(perBar, 1), unit: "kg" },
                    { label: "Number of Bars", value: bars, unit: "bars" },
                    { label: "Total in Tonnes", value: round(steelKg / 1000, 3), unit: "t" },
                    { label: "Steel per m³", value: round(steelKg / Math.max(num(v.concreteVol), 0.001), 1), unit: "kg/m³" },
                ],
            };
        },
        formula: {
            equation: "Steel kg = V × steel% × 7850;  bars = ⌈Steel kg ÷ (d²/162 × L_bar)⌉",
            explanation:
                "Steel volume = concrete volume × steel percentage; mass = volume × steel density (7850 kg/m³). Standard rebar comes in 12 m straight bars in most markets.",
            steps: [
                "Estimate steel mass from concrete volume × steel %.",
                "Look up unit weight of bar (d²/162 in kg/m).",
                "Divide total mass by per-bar mass to get number of bars.",
            ],
        },
        examples: [
            { title: "10 m³ of RCC, 1% steel, 12 mm bars", inputs: {}, result: "≈ 785 kg → 74 bars × 12 m" },
            { title: "5 m³, 1.5% steel, 16 mm bars", inputs: { concreteVol: 5, steelPct: 1.5, barDia: "16" }, result: "≈ 589 kg → 21 bars" },
        ],
        faqs: [
            { q: "Typical steel %?", a: "Slabs 0.7–1.2%, beams 1.5–2.5%, columns 1.5–4%, footings 0.5–1%." },
            { q: "Why 12 m standard?", a: "12 m is the most common straight-bar length in many markets; some mills supply 6 m or 9 m. Adjust the input if your local supply differs." },
        ],
        relatedIds: ["steel-weight", "tmt-bar", "reinforcement", "bbs", "steel-quantity"],
        tags: ["rebar", "tmt", "steel"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "steel-quantity",
        slug: "steel-quantity-calculator",
        title: "Steel Quantity Calculator",
        shortTitle: "Steel Quantity",
        category: "structural",
        icon: "Table",
        iconColor: "text-zinc-700 dark:text-zinc-300",
        iconBg: "bg-zinc-100 dark:bg-zinc-800/60",
        description: "Sum total steel from up to 5 different bar diameters in one schedule.",
        longDescription:
            "Mini bar-bending schedule: enter up to 5 rows of (diameter × length × quantity) and the calculator sums total steel weight using d²/162. Ideal for quick site estimation when you have many sizes mixed.",
        inputs: [
            { name: "d1", label: "Row 1 Diameter", type: "number", unit: "mm", default: 16, min: 0, step: 1 },
            { name: "l1", label: "Row 1 Length", type: "number", unit: "m", default: 6, min: 0, step: 0.1 },
            { name: "n1", label: "Row 1 Qty", type: "number", default: 12, min: 0, step: 1 },
            { name: "d2", label: "Row 2 Diameter", type: "number", unit: "mm", default: 12, min: 0, step: 1 },
            { name: "l2", label: "Row 2 Length", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "n2", label: "Row 2 Qty", type: "number", default: 20, min: 0, step: 1 },
            { name: "d3", label: "Row 3 Diameter", type: "number", unit: "mm", default: 8, min: 0, step: 1 },
            { name: "l3", label: "Row 3 Length", type: "number", unit: "m", default: 1.5, min: 0, step: 0.1 },
            { name: "n3", label: "Row 3 Qty", type: "number", default: 30, min: 0, step: 1 },
            { name: "d4", label: "Row 4 Diameter", type: "number", unit: "mm", default: 0, min: 0, step: 1 },
            { name: "l4", label: "Row 4 Length", type: "number", unit: "m", default: 0, min: 0, step: 0.1 },
            { name: "n4", label: "Row 4 Qty", type: "number", default: 0, min: 0, step: 1 },
            { name: "d5", label: "Row 5 Diameter", type: "number", unit: "mm", default: 0, min: 0, step: 1 },
            { name: "l5", label: "Row 5 Length", type: "number", unit: "m", default: 0, min: 0, step: 0.1 },
            { name: "n5", label: "Row 5 Qty", type: "number", default: 0, min: 0, step: 1 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 3, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const rows = [];
            for (let i = 1; i <= 5; i++) {
                const d = num(v[`d${i}`]);
                const L = num(v[`l${i}`]);
                const n = num(v[`n${i}`]);
                if (d > 0 && L > 0 && n > 0) {
                    const perM = (d * d) / 162;
                    const w = perM * L * n;
                    rows.push({ row: i, d, L, n, perM, weight: w });
                }
            }
            const totalRaw = rows.reduce((s, r) => s + r.weight, 0);
            const total = totalRaw * (1 + num(v.wastage) / 100);
            return {
                primary: { label: "Total Steel Weight (with wastage)", value: round(total, 1), unit: "kg" },
                breakdown: [
                    ...rows.map((r) => ({ label: "Row " + r.row + ": " + r.d + " mm × " + r.L + " m × " + r.n + "", value: round(r.weight, 1), unit: "kg" })),
                    { label: "Subtotal (no wastage)", value: round(totalRaw, 1), unit: "kg" },
                    { label: "Total Tonnes", value: round(total / 1000, 3), unit: "t" },
                    { label: "Active Rows", value: rows.length, unit: "" },
                ],
            };
        },
        formula: {
            equation: "Σ_rows (d²/162 × L × n) × (1 + wastage)",
            explanation: "Each row's weight = unit-weight × length × quantity. Sum across rows and apply wastage.",
            steps: [
                "Enter each diameter / length / count in a separate row.",
                "Each row's weight = (d²/162) × L × n.",
                "Sum all rows; apply the wastage factor.",
            ],
        },
        examples: [
            { title: "Default 3-row schedule", inputs: {}, result: "≈ 1,490 kg" },
        ],
        faqs: [
            { q: "Why only 5 rows?", a: "5 rows handle most residential schedules. For larger commercial projects, use the BBS calculator or split your schedule." },
            { q: "What's a typical wastage?", a: "3% for well-managed sites with good cutting practice; up to 7% on chaotic sites." },
        ],
        relatedIds: ["bbs", "steel-weight", "rebar", "reinforcement"],
        tags: ["steel", "schedule", "boq"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "tmt-bar",
        slug: "tmt-bar-calculator",
        title: "TMT Bar Calculator",
        shortTitle: "TMT Bars",
        category: "structural",
        icon: "MagnetStraight",
        iconColor: "text-red-700 dark:text-red-400",
        iconBg: "bg-red-100 dark:bg-red-950/40",
        description: "TMT bar weight, count, bundles and total cost from total length needed.",
        longDescription:
            "Estimate TMT (thermo-mechanically treated) bar order: total weight, number of 12 m bars, bundles (default 5 bars per bundle for ≥16 mm; 7 for smaller), and total cost from your $/kg rate.",
        inputs: [
            {
                name: "barDia",
                label: "Bar Diameter",
                type: "select",
                default: "12",
                options: [
                    { value: "8", label: "8 mm" },
                    { value: "10", label: "10 mm" },
                    { value: "12", label: "12 mm" },
                    { value: "16", label: "16 mm" },
                    { value: "20", label: "20 mm" },
                    { value: "25", label: "25 mm" },
                    { value: "32", label: "32 mm" },
                ],
            },
            { name: "totalLength", label: "Total Length Required", type: "number", unit: "m", default: 600, min: 0, step: 1 },
            { name: "stdBarLen", label: "Standard Bar Length", type: "number", unit: "m", default: 12, min: 6, step: 0.5 },
            { name: "bundleSize", label: "Bars per Bundle", type: "number", default: 5, min: 1, step: 1 },
            { name: "pricePerKg", label: "Price per kg", type: "number", default: 0.85, min: 0, step: 0.01 },
        ],
        compute: (v) => {
            const d = parseFloat(v.barDia);
            const perM = (d * d) / 162;
            const totalKg = perM * num(v.totalLength);
            const perBar = perM * num(v.stdBarLen);
            const bars = num(v.stdBarLen) > 0 ? Math.ceil(safeDiv(num(v.totalLength), num(v.stdBarLen))) : 0;
            const bundles = num(v.bundleSize) > 0 ? Math.ceil(safeDiv(bars, num(v.bundleSize))) : 0;
            const cost = totalKg * num(v.pricePerKg);
            const cur = "";
            return {
                primary: { label: "Total TMT Weight", value: round(totalKg, 1), unit: "kg" },
                breakdown: [
                    { label: "Per-Bar Weight", value: round(perBar, 2), unit: "kg" },
                    { label: "Number of Bars", value: bars, unit: "\u00d7 " + v.stdBarLen + " m" },
                    { label: "Bundles (×" + v.bundleSize + ")", value: bundles, unit: "bundles" },
                    { label: "Total Cost", value: round(cost, 2), unit: cur , money: true },
                    { label: "Tonnes", value: round(totalKg / 1000, 3), unit: "t" },
                ],
            };
        },
        formula: {
            equation: "kg/m = d²/162;  bundles = ⌈bars ÷ bundle size⌉",
            explanation:
                "TMT bars are sold by weight. Mills bundle them (typically 5 of 16 mm+ or 7 of 8–12 mm) at the standard 12 m length.",
            steps: [
                "Compute kg/m from d²/162.",
                "Multiply by total length to get total kg.",
                "Divide total length by 12 m to get number of bars; round up.",
                "Group bars into bundles per the bundle size.",
            ],
        },
        examples: [
            { title: "600 m of 12 mm @ $0.85/kg, 5/bundle", inputs: {}, result: "533 kg · 50 bars · 10 bundles · 453" },
        ],
        faqs: [
            { q: "TMT vs CTD vs MS?", a: "TMT bars (Fe 415, Fe 500, Fe 550) are the modern standard — high yield strength + good ductility. CTD and plain MS bars are legacy/limited use." },
            { q: "What yield strength to choose?", a: "Fe 500 is the default for most RCC work. Fe 550 / Fe 600 give marginal steel savings but lower ductility — limit to non-seismic applications." },
        ],
        relatedIds: ["rebar", "steel-weight", "steel-quantity", "bbs"],
        tags: ["tmt", "rebar", "steel", "fe500"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "reinforcement",
        slug: "reinforcement-calculator",
        title: "Reinforcement Calculator",
        shortTitle: "Reinforcement",
        category: "structural",
        icon: "Network",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Steel by element type — slab / beam / column / footing — with sensible per-element defaults.",
        longDescription:
            "Pick the structural element and we apply the typical steel percentage range. Returns total kg, kg per m³ and a recommended diameter mix (main + secondary bars).",
        inputs: [
            {
                name: "element",
                label: "Element Type",
                type: "select",
                default: "beam",
                options: [
                    { value: "slab", label: "Slab (≈1.0 % default)" },
                    { value: "beam", label: "Beam (≈1.8 % default)" },
                    { value: "column", label: "Column (≈2.0 % default)" },
                    { value: "footing", label: "Footing (≈0.5 % default)" },
                    { value: "stair", label: "Staircase (≈1.2 % default)" },
                    { value: "lintel", label: "Lintel (≈1.5 % default)" },
                ],
            },
            { name: "concreteVol", label: "Concrete Volume", type: "number", unit: "m³", default: 5, min: 0, step: 0.1 },
            { name: "overrideSteelPct", label: "Override Steel % (0 = use default)", type: "number", unit: "%", default: 0, min: 0, max: 6, step: 0.1 },
        ],
        compute: (v) => {
            const defaults = { slab: 1.0, beam: 1.8, column: 2.0, footing: 0.5, stair: 1.2, lintel: 1.5 };
            const baseDef = defaults[v.element] || 1.0;
            const pct = num(v.overrideSteelPct) > 0 ? num(v.overrideSteelPct) : baseDef;
            const steelKg = num(v.concreteVol) * (pct / 100) * 7850;
            // Diameter mix recommendations
            const mixes = {
                slab: { main: 12, sec: 8, mainPct: 60 },
                beam: { main: 16, sec: 8, mainPct: 70 },
                column: { main: 20, sec: 8, mainPct: 75 },
                footing: { main: 12, sec: 10, mainPct: 60 },
                stair: { main: 12, sec: 10, mainPct: 60 },
                lintel: { main: 12, sec: 8, mainPct: 70 },
            };
            const mix = mixes[v.element] || mixes.slab;
            const mainKg = steelKg * (mix.mainPct / 100);
            const secKg = steelKg - mainKg;
            return {
                primary: { label: "Total Reinforcement", value: round(steelKg, 0), unit: "kg" },
                breakdown: [
                    { label: "Steel %", value: round(pct, 2), unit: "%" },
                    { label: "Main bars (" + mix.main + " mm)", value: round(mainKg, 0), unit: "kg" },
                    { label: "Secondary (" + mix.sec + " mm)", value: round(secKg, 0), unit: "kg" },
                    { label: "Steel per m³", value: round(steelKg / Math.max(num(v.concreteVol), 0.001), 0), unit: "kg/m³" },
                    { label: "Tonnes", value: round(steelKg / 1000, 3), unit: "t" },
                ],
            };
        },
        formula: {
            equation: "Steel kg = V × pct × 7850;  Main = Steel × main_share",
            explanation: "Each element type has a typical steel % (per IS 456 / ACI 318). Override the % if your design differs.",
            steps: [
                "Pick element type → fetch typical steel %.",
                "Override % if your design says otherwise.",
                "Steel mass = volume × % × density 7850 kg/m³.",
                "Allocate to main & secondary bars by typical mix.",
            ],
        },
        examples: [
            { title: "5 m³ beam @ 1.8 %", inputs: {}, result: "≈ 707 kg (495 main + 212 secondary)" },
            { title: "10 m³ column @ 2 %", inputs: { element: "column", concreteVol: 10 }, result: "≈ 1 570 kg" },
        ],
        faqs: [
            { q: "Why higher steel % in columns?", a: "Columns carry axial + bending and resist buckling — IS 456 limits to 6 % max. Most residential columns use 1.5–2 %." },
            { q: "Can footings be lower than 0.5 %?", a: "Yes — for isolated footings on good soil 0.4 % is acceptable. Combined or raft footings start around 0.6 %." },
        ],
        relatedIds: ["rebar", "tmt-bar", "beam-reinforcement", "column-reinforcement"],
        tags: ["reinforcement", "steel%", "rcc"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "structural-steel",
        slug: "structural-steel-calculator",
        title: "Structural Steel Calculator",
        shortTitle: "Structural Steel",
        category: "structural",
        icon: "Hexagon",
        iconColor: "text-slate-700 dark:text-slate-300",
        iconBg: "bg-slate-100 dark:bg-slate-800/60",
        description: "I-beam, channel and angle weights using IS 808 / equivalent unit-weight tables.",
        longDescription:
            "Pick a rolled steel section (ISMB, ISMC, ISA or HSS) and we use the catalogued unit weight from IS 808 to compute the total mass, count and order weight.",
        inputs: [
            {
                name: "section",
                label: "Steel Section",
                type: "select",
                default: "ISMB200",
                options: [
                    { value: "ISMB100", label: "ISMB 100 — 11.5 kg/m" },
                    { value: "ISMB150", label: "ISMB 150 — 14.9 kg/m" },
                    { value: "ISMB200", label: "ISMB 200 — 25.4 kg/m" },
                    { value: "ISMB250", label: "ISMB 250 — 37.3 kg/m" },
                    { value: "ISMB300", label: "ISMB 300 — 44.2 kg/m" },
                    { value: "ISMB400", label: "ISMB 400 — 61.5 kg/m" },
                    { value: "ISMC100", label: "ISMC 100 — 9.6 kg/m" },
                    { value: "ISMC150", label: "ISMC 150 — 16.8 kg/m" },
                    { value: "ISMC200", label: "ISMC 200 — 22.1 kg/m" },
                    { value: "ISMC250", label: "ISMC 250 — 30.4 kg/m" },
                    { value: "ISA50", label: "ISA 50×50×6 — 4.5 kg/m" },
                    { value: "ISA75", label: "ISA 75×75×8 — 8.9 kg/m" },
                    { value: "ISA100", label: "ISA 100×100×10 — 14.9 kg/m" },
                    { value: "ISA150", label: "ISA 150×150×12 — 27.3 kg/m" },
                ],
            },
            { name: "length", label: "Length per Member", type: "number", unit: "m", default: 6, min: 0, step: 0.05 },
            { name: "qty", label: "Quantity", type: "number", default: 4, min: 1, step: 1 },
            { name: "pricePerKg", label: "Price per kg", type: "number", default: 1.2, min: 0, step: 0.01 },
        ],
        compute: (v) => {
            const wts = {
                ISMB100: 11.5, ISMB150: 14.9, ISMB200: 25.4, ISMB250: 37.3, ISMB300: 44.2, ISMB400: 61.5,
                ISMC100: 9.6, ISMC150: 16.8, ISMC200: 22.1, ISMC250: 30.4,
                ISA50: 4.5, ISA75: 8.9, ISA100: 14.9, ISA150: 27.3,
            };
            const unitWt = wts[v.section] || 25.4;
            const totalLen = num(v.length) * num(v.qty);
            const totalKg = unitWt * totalLen;
            const cost = totalKg * num(v.pricePerKg);
            const cur = "";
            return {
                primary: { label: "Total Section Weight", value: round(totalKg, 1), unit: "kg" },
                breakdown: [
                    { label: "Section", value: v.section, unit: "" },
                    { label: "Unit Weight", value: unitWt, unit: "kg/m" },
                    { label: "Total Length", value: round(totalLen, 2), unit: "m" },
                    { label: "Tonnes", value: round(totalKg / 1000, 3), unit: "t" },
                    { label: "Total Cost", value: round(cost, 2), unit: cur , money: true },
                ],
            };
        },
        formula: {
            equation: "Total kg = unit weight × total length",
            explanation: "Unit weights from IS 808 (Indian standard for hot-rolled sections); equivalents apply for AISC / EN sections.",
            steps: [
                "Pick the section profile (ISMB, ISMC, ISA, etc.).",
                "Multiply unit weight × length per member × quantity.",
                "Multiply by per-kg price for total cost.",
            ],
        },
        examples: [
            { title: "4 × ISMB 200 × 6 m", inputs: {}, result: "609.6 kg · 731.5" },
        ],
        faqs: [
            { q: "ISMB vs ISMC vs ISA?", a: "ISMB are I-beams (resist bending in both axes), ISMC are channels (open on one side), ISA are equal angles (corners and bracing)." },
            { q: "Where do AISC / EN sections fit?", a: "AISC W-sections (W12×26, etc.) and EN IPE/HEB sections have similar tabulated unit weights — substitute the appropriate kg/m." },
        ],
        relatedIds: ["steel-weight", "tmt-bar", "rebar"],
        tags: ["structural steel", "i-beam", "channel", "angle"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
    {
        id: "steel-area",
        slug: "steel-area-calculator",
        title: "Steel Area Calculator",
        shortTitle: "Steel Area",
        category: "structural",
        icon: "CircleNotch",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Total cross-sectional steel area (Ast) from up to 3 different bar sizes.",
        longDescription:
            "RCC design tool: enter the number of bars and diameters in each row to get total steel cross-section area (Ast in mm²) and the equivalent single-diameter substitution.",
        inputs: [
            { name: "n1", label: "Row 1 Number of Bars", type: "number", default: 6, min: 0, step: 1 },
            { name: "d1", label: "Row 1 Diameter", type: "number", unit: "mm", default: 16, min: 0, step: 1 },
            { name: "n2", label: "Row 2 Number of Bars", type: "number", default: 4, min: 0, step: 1 },
            { name: "d2", label: "Row 2 Diameter", type: "number", unit: "mm", default: 12, min: 0, step: 1 },
            { name: "n3", label: "Row 3 Number of Bars", type: "number", default: 0, min: 0, step: 1 },
            { name: "d3", label: "Row 3 Diameter", type: "number", unit: "mm", default: 0, min: 0, step: 1 },
        ],
        compute: (v) => {
            const a = (n, d) => num(n) * (Math.PI / 4) * num(d) * num(d);
            const a1 = a(v.n1, v.d1);
            const a2 = a(v.n2, v.d2);
            const a3 = a(v.n3, v.d3);
            const total = a1 + a2 + a3;
            const totalBars = num(v.n1) + num(v.n2) + num(v.n3);
            const equivD = totalBars > 0 ? Math.sqrt(Math.max(0, 4 * total) / (Math.PI * totalBars)) : 0;
            return {
                primary: { label: "Total Steel Area (Ast)", value: round(total, 1), unit: "mm²" },
                breakdown: [
                    { label: "Row 1: " + v.n1 + " × " + v.d1 + " mm", value: round(a1, 1), unit: "mm²" },
                    { label: "Row 2: " + v.n2 + " × " + v.d2 + " mm", value: round(a2, 1), unit: "mm²" },
                    { label: "Row 3: " + v.n3 + " × " + v.d3 + " mm", value: round(a3, 1), unit: "mm²" },
                    { label: "Total Bars", value: totalBars, unit: "nos" , money: false },
                    { label: "Equivalent Single Dia", value: round(equivD, 1), unit: "mm" },
                    { label: "Ast (cm²)", value: round(total / 100, 2), unit: "cm²" },
                ],
            };
        },
        formula: {
            equation: "A_per_bar = π × d² / 4;  Ast = Σ (n_i × A_per_bar_i)",
            explanation: "RCC design typically gives required Ast (mm²) — use this calculator to compare alternate bar mixes.",
            steps: [
                "For each row: area per bar = π × d² / 4.",
                "Multiply by number of bars in that row.",
                "Sum across rows for total Ast.",
            ],
        },
        examples: [
            { title: "6-Y16 + 4-Y12", inputs: {}, result: "Ast = 1,658 mm² (16.58 cm²)" },
        ],
        faqs: [
            { q: "Why not just use uniform bars?", a: "Mixed sizes optimise cost — main tension bars use larger diameters; secondary or compression bars use smaller ones." },
            { q: "Equivalent single-diameter — what's it for?", a: "Useful when comparing your bar mix to a code limit specified as a single bar size (e.g., 'no bar larger than 25 mm')." },
        ],
        relatedIds: ["beam-reinforcement", "column-reinforcement", "rebar", "reinforcement"],
        tags: ["steel area", "ast", "rcc design"],
        flags: { trending: false, popular: false, featured: true, newAdded: true },
    },
    {
        id: "beam-reinforcement",
        slug: "beam-reinforcement-calculator",
        title: "Beam Reinforcement Calculator",
        shortTitle: "Beam Reinforcement",
        category: "structural",
        icon: "Bookmark",
        iconColor: "text-rose-700 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Main bars + stirrup count, weight and steel % for a reinforced concrete beam.",
        longDescription:
            "Estimate complete beam reinforcement: top + bottom main bars (longitudinal) plus stirrups (shear) at chosen spacing. Returns weight per beam, total steel and steel % of concrete volume.",
        inputs: [
            { name: "length", label: "Beam Length", type: "number", unit: "m", default: 5, min: 0, step: 0.05 },
            { name: "width", label: "Beam Width", type: "number", unit: "mm", default: 230, min: 0, step: 5 },
            { name: "depth", label: "Beam Depth", type: "number", unit: "mm", default: 450, min: 0, step: 5 },
            { name: "topBars", label: "Top Bars", type: "number", default: 2, min: 0, step: 1 },
            { name: "topDia", label: "Top Bar Diameter", type: "number", unit: "mm", default: 12, min: 0, step: 1 },
            { name: "botBars", label: "Bottom Bars", type: "number", default: 4, min: 0, step: 1 },
            { name: "botDia", label: "Bottom Bar Diameter", type: "number", unit: "mm", default: 16, min: 0, step: 1 },
            { name: "stirrupDia", label: "Stirrup Diameter", type: "number", unit: "mm", default: 8, min: 0, step: 1 },
            { name: "stirrupSpacing", label: "Stirrup Spacing", type: "number", unit: "mm", default: 150, min: 0, step: 10 },
            { name: "cover", label: "Clear Cover", type: "number", unit: "mm", default: 25, min: 0, step: 5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const L = num(v.length);
            const b = num(v.width), d = num(v.depth);
            const cover = num(v.cover);
            const w = num(v.wastage) / 100;
            // Main bars: top + bottom × length × kg/m × wastage; add 8% lap
            const mainKg =
                (num(v.topBars) * (num(v.topDia) ** 2) / 162 +
                    num(v.botBars) * (num(v.botDia) ** 2) / 162) *
                L *
                1.08; // 8% lap
            // Stirrups
            const numStirrups = num(v.stirrupSpacing) > 0 ? Math.ceil(safeDiv(L * 1000, num(v.stirrupSpacing))) + 1 : 0;
            const stirrupCutLen = (2 * (b + d - 4 * cover) + 2 * 9 * num(v.stirrupDia)) / 1000; // m
            const stirrupKg = numStirrups * stirrupCutLen * (num(v.stirrupDia) ** 2) / 162;
            const totalKg = (mainKg + stirrupKg) * (1 + w);
            const concreteVol = L * (b / 1000) * (d / 1000);
            const steelPct = (totalKg / 7850) / Math.max(concreteVol, 0.0001) * 100;
            return {
                primary: { label: "Total Steel per Beam", value: round(totalKg, 1), unit: "kg" },
                breakdown: [
                    { label: "Main Bars (with 8% lap)", value: round(mainKg, 1), unit: "kg" },
                    { label: "Stirrups", value: round(stirrupKg, 1), unit: "kg" },
                    { label: "Number of Stirrups", value: numStirrups, unit: "" },
                    { label: "Stirrup Cut Length", value: round(stirrupCutLen, 3), unit: "m" },
                    { label: "Concrete Volume", value: round(concreteVol, 3), unit: "m³" },
                    { label: "Steel %", value: round(steelPct, 2), unit: "%" },
                    { label: "Steel per Metre", value: round(totalKg / L, 2), unit: "kg/m" },
                ],
            };
        },
        formula: {
            equation: "Stirrup cut = 2(b + d − 4·cover) + 2 × 9d_stirrup",
            explanation:
                "Main longitudinal bars include an 8% lap allowance. Stirrups wrap around the cage with two 9d hooks for anchorage.",
            steps: [
                "Main bars = (top × kg/m + bottom × kg/m) × length × 1.08 (lap).",
                "Number of stirrups = ⌈length ÷ spacing⌉ + 1.",
                "Stirrup cut length includes hooks: 2(b+d−4·cover) + 18d_stirrup.",
                "Stirrup steel = number × cut length × kg/m of stirrup bar.",
            ],
        },
        examples: [
            { title: "5 m beam, 230×450, 4-Y16 bottom + 2-Y12 top, Y8@150", inputs: {}, result: "≈ 64 kg per beam (1.6 % steel)" },
        ],
        faqs: [
            { q: "Cover for beams?", a: "25 mm clear cover for internal beams; 30–40 mm for external/exposed; 50 mm for marine." },
            { q: "Stirrup spacing rule?", a: "Min(0.75d, 300 mm) for nominal shear; tighten to 100 mm in plastic-hinge zones at the ends." },
        ],
        relatedIds: ["beam-concrete", "column-reinforcement", "bbs", "reinforcement"],
        tags: ["beam", "reinforcement", "stirrup"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "column-reinforcement",
        slug: "column-reinforcement-calculator",
        title: "Column Reinforcement Calculator",
        shortTitle: "Column Reinforcement",
        category: "structural",
        icon: "Subway",
        iconColor: "text-violet-700 dark:text-violet-300",
        iconBg: "bg-violet-100 dark:bg-violet-950/40",
        description: "Vertical bars + lateral ties weight and steel % for a reinforced concrete column.",
        longDescription:
            "Estimate column reinforcement: vertical (longitudinal) bars + lateral ties at the chosen spacing. Returns total steel weight, tie count and steel percentage of the concrete volume.",
        inputs: [
            { name: "height", label: "Column Height", type: "number", unit: "m", default: 3, min: 0, step: 0.05 },
            { name: "width", label: "Column Width", type: "number", unit: "mm", default: 300, min: 0, step: 5 },
            { name: "depth", label: "Column Depth", type: "number", unit: "mm", default: 450, min: 0, step: 5 },
            { name: "vBars", label: "Vertical Bars", type: "number", default: 8, min: 0, step: 1 },
            { name: "vDia", label: "Vertical Diameter", type: "number", unit: "mm", default: 16, min: 0, step: 1 },
            { name: "tieDia", label: "Tie Diameter", type: "number", unit: "mm", default: 8, min: 0, step: 1 },
            { name: "tieSpacing", label: "Tie Spacing", type: "number", unit: "mm", default: 200, min: 0, step: 10 },
            { name: "cover", label: "Clear Cover", type: "number", unit: "mm", default: 40, min: 0, step: 5 },
            { name: "lapPct", label: "Lap Allowance", type: "number", unit: "%", default: 8, min: 0, max: 20, step: 0.5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 0.5 },
        ],
        compute: (v) => {
            const H = num(v.height);
            const b = num(v.width), d = num(v.depth);
            const cover = num(v.cover);
            const w = num(v.wastage) / 100;
            const vKg = num(v.vBars) * (num(v.vDia) ** 2) / 162 * H * (1 + num(v.lapPct) / 100);
            const numTies = num(v.tieSpacing) > 0 ? Math.ceil(safeDiv(H * 1000, num(v.tieSpacing))) + 1 : 0;
            const tieCutLen = (2 * (b + d - 4 * cover) + 2 * 9 * num(v.tieDia)) / 1000;
            const tieKg = numTies * tieCutLen * (num(v.tieDia) ** 2) / 162;
            const totalKg = (vKg + tieKg) * (1 + w);
            const concreteVol = H * (b / 1000) * (d / 1000);
            const steelPct = (totalKg / 7850) / Math.max(concreteVol, 0.0001) * 100;
            return {
                primary: { label: "Total Steel per Column", value: round(totalKg, 1), unit: "kg" },
                breakdown: [
                    { label: "Vertical Bars (with lap)", value: round(vKg, 1), unit: "kg" },
                    { label: "Lateral Ties", value: round(tieKg, 1), unit: "kg" },
                    { label: "Number of Ties", value: numTies, unit: "" },
                    { label: "Tie Cut Length", value: round(tieCutLen, 3), unit: "m" },
                    { label: "Concrete Volume", value: round(concreteVol, 3), unit: "m³" },
                    { label: "Steel %", value: round(steelPct, 2), unit: "%" },
                ],
                notes:
                    steelPct < 0.8
                        ? "Steel % below IS 456 minimum (0.8%) — increase number or diameter of vertical bars."
                        : steelPct > 6
                          ? "Steel % above IS 456 maximum (6%) — reduce bars or increase column size."
                          : null,
            };
        },
        formula: {
            equation: "Tie cut = 2(b + d − 4·cover) + 2 × 9d_tie",
            explanation:
                "Vertical bars include an 8% lap allowance for splices. Lateral ties wrap around the cage with two 9d hooks.",
            steps: [
                "Vertical = bars × kg/m × height × (1 + lap %).",
                "Number of ties = ⌈height ÷ spacing⌉ + 1.",
                "Tie cut length = 2(b + d − 4·cover) + 2 × 9 × d_tie.",
                "Total = (vertical + ties) × wastage factor.",
            ],
        },
        examples: [
            { title: "300×450 × 3 m column, 8-Y16 + Y8@200, 40 mm cover", inputs: {}, result: "≈ 60 kg (3.7 % steel)" },
        ],
        faqs: [
            { q: "Cover for columns?", a: "40 mm clear cover for internal columns per IS 456; 50–75 mm for external or fire-rated columns." },
            { q: "Tie spacing limit?", a: "≤ 16 × min vertical bar diameter, ≤ 48 × tie diameter, and ≤ smaller column dimension. Tighten in seismic zones to 100 mm at lap regions." },
        ],
        relatedIds: ["column-concrete", "column-load", "beam-reinforcement", "reinforcement"],
        tags: ["column", "reinforcement", "tie"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "lap-length",
        slug: "lap-length-calculator",
        title: "Lap Length Calculator",
        shortTitle: "Lap Length",
        category: "structural",
        icon: "LinkBreak",
        iconColor: "text-orange-700 dark:text-orange-400",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Compute reinforcement lap length (Ld×k) for tension or compression splices per IS 456 / ACI 318.",
        longDescription:
            "Lap length is the overlap distance between two reinforcement bars to ensure load transfer. Tension laps are longer than compression laps. Code factors include bar diameter (d), bond stress (τbd) and characteristic strengths (fy, fck).",
        inputs: [
            { name: "dia", label: "Bar Diameter d", type: "number", unit: "mm", default: 16, min: 6, max: 50, step: 1 },
            { name: "fy", label: "Steel Grade fy", type: "select", default: "500", options: [
                { value: "415", label: "Fe415 (415 MPa)" },
                { value: "500", label: "Fe500 (500 MPa)" },
                { value: "550", label: "Fe550 (550 MPa)" },
            ] },
            { name: "fck", label: "Concrete Grade fck", type: "select", default: "25", options: [
                { value: "20", label: "M20 (20 MPa)" },
                { value: "25", label: "M25 (25 MPa)" },
                { value: "30", label: "M30 (30 MPa)" },
                { value: "35", label: "M35 (35 MPa)" },
                { value: "40", label: "M40 (40 MPa)" },
            ] },
            { name: "type", label: "Lap Type", type: "select", default: "tension", options: [
                { value: "tension", label: "Tension Zone" },
                { value: "compression", label: "Compression Zone" },
            ] },
        ],
        compute: (v) => {
            const d = num(v.dia);
            const fy = num(v.fy, 500);
            const fck = num(v.fck, 25);
            // bond stress per IS 456 Table 6.1 for plain bars; +60% for HYSD
            const tauBdMap = { 20: 1.2, 25: 1.4, 30: 1.5, 35: 1.7, 40: 1.9 };
            const tauBd = (tauBdMap[fck] || 1.4) * 1.6; // HYSD increase
            const Ld = (d * (0.87 * fy)) / (4 * tauBd); // mm
            const factor = v.type === "tension" ? 1.0 : 0.83; // compression Ld is shorter
            const lap = Ld * factor;
            const lapBy = lap / d;
            return {
                primary: { label: "Lap Length", value: round(lap, 0), unit: "mm" },
                breakdown: [
                    { label: "Development Length Ld", value: round(Ld, 0), unit: "mm" },
                    { label: "Lap as multiple of d", value: round(lapBy, 1), unit: "× d" },
                    { label: "Bond Stress τbd (HYSD)", value: round(tauBd, 2), unit: "MPa" },
                    { label: "Lap Length", value: round(lap / 1000, 3), unit: "m" },
                    { label: "Lap Length", value: round(lap / 25.4, 1), unit: "in" },
                ],
                notes: v.type === "tension"
                    ? "Tension lap = full Ld. Stagger laps so no more than 50 % bars are spliced at one section."
                    : "Compression lap ≈ 0.83 Ld; minimum 24 d per IS 456 cl. 26.2.5.",
            };
        },
        formula: {
            equation: "Ld = (φ × 0.87 fy) / (4 τbd);  Lap = Ld × (1.0 tension or 0.83 compression)",
            explanation:
                "Development length Ld is derived from balancing bond stress over the bar surface against bar tensile strength. Tension splices need full Ld; compression splices may use 0.83 Ld. Always provide a minimum of 24× bar diameter.",
            steps: [
                "Pick τbd from IS 456 Table 6.1 based on fck.",
                "Multiply by 1.6 for HYSD/TMT bars.",
                "Compute Ld = (d × 0.87 fy) / (4 τbd).",
                "Apply 1.0 for tension or 0.83 for compression.",
            ],
        },
        examples: [
            { title: "16 mm Fe500 in M25 — Tension", inputs: { dia: 16, fy: "500", fck: "25", type: "tension" }, result: "≈ 621 mm (39 d)" },
            { title: "16 mm Fe500 in M25 — Compression", inputs: { dia: 16, fy: "500", fck: "25", type: "compression" }, result: "≈ 515 mm (32 d)" },
        ],
        faqs: [
            { q: "Code reference?", a: "IS 456:2000 cl. 26.2.1 for development length and cl. 26.2.5 for lap splices. ACI 318 §25.5 covers similar provisions." },
            { q: "Can I always lap at the same section?", a: "No. Limit laps to ≤ 50 % of bars at any one section, and stagger laps by at least 1.3 × Ld." },
        ],
        relatedIds: ["development-length", "rebar", "reinforcement", "beam-reinforcement"],
        tags: ["lap", "splice", "reinforcement", "is456"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "development-length",
        slug: "development-length-calculator",
        title: "Development Length Calculator",
        shortTitle: "Development Length",
        category: "structural",
        icon: "Sigma",
        iconColor: "text-amber-700 dark:text-amber-400",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Compute the bond/anchorage length Ld of a reinforcement bar per IS 456 cl. 26.2.1.",
        longDescription:
            "Development length is the embedded length needed for a bar to develop its design strength through bond with concrete. Ld depends on bar diameter, steel grade and concrete grade. This calculator returns Ld in mm, m and in multiples of d.",
        inputs: [
            { name: "dia", label: "Bar Diameter d", type: "number", unit: "mm", default: 12, min: 6, max: 50, step: 1 },
            { name: "fy", label: "Steel Grade fy", type: "select", default: "500", options: [
                { value: "415", label: "Fe415" },
                { value: "500", label: "Fe500" },
                { value: "550", label: "Fe550" },
            ] },
            { name: "fck", label: "Concrete Grade fck", type: "select", default: "25", options: [
                { value: "20", label: "M20" },
                { value: "25", label: "M25" },
                { value: "30", label: "M30" },
                { value: "35", label: "M35" },
                { value: "40", label: "M40" },
            ] },
            { name: "stress", label: "Bar Stress", type: "select", default: "tension", options: [
                { value: "tension", label: "Tension Bar (full bond)" },
                { value: "compression", label: "Compression Bar (1.25× τbd)" },
            ] },
        ],
        compute: (v) => {
            const d = num(v.dia);
            const fy = num(v.fy, 500);
            const fck = num(v.fck, 25);
            const tauBdMap = { 20: 1.2, 25: 1.4, 30: 1.5, 35: 1.7, 40: 1.9 };
            const compBoost = v.stress === "compression" ? 1.25 : 1.0;
            const tauBd = (tauBdMap[fck] || 1.4) * 1.6 * compBoost;
            const Ld = (d * (0.87 * fy)) / (4 * tauBd);
            return {
                primary: { label: "Development Length Ld", value: round(Ld, 0), unit: "mm" },
                breakdown: [
                    { label: "Ld in metres", value: round(Ld / 1000, 3), unit: "m" },
                    { label: "Ld as multiple of d", value: round(Ld / d, 1), unit: "× d" },
                    { label: "Effective τbd used", value: round(tauBd, 2), unit: "MPa" },
                    { label: "Steel design strength 0.87 fy", value: round(0.87 * fy, 0), unit: "MPa" },
                    { label: "Ld in inches", value: round(Ld / 25.4, 1), unit: "in" },
                ],
            };
        },
        formula: {
            equation: "Ld = φ σs / (4 τbd) where σs = 0.87 fy",
            explanation:
                "Bond stress times perimeter times length must equal bar tensile force. Solving for length yields Ld. HYSD bars get a 60 % τbd boost; compression bars get an additional 25 % since concrete contributes through end-bearing.",
        },
        examples: [
            { title: "12 mm Fe500 in M25 — Tension", inputs: { dia: 12, fy: "500", fck: "25", stress: "tension" }, result: "≈ 466 mm (39 d)" },
        ],
        faqs: [
            { q: "Difference vs lap length?", a: "Lap length is the overlap distance between two bars; in tension it equals 1.0 Ld, in compression 0.83 Ld." },
            { q: "What if I have hooks?", a: "A 90° standard hook can substitute up to 16d of straight Ld per IS 456 cl. 26.2.1.1." },
        ],
        relatedIds: ["lap-length", "rebar", "beam-reinforcement", "column-reinforcement"],
        tags: ["development", "ld", "bond", "anchorage"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
];
