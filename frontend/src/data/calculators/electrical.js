/* eslint-disable no-unused-vars */
import { round, num, safeDiv, clamp } from "./_helpers";

export const electricalCalculators = [
    {
        id: "ohms-law",
        slug: "ohms-law-calculator",
        title: "Ohm's Law Calculator",
        shortTitle: "Ohm's Law",
        category: "electrical",
        icon: "Lightning",
        iconColor: "text-yellow-600 dark:text-yellow-400",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Solve for V, I, R or P given any two of the four electrical quantities.",
        longDescription: "Compute voltage, current, resistance and power using V = IR and P = VI. Enter exactly two values; leave the others at 0.",
        inputs: [
            { name: "V", label: "Voltage V", type: "number", unit: "V", default: 230, min: 0, step: 1 },
            { name: "I", label: "Current I", type: "number", unit: "A", default: 10, min: 0, step: 0.1 },
            { name: "R", label: "Resistance R (optional)", type: "number", unit: "Ω", default: 0, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const V = num(v.V), I = num(v.I), R = num(v.R);
            let outV = V, outI = I, outR = R;
            if (V > 0 && I > 0) outR = V / I;
            else if (V > 0 && R > 0) outI = V / R;
            else if (I > 0 && R > 0) outV = I * R;
            const P = outV * outI;
            return {
                primary: { label: "Power P", value: round(P, 2), unit: "W" },
                breakdown: [
                    { label: "Voltage", value: round(outV, 2), unit: "V" },
                    { label: "Current", value: round(outI, 3), unit: "A" },
                    { label: "Resistance", value: round(outR, 3), unit: "Ω" },
                    { label: "kW", value: round(P / 1000, 3), unit: "kW" },
                ],
            };
        },
        formula: { equation: "V = I × R,  P = V × I", explanation: "Two of the three quantities V, I, R are required; the third and the power are derived." },
        examples: [{ title: "230 V × 10 A", inputs: {}, result: "P = 2300 W" }],
        faqs: [{ q: "AC or DC?", a: "Ohm's law applies to both; for AC reactive loads use apparent power S = V × I and account for power factor." }],
        relatedIds: ["voltage-drop", "wire-size", "elec-load"],
        tags: ["ohms", "voltage", "current"],
        flags: { trending: true, popular: true, featured: false, newAdded: false },
    },
    {
        id: "voltage-drop",
        slug: "voltage-drop-calculator",
        title: "Voltage Drop Calculator",
        shortTitle: "Voltage Drop",
        category: "electrical",
        icon: "ChartLine",
        iconColor: "text-amber-600 dark:text-amber-400",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Voltage drop across copper or aluminium conductors using cross-section and length.",
        longDescription: "Approximate voltage drop on a circuit using V_drop = (2 × L × I × ρ) / A. Recommended drop ≤ 3% (lighting) or ≤ 5% (overall).",
        inputs: [
            { name: "I", label: "Current", type: "number", unit: "A", default: 16, min: 0, step: 0.1 },
            { name: "L", label: "One-way Length", type: "number", unit: "m", default: 30, min: 0, step: 0.1 },
            { name: "A", label: "Conductor Cross-section", type: "number", unit: "mm²", default: 2.5, min: 0, step: 0.1 },
            {
                name: "material",
                label: "Material",
                type: "select",
                default: "Cu",
                options: [
                    { value: "Cu", label: "Copper (ρ = 0.0175)" },
                    { value: "Al", label: "Aluminium (ρ = 0.028)" },
                ],
            },
            { name: "phase", label: "System Voltage", type: "number", unit: "V", default: 230, min: 0, step: 1 },
        ],
        compute: (v) => {
            const rho = v.material === "Al" ? 0.028 : 0.0175;
            const drop = safeDiv(2 * num(v.L) * num(v.I) * rho, Math.max(num(v.A), 0.0001));
            const pct = clamp(safeDiv(drop, Math.max(num(v.phase), 1)) * 100, 0, 100);
            // Build curve: V drop vs distance from 0 → 2x current length
            const lMax = Math.max(num(v.L) * 2, 50);
            const points = [];
            const step = lMax / 30;
            for (let l = 0; l <= lMax; l += step) {
                const d = (2 * l * num(v.I) * rho) / Math.max(num(v.A), 0.0001);
                points.push({
                    distance: Math.round(l),
                    drop: Number(d.toFixed(3)),
                    limit: Number((num(v.phase) * 0.03).toFixed(3)),
                });
            }
            return {
                primary: { label: "Voltage Drop", value: round(drop, 2), unit: "V" },
                breakdown: [
                    { label: "Drop Percentage", value: round(pct, 2), unit: "%" },
                    { label: "Recommended Limit", value: 3, unit: "%" },
                    { label: "Voltage at Load", value: round(num(v.phase) - drop, 2), unit: "V" },
                ],
                notes: pct > 3 ? "Exceeds 3% recommended limit — increase conductor size." : "Within recommended limits.",
                chart: {
                    id: "voltage-drop",
                    type: "line",
                    title: "Voltage drop vs cable length",
                    subtitle: num(v.I) + " A · " + num(v.A) + " mm\u00b2 · " + v.material,
                    data: points,
                    xKey: "distance",
                    yKey: "drop",
                    yKey2: "limit",
                    yKeyLabel: "V drop (V)",
                    yKey2Label: "3 % limit",
                    xLabel: "One-way length (m)",
                    yLabel: "V drop",
                    marker: { x: Math.round(num(v.L)), y: Number(drop.toFixed(3)), label: "now" },
                    note: "Dashed green line = 3 % drop ceiling per IEC 60364-5-52.",
                },
            };
        },
        formula: {
            equation: "V_drop = (2 × L × I × ρ) / A",
            explanation: "Where L is one-way length (m), I is current (A), ρ is resistivity (Ω·mm²/m), A is conductor cross-section (mm²).",
        },
        examples: [{ title: "16 A, 30 m, 2.5 mm² copper", inputs: {}, result: "≈ 6.7 V (2.9%)" }],
        faqs: [{ q: "What is the IEC limit?", a: "IEC 60364-5-52 recommends 3% for lighting and 5% for other circuits." }],
        relatedIds: ["wire-size", "ohms-law", "elec-load"],
        tags: ["voltage drop", "wire"],
        flags: { trending: true, popular: true, featured: true, newAdded: false },
    },
    {
        id: "wire-size",
        slug: "wire-size-calculator",
        title: "Wire Size Calculator",
        shortTitle: "Wire Size",
        category: "electrical",
        icon: "Plugs",
        iconColor: "text-orange-500 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Recommended copper conductor cross-section for a given current and max drop.",
        longDescription: "Calculates the minimum copper conductor cross-section required to keep voltage drop within the chosen percentage.",
        inputs: [
            { name: "I", label: "Current", type: "number", unit: "A", default: 16, min: 0, step: 0.1 },
            { name: "L", label: "One-way Length", type: "number", unit: "m", default: 30, min: 0, step: 0.1 },
            { name: "V", label: "System Voltage", type: "number", unit: "V", default: 230, min: 0, step: 1 },
            { name: "maxDrop", label: "Max Drop", type: "number", unit: "%", default: 3, min: 1, max: 10, step: 0.1 },
            {
                name: "material",
                label: "Material",
                type: "select",
                default: "Cu",
                options: [
                    { value: "Cu", label: "Copper" },
                    { value: "Al", label: "Aluminium" },
                ],
            },
        ],
        compute: (v) => {
            const rho = v.material === "Al" ? 0.028 : 0.0175;
            const Vdrop = (num(v.maxDrop) / 100) * num(v.V);
            const minA = (2 * num(v.L) * num(v.I) * rho) / Vdrop;
            const sizes = [1, 1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
            const rec = sizes.find((s) => s >= minA) || 120;
            return {
                primary: { label: "Recommended Conductor", value: rec, unit: "mm²" },
                breakdown: [
                    { label: "Minimum Cross-section", value: round(minA, 2), unit: "mm²" },
                    { label: "Allowed Drop", value: round(Vdrop, 2), unit: "V" },
                ],
            };
        },
        formula: { equation: "A_min = (2 × L × I × ρ) / V_drop", explanation: "Inverse of voltage-drop formula." },
        examples: [{ title: "16 A, 30 m, 3% drop", inputs: {}, result: "2.5 mm² copper" }],
        faqs: [{ q: "What about ampacity?", a: "Always also check the conductor's ampacity rating (e.g. IEC 60364 / NEC tables) — choose the larger of the two." }],
        relatedIds: ["voltage-drop", "elec-load", "ohms-law"],
        tags: ["wire", "cable", "size"],
        flags: { trending: false, popular: true, featured: false, newAdded: false },
    },
    {
        id: "elec-load",
        slug: "electrical-load-calculator",
        title: "Electrical Load Calculator",
        shortTitle: "Load Estimate",
        category: "electrical",
        icon: "Gauge",
        iconColor: "text-yellow-700 dark:text-yellow-400",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Estimate household / office connected load and recommended sanctioned demand.",
        longDescription: "Sum the connected load of typical loads. Apply a diversity factor to find the recommended sanctioned demand.",
        inputs: [
            { name: "lights", label: "Lights × 15 W", type: "number", default: 12, min: 0, step: 1 },
            { name: "fans", label: "Fans × 75 W", type: "number", default: 6, min: 0, step: 1 },
            { name: "ac", label: "1.5-ton ACs × 1500 W", type: "number", default: 2, min: 0, step: 1 },
            { name: "fridge", label: "Refrigerators × 200 W", type: "number", default: 1, min: 0, step: 1 },
            { name: "tv", label: "TV × 150 W", type: "number", default: 1, min: 0, step: 1 },
            { name: "geyser", label: "Geysers × 2000 W", type: "number", default: 1, min: 0, step: 1 },
            { name: "wm", label: "Washing Machine × 1000 W", type: "number", default: 1, min: 0, step: 1 },
            { name: "diversity", label: "Diversity Factor", type: "number", default: 0.6, min: 0.3, max: 1, step: 0.05 },
        ],
        compute: (v) => {
            const total =
                num(v.lights) * 15 +
                num(v.fans) * 75 +
                num(v.ac) * 1500 +
                num(v.fridge) * 200 +
                num(v.tv) * 150 +
                num(v.geyser) * 2000 +
                num(v.wm) * 1000;
            const demand = total * num(v.diversity);
            return {
                primary: { label: "Sanctioned Demand", value: round(demand / 1000, 2), unit: "kW" },
                breakdown: [
                    { label: "Connected Load", value: round(total / 1000, 2), unit: "kW" },
                    { label: "Diversity Factor", value: num(v.diversity), unit: "" },
                    { label: "Recommended Service", value: Math.ceil(demand / 1000 / 5) * 5, unit: "kW" },
                ],
            };
        },
        formula: { equation: "Demand = Σ(loads) × diversity_factor", explanation: "Diversity factor (0.5–0.7) accounts for non-simultaneous use." },
        examples: [{ title: "Typical 3-BHK", inputs: {}, result: "≈ 4.0 kW" }],
        faqs: [{ q: "What's a typical diversity factor?", a: "0.6 for residences, 0.7 for offices, 0.8 for commercial spaces." }],
        relatedIds: ["ohms-law", "voltage-drop", "wire-size"],
        tags: ["load", "demand", "kw"],
        flags: { trending: false, popular: true, featured: true, newAdded: false },
    },
    {
        id: "conduit-fill",
        slug: "conduit-fill-calculator",
        title: "Conduit Fill Calculator",
        shortTitle: "Conduit Fill",
        category: "electrical",
        icon: "TubeBent",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Check whether a number of cables will fit a given conduit per NEC 40% fill rule.",
        longDescription: "Compute total cable cross-section and compare with 40% of internal conduit area to ensure compliance.",
        inputs: [
            { name: "conduitID", label: "Conduit Internal Diameter", type: "number", unit: "mm", default: 20, min: 0, step: 1 },
            { name: "cableOD", label: "Cable Outer Diameter", type: "number", unit: "mm", default: 7, min: 0, step: 0.1 },
            { name: "cables", label: "Number of Cables", type: "number", default: 4, min: 1, step: 1 },
        ],
        compute: (v) => {
            const conduitA = (Math.PI / 4) * Math.pow(num(v.conduitID), 2);
            const cableA = (Math.PI / 4) * Math.pow(num(v.cableOD), 2) * num(v.cables);
            const fill = (cableA / conduitA) * 100;
            const allowed = conduitA * 0.4;
            return {
                primary: { label: "Conduit Fill", value: round(fill, 1), unit: "%" },
                breakdown: [
                    { label: "Conduit Area", value: round(conduitA, 1), unit: "mm²" },
                    { label: "Total Cable Area", value: round(cableA, 1), unit: "mm²" },
                    { label: "Allowed (40%)", value: round(allowed, 1), unit: "mm²" },
                ],
                notes: fill > 40 ? "Exceeds 40% NEC limit — use larger conduit." : "Within NEC 40% limit.",
            };
        },
        formula: { equation: "Fill = (n × π/4 × OD²) / (π/4 × ID²)", explanation: "NEC limits multi-cable conduits to 40% fill." },
        examples: [{ title: "4 × 7 mm cables in 20 mm conduit", inputs: {}, result: "49% — too tight" }],
        faqs: [{ q: "Why 40%?", a: "Allows heat dissipation and pulling clearance for multiple conductors." }],
        relatedIds: ["wire-size", "elec-load"],
        tags: ["conduit", "nec", "fill"],
        flags: { trending: false, popular: false, featured: false, newAdded: true },
    },
    /* ============================================================
       NEW ELECTRICAL CALCULATORS (10) — added 2026-02
       ============================================================ */
    {
        id: "power-kw-hp",
        slug: "kw-to-hp-calculator",
        title: "kW ↔ HP Power Calculator",
        shortTitle: "kW / HP",
        category: "electrical",
        icon: "BatteryCharging",
        iconColor: "text-yellow-700 dark:text-yellow-300",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Convert between kilowatts (kW), horsepower (metric/electric/mechanical) and BTU/h.",
        longDescription:
            "Switch motor and appliance ratings between kW, HP and BTU/h. Supports the three major HP definitions: electric (746 W), mechanical/imperial (745.7 W) and metric (735.5 W).",
        inputs: [
            { name: "value", label: "Power Value", type: "number", unit: "", default: 5, min: 0, step: 0.1 },
            { name: "fromUnit", label: "From Unit", type: "select", default: "kw", options: [
                { value: "kw", label: "kW" },
                { value: "hp_e", label: "HP (electric, 746 W)" },
                { value: "hp_m", label: "HP (mechanical, 745.7 W)" },
                { value: "hp_metric", label: "HP (metric, 735.5 W)" },
                { value: "btu", label: "BTU/h" },
                { value: "watt", label: "W" },
            ] },
        ],
        compute: (v) => {
            const x = num(v.value);
            // Convert input to watts first
            const toW = { kw: 1000, hp_e: 746, hp_m: 745.7, hp_metric: 735.5, btu: 0.293071, watt: 1 };
            const w = x * (toW[v.fromUnit] || 1);
            return {
                primary: { label: "Result", value: round(w / 1000, 4), unit: "kW" },
                breakdown: [
                    { label: "Watts", value: round(w, 1), unit: "W" },
                    { label: "HP (electric)", value: round(w / 746, 4), unit: "HP" },
                    { label: "HP (mechanical)", value: round(w / 745.7, 4), unit: "HP" },
                    { label: "HP (metric / PS)", value: round(w / 735.5, 4), unit: "PS" },
                    { label: "BTU/h", value: round(w / 0.293071, 1), unit: "BTU/h" },
                    { label: "Joule/sec", value: round(w, 1), unit: "J/s" },
                ],
            };
        },
        formula: {
            equation: "1 kW = 1.341 HP_e = 1.359 HP_metric = 3412 BTU/h",
            explanation:
                "1 HP definitions: electric = 746 W (US motor nameplate), mechanical = 745.7 W (UK/imperial), metric/PS = 735.5 W (Europe & India). BTU/h is the HVAC unit (1 W = 3.412 BTU/h).",
        },
        examples: [{ title: "5 kW", inputs: { value: 5, fromUnit: "kw" }, result: "≈ 6.7 HP electric" }],
        faqs: [
            { q: "Which HP is on Indian motor labels?", a: "Indian/European motors normally state metric HP (PS) = 735.5 W." },
            { q: "BTU/h vs Watts?", a: "1 W = 3.412 BTU/h. Air conditioner ratings often use BTU/h." },
        ],
        relatedIds: ["watts-to-amps", "elec-load", "ohms-law", "energy-cost"],
        tags: ["kw", "hp", "watts", "convert", "motor"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "watts-to-amps",
        slug: "watts-to-amps-calculator",
        title: "Watts ↔ Amps Converter",
        shortTitle: "Watts to Amps",
        category: "electrical",
        icon: "Plug",
        iconColor: "text-amber-600 dark:text-amber-400",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Convert watts to amps (and back) for DC, single-phase AC and three-phase AC circuits.",
        longDescription:
            "Calculate the current draw of any appliance given its wattage and supply voltage. Supports DC, single-phase AC (with power factor) and three-phase AC (line-to-line voltage with √3 factor).",
        inputs: [
            { name: "watts", label: "Power", type: "number", unit: "W", default: 2200, min: 0, step: 10 },
            { name: "voltage", label: "Voltage", type: "number", unit: "V", default: 230, min: 1, step: 1 },
            { name: "type", label: "Supply Type", type: "select", default: "ac1", options: [
                { value: "dc", label: "DC" },
                { value: "ac1", label: "AC Single-Phase" },
                { value: "ac3", label: "AC Three-Phase (V is line-to-line)" },
            ] },
            { name: "pf", label: "Power Factor (AC)", type: "number", unit: "", default: 0.85, min: 0.1, max: 1, step: 0.05 },
        ],
        compute: (v) => {
            const W = num(v.watts);
            const V = num(v.voltage, 1);
            const pf = num(v.pf, 1);
            let I;
            if (v.type === "dc") I = W / V;
            else if (v.type === "ac3") I = W / (Math.sqrt(3) * V * pf);
            else I = W / (V * pf);
            // VA / kVA
            const VA = v.type === "dc" ? W : I * V * (v.type === "ac3" ? Math.sqrt(3) : 1);
            return {
                primary: { label: "Current", value: round(I, 2), unit: "A" },
                breakdown: [
                    { label: "Apparent Power VA", value: round(VA, 1), unit: "VA" },
                    { label: "Apparent Power kVA", value: round(VA / 1000, 3), unit: "kVA" },
                    { label: "Real Power kW", value: round(W / 1000, 3), unit: "kW" },
                    { label: "Power Factor", value: pf, unit: "" },
                    { label: "Recommended Breaker (1.25×)", value: round(I * 1.25, 1), unit: "A" },
                ],
            };
        },
        formula: {
            equation: "DC: I = W/V;  1-φ: I = W/(V·pf);  3-φ: I = W/(√3·V·pf)",
            explanation:
                "Real power W equals voltage × current × power factor. For three-phase loads, use line-to-line voltage and the √3 factor. Always size breakers ≥ 1.25 × continuous current per NEC 215.3.",
        },
        examples: [
            { title: "2200 W kettle on 230 V single-phase, pf 1", inputs: { watts: 2200, voltage: 230, type: "ac1", pf: 1 }, result: "9.57 A" },
            { title: "5 kW motor on 415 V 3-φ, pf 0.85", inputs: { watts: 5000, voltage: 415, type: "ac3", pf: 0.85 }, result: "8.18 A" },
        ],
        faqs: [
            { q: "What pf to use for resistive loads?", a: "1.0 — heaters, kettles, incandescent bulbs are nearly purely resistive." },
            { q: "Motors?", a: "Use 0.8 for small motors (<5 HP), 0.85 for medium, 0.9 for large efficient motors." },
        ],
        relatedIds: ["power-kw-hp", "ohms-law", "wire-size", "elec-load"],
        tags: ["watts", "amps", "current", "convert"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "three-phase-power",
        slug: "three-phase-power-calculator",
        title: "Three-Phase Power Calculator",
        shortTitle: "3-Phase Power",
        category: "electrical",
        icon: "WaveSine",
        iconColor: "text-purple-600 dark:text-purple-400",
        iconBg: "bg-purple-100 dark:bg-purple-950/40",
        description: "Compute real (kW), reactive (kVAR) and apparent (kVA) power in a balanced 3-phase circuit.",
        longDescription:
            "Given line voltage, line current and power factor, output the real, reactive and apparent power. Useful for transformer sizing, motor selection, and capacitor bank planning.",
        inputs: [
            { name: "voltageLL", label: "Line-to-Line Voltage", type: "number", unit: "V", default: 415, min: 1, step: 1 },
            { name: "current", label: "Line Current", type: "number", unit: "A", default: 50, min: 0, step: 0.1 },
            { name: "pf", label: "Power Factor", type: "number", unit: "", default: 0.85, min: 0.1, max: 1, step: 0.01 },
        ],
        compute: (v) => {
            const VLL = num(v.voltageLL, 1);
            const I = num(v.current);
            const pf = num(v.pf, 1);
            const apparentVA = Math.sqrt(3) * VLL * I;
            const realW = apparentVA * pf;
            const reactiveVAR = apparentVA * Math.sqrt(Math.max(1 - pf * pf, 0));
            const phaseV = VLL / Math.sqrt(3);
            return {
                primary: { label: "Real Power", value: round(realW / 1000, 2), unit: "kW" },
                breakdown: [
                    { label: "Apparent Power", value: round(apparentVA / 1000, 2), unit: "kVA" },
                    { label: "Reactive Power", value: round(reactiveVAR / 1000, 2), unit: "kVAR" },
                    { label: "Phase Voltage Vph", value: round(phaseV, 1), unit: "V" },
                    { label: "Power Factor", value: pf, unit: "" },
                    { label: "Phase Angle θ", value: round((Math.acos(pf) * 180) / Math.PI, 1), unit: "°" },
                ],
            };
        },
        formula: {
            equation: "S = √3·V_LL·I;  P = S·pf;  Q = S·√(1-pf²)",
            explanation:
                "In a balanced 3-φ system, the apparent power is √3 times the line voltage times line current. Real power is S × cosφ; reactive power is S × sinφ. Phase voltage is V_LL ÷ √3.",
        },
        examples: [{ title: "415 V, 50 A, pf 0.85", inputs: {}, result: "≈ 30.55 kW (35.94 kVA)" }],
        faqs: [
            { q: "Why √3?", a: "Three currents 120° apart add vectorially with a √3 factor in line-to-line measurements." },
            { q: "Capacitor sizing?", a: "Q_capacitor = P × (tan φ_old − tan φ_new). See our Power Factor Correction calculator." },
        ],
        relatedIds: ["transformer-kva", "watts-to-amps", "power-factor", "elec-load"],
        tags: ["three phase", "kva", "kw", "kvar"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "transformer-kva",
        slug: "transformer-kva-calculator",
        title: "Transformer kVA Sizing",
        shortTitle: "Transformer kVA",
        category: "electrical",
        icon: "LightningA",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Size a transformer (kVA) and find primary/secondary full-load currents.",
        longDescription:
            "Pick the next standard transformer kVA from a 1-φ or 3-φ load, given its operating voltage and a diversity / future-load factor. Returns both primary and secondary full-load currents.",
        inputs: [
            { name: "loadKW", label: "Connected Load", type: "number", unit: "kW", default: 100, min: 0, step: 1 },
            { name: "pf", label: "Power Factor", type: "number", unit: "", default: 0.85, min: 0.1, max: 1, step: 0.01 },
            { name: "diversity", label: "Diversity Factor", type: "number", unit: "", default: 0.8, min: 0.3, max: 1, step: 0.05, help: "Fraction of load running simultaneously" },
            { name: "growth", label: "Future Growth", type: "number", unit: "%", default: 25, min: 0, max: 100, step: 5 },
            { name: "phase", label: "Phase", type: "select", default: "3", options: [
                { value: "1", label: "1-phase" },
                { value: "3", label: "3-phase" },
            ] },
            { name: "vPrim", label: "Primary Voltage", type: "number", unit: "V", default: 11000, min: 1, step: 1 },
            { name: "vSec", label: "Secondary Voltage", type: "number", unit: "V", default: 415, min: 1, step: 1 },
        ],
        compute: (v) => {
            const kW = num(v.loadKW);
            const pf = num(v.pf, 1);
            const div = num(v.diversity, 1);
            const growth = 1 + num(v.growth, 0) / 100;
            const designKVA = (kW / pf) * div * growth;
            // Round to next standard size
            const standards = [10, 15, 25, 50, 100, 160, 200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600, 2000];
            const stdKVA = standards.find((s) => s >= designKVA) || Math.ceil(designKVA / 100) * 100;
            const sqrtFactor = v.phase === "3" ? Math.sqrt(3) : 1;
            const Iprim = (stdKVA * 1000) / (sqrtFactor * num(v.vPrim, 1));
            const Isec = (stdKVA * 1000) / (sqrtFactor * num(v.vSec, 1));
            return {
                primary: { label: "Recommended Transformer", value: stdKVA, unit: "kVA" },
                breakdown: [
                    { label: "Design Calculation", value: round(designKVA, 1), unit: "kVA" },
                    { label: "Primary Full-Load Current", value: round(Iprim, 1), unit: "A" },
                    { label: "Secondary Full-Load Current", value: round(Isec, 1), unit: "A" },
                    { label: "Real Load × Diversity × Growth", value: round(kW * div * growth, 1), unit: "kW" },
                    { label: "Apparent Power", value: round((kW * div * growth) / pf, 1), unit: "kVA" },
                ],
                notes: "Standard sizes per IS 1180 / IEC 60076. Always include a 25 % future growth margin.",
            };
        },
        formula: {
            equation: "kVA = (kW / pf) × diversity × (1 + growth);  I = kVA·1000 / (√3·V) for 3-φ",
            explanation:
                "Apparent power kVA accounts for power factor. Diversity captures non-coincident loads, future growth pads for expansion. Standard sizes (IS 1180 Part 1) jump in IS-rounded steps.",
        },
        examples: [{ title: "100 kW, pf 0.85, div 0.8, +25 %, 3-φ 11 kV/415 V", inputs: {}, result: "≈ 117.6 kVA → next std 160 kVA" }],
        faqs: [
            { q: "Why diversity factor?", a: "Not every load runs at the same instant. Use 0.6–0.8 for residential, 0.7–0.9 for industrial." },
            { q: "Future growth %?", a: "25 % is industry standard. Increase to 50 % for expanding facilities." },
        ],
        relatedIds: ["three-phase-power", "elec-load", "watts-to-amps", "power-factor"],
        tags: ["transformer", "kva", "sizing", "design"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "battery-backup",
        slug: "battery-backup-calculator",
        title: "Battery Backup / Runtime Calculator",
        shortTitle: "Battery Backup",
        category: "solar-energy",
        icon: "BatteryFull",
        iconColor: "text-green-700 dark:text-green-400",
        iconBg: "bg-green-100 dark:bg-green-950/40",
        description: "Compute backup hours and required Ah from load wattage and battery bank capacity.",
        longDescription:
            "Estimate runtime (hours) for an inverter / UPS / off-grid system, or size the battery bank for a target backup. Considers DOD (depth-of-discharge), inverter efficiency and battery voltage.",
        inputs: [
            { name: "load", label: "Load", type: "number", unit: "W", default: 600, min: 1, step: 10 },
            { name: "ah", label: "Battery Ah Capacity", type: "number", unit: "Ah", default: 150, min: 1, step: 1 },
            { name: "voltage", label: "Battery Voltage", type: "number", unit: "V", default: 12, min: 6, step: 6, help: "12 V, 24 V or 48 V" },
            { name: "qty", label: "Batteries in Series", type: "number", unit: "", default: 1, min: 1, step: 1 },
            { name: "dod", label: "Usable DOD", type: "number", unit: "%", default: 70, min: 30, max: 100, step: 5 },
            { name: "eff", label: "Inverter Efficiency", type: "number", unit: "%", default: 85, min: 50, max: 99, step: 1 },
        ],
        compute: (v) => {
            const load = num(v.load);
            const ah = num(v.ah);
            const V = num(v.voltage);
            const qty = num(v.qty, 1);
            const dod = num(v.dod, 70) / 100;
            const eff = num(v.eff, 85) / 100;
            const usableWh = ah * V * qty * dod;
            const hours = (usableWh * eff) / load;
            return {
                primary: { label: "Backup Time", value: round(hours, 2), unit: "h" },
                breakdown: [
                    { label: "Total Battery Wh", value: round(ah * V * qty, 0), unit: "Wh" },
                    { label: "Usable Wh (after DOD)", value: round(usableWh, 0), unit: "Wh" },
                    { label: "Backup Time", value: round(hours * 60, 0), unit: "min" },
                    { label: "kWh Consumption", value: round((load * hours) / 1000, 3), unit: "kWh" },
                    { label: "Effective Capacity", value: round(usableWh * eff, 0), unit: "Wh" },
                ],
                notes: "Lead-acid: stay above 50 % DOD for longevity. Lithium: up to 90 % DOD is OK.",
            };
        },
        formula: {
            equation: "Hours = (Ah × V × qty × DOD × η_inverter) / Load_W",
            explanation:
                "Multiply Ah by voltage to get watt-hours, then derate by depth-of-discharge and inverter conversion losses. Divide by load to get hours.",
        },
        examples: [{ title: "600 W load on 150 Ah / 12 V, DOD 70 %, η 85 %", inputs: {}, result: "≈ 1.79 h" }],
        faqs: [
            { q: "Why DOD matters?", a: "Discharging a lead-acid battery beyond 50 % drastically reduces its cycle life." },
            { q: "Lithium vs lead-acid runtime?", a: "Lithium gives ~30 % more usable Wh for the same nameplate Ah due to higher safe DOD." },
        ],
        relatedIds: ["solar-panel", "elec-load", "energy-cost", "power-kw-hp"],
        tags: ["battery", "ups", "runtime", "inverter"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "solar-panel",
        slug: "solar-panel-calculator",
        title: "Solar Panel Sizing Calculator",
        shortTitle: "Solar Panel",
        category: "solar-energy",
        icon: "SolarPanel",
        iconColor: "text-orange-600 dark:text-orange-400",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Size a rooftop / off-grid solar system from your daily kWh consumption.",
        longDescription:
            "Plan a solar PV system. Inputs: daily energy use, peak sun hours and panel wattage. Outputs: number of panels, system kWp, roof area required and approx. battery bank for off-grid.",
        inputs: [
            { name: "dailyKWh", label: "Daily Energy Use", type: "number", unit: "kWh", default: 15, min: 0, step: 0.5 },
            { name: "sunHours", label: "Peak Sun Hours", type: "number", unit: "h", default: 5, min: 1, max: 8, step: 0.1, help: "India avg 4-6, Sahara 6-7" },
            { name: "panelW", label: "Panel Wattage", type: "number", unit: "W", default: 540, min: 100, step: 10 },
            { name: "panelArea", label: "Panel Area", type: "number", unit: "m²", default: 2.6, min: 0.5, step: 0.1 },
            { name: "loss", label: "System Losses", type: "number", unit: "%", default: 20, min: 0, max: 50, step: 1, help: "Wiring + inverter + dust + temperature" },
            { name: "autonomy", label: "Battery Autonomy (off-grid)", type: "number", unit: "days", default: 1, min: 0, max: 5, step: 0.5 },
        ],
        compute: (v) => {
            const dailyKWh = num(v.dailyKWh);
            const sun = num(v.sunHours, 1);
            const panelW = num(v.panelW, 1);
            const area = num(v.panelArea);
            const loss = 1 - num(v.loss, 0) / 100;
            const auto = num(v.autonomy);
            const requiredKWp = dailyKWh / (sun * loss);
            const panels = Math.ceil((requiredKWp * 1000) / panelW);
            const totalArea = panels * area;
            // Battery bank Ah at 48 V, 70 % DOD
            const battWh = dailyKWh * 1000 * auto;
            const battAh48 = battWh / 48 / 0.7;
            return {
                primary: { label: "Number of Panels", value: panels, unit: "pcs" },
                breakdown: [
                    { label: "System Size", value: round(requiredKWp, 2), unit: "kWp" },
                    { label: "Actual Installed Capacity", value: round((panels * panelW) / 1000, 2), unit: "kWp" },
                    { label: "Roof Area Required", value: round(totalArea, 1), unit: "m²" },
                    { label: "Roof Area (sq ft)", value: round(totalArea * 10.764, 0), unit: "sq ft" },
                    { label: "Annual Generation", value: round(dailyKWh * 365, 0), unit: "kWh/yr" },
                    { label: "Battery Bank @ 48 V", value: auto > 0 ? round(battAh48, 0) : 0, unit: "Ah" },
                ],
                notes: "Tilt panels at latitude ± 10° for best year-round generation. Add a 30 % safety margin in cloudy regions.",
                chart: (() => {
                    // 12-month seasonality factor (Indian / North-tropical avg). Sums to ~12 over a year.
                    const monthFactors = [0.85, 0.92, 1.05, 1.15, 1.18, 1.05, 0.85, 0.78, 0.92, 1.05, 0.95, 0.85];
                    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                    const installedKWp = (panels * panelW) / 1000;
                    const data = monthFactors.map((f, i) => ({
                        month: months[i],
                        kWh: Math.round(installedKWp * sun * loss * f * 30),
                    }));
                    return {
                        id: "solar-monthly",
                        type: "bar",
                        title: "Monthly generation forecast",
                        subtitle: round(installedKWp, 2) + " kWp installed",
                        data,
                        xKey: "month",
                        yKey: "kWh",
                        yKeyLabel: "kWh / month",
                        xLabel: "",
                        yLabel: "kWh",
                        note: "Seasonal index based on N-tropical irradiance averages. Year total ≈ 365 × daily.",
                    };
                })(),
            };
        },
        formula: {
            equation: "kWp = daily kWh / (sun hours × η);  panels = ceil(kWp·1000 / panel_W)",
            explanation:
                "Peak sun hours represent the equivalent hours of full-strength irradiation per day. Divide energy demand by sun hours and system efficiency to get system size. Round panels up.",
        },
        examples: [{ title: "15 kWh/day, 5 sun-h, 540 W panels, 20 % loss", inputs: {}, result: "8 panels (~4.32 kWp), 20.8 m² roof" }],
        faqs: [
            { q: "What are peak sun hours?", a: "Hours per day when sun delivers ≥ 1 kW/m². Most of India sees 4.5-5.5; Rajasthan/Gujarat reach 5.5-6.5." },
            { q: "Grid-tie vs off-grid?", a: "Grid-tie skips batteries (set autonomy = 0). Off-grid needs battery sized for 1-3 days of autonomy." },
        ],
        relatedIds: ["battery-backup", "energy-cost", "elec-load", "power-kw-hp"],
        tags: ["solar", "pv", "renewable", "rooftop"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "cable-ampacity",
        slug: "cable-ampacity-calculator",
        title: "Cable Ampacity Calculator",
        shortTitle: "Cable Ampacity",
        category: "electrical",
        icon: "LightningSlash",
        iconColor: "text-rose-600 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Find current-carrying capacity of copper / aluminium cables and minimum required CSA.",
        longDescription:
            "Returns the IS 3961 / IEC 60364 nominal ampacity of a cable, plus the minimum required CSA for a given load. Supports copper or aluminium, single- and multi-core configurations.",
        inputs: [
            { name: "load", label: "Design Current", type: "number", unit: "A", default: 32, min: 0, step: 1 },
            { name: "metal", label: "Conductor", type: "select", default: "cu", options: [
                { value: "cu", label: "Copper" },
                { value: "al", label: "Aluminium" },
            ] },
            { name: "method", label: "Installation Method", type: "select", default: "conduit", options: [
                { value: "free", label: "Free Air (single)" },
                { value: "conduit", label: "In Conduit (3 cables)" },
                { value: "buried", label: "Direct Buried" },
            ] },
            { name: "ambient", label: "Ambient Temp", type: "number", unit: "°C", default: 35, min: 0, max: 60, step: 1 },
        ],
        compute: (v) => {
            const I = num(v.load);
            // Base ampacity table for copper at 30 °C, in conduit (IS 3961 Table 1) — A per CSA mm²
            const cuConduit = { 1.5: 18, 2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76, 25: 101, 35: 125, 50: 151, 70: 192, 95: 232, 120: 269, 150: 309, 185: 353, 240: 415 };
            const csaList = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
            const factorMetal = v.metal === "cu" ? 1 : 0.78;
            const factorMethod = v.method === "free" ? 1.20 : v.method === "buried" ? 1.10 : 1.0;
            const factorTemp = num(v.ambient) <= 30 ? 1 : num(v.ambient) <= 35 ? 0.94 : num(v.ambient) <= 40 ? 0.87 : 0.79;
            const correction = factorMetal * factorMethod * factorTemp;
            const requiredAmps = I / correction;
            const pickedCSA = csaList.find((s) => cuConduit[s] >= requiredAmps) || 240;
            const ampacity = cuConduit[pickedCSA] * correction;
            return {
                primary: { label: "Recommended CSA", value: pickedCSA, unit: "mm²" },
                breakdown: [
                    { label: "Cable Ampacity", value: round(ampacity, 1), unit: "A" },
                    { label: "De-rating Factor", value: round(correction, 2), unit: "" },
                    { label: "Required (de-rated) ≥", value: round(requiredAmps, 1), unit: "A" },
                    { label: "Material Factor", value: factorMetal, unit: "" },
                    { label: "Method Factor", value: factorMethod, unit: "" },
                    { label: "Ambient Factor", value: factorTemp, unit: "" },
                ],
                notes: "Reference: IS 3961 Part 5 / IEC 60364-5-52. Always verify with manufacturer datasheets.",
                chart: {
                    id: "cable-ampacity",
                    type: "bar",
                    title: "Ampacity by cable cross-section",
                    subtitle:  (v.metal === "cu" ? "Copper" : "Aluminium") + " · " + (v.method === "free" ? "free air" : v.method === "buried" ? "buried" : "conduit") + " · " + (num(v.ambient)) + " °C",
                    data: csaList.map((s) => ({
                        csa: `${s}`,
                        ampacity: Math.round(cuConduit[s] * correction),
                    })),
                    xKey: "csa",
                    yKey: "ampacity",
                    yKeyLabel: "Ampacity (A)",
                    xLabel: "Cross-section (mm²)",
                    yLabel: "Amps",
                    note: `Design current = ${num(v.load)} A → smallest CSA whose ampacity ≥ design = ${pickedCSA} mm².`,
                },
                notes: "Reference: IS 3961 Part 5 / IEC 60364-5-52. Always verify with manufacturer datasheets.",
            };
        },
        formula: {
            equation: "I_design / (k_metal · k_method · k_temp) ≤ I_table(CSA)",
            explanation:
                "Tabulated ampacity is a base case (Cu, 30 °C, conduit). Apply de-rating factors for aluminium, ambient temperature and laying method. Pick the next CSA that satisfies the design current.",
        },
        examples: [{ title: "32 A, copper, conduit, 35 °C", inputs: {}, result: "6 mm² (38.5 A after derating)" }],
        faqs: [
            { q: "Aluminium vs copper?", a: "Aluminium has ~78 % the ampacity of copper for the same CSA, but is ~50 % cheaper per ampere-metre." },
            { q: "Why de-rate?", a: "Higher ambient temp and grouped cables raise insulation temperature. De-rating prevents insulation degradation." },
        ],
        relatedIds: ["wire-size", "voltage-drop", "elec-load", "watts-to-amps"],
        tags: ["ampacity", "cable", "csa", "is3961"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "energy-cost",
        slug: "energy-cost-calculator",
        title: "Energy Cost (kWh) Calculator",
        shortTitle: "Energy Cost",
        category: "solar-energy",
        icon: "LightbulbFilament",
        iconColor: "text-yellow-600 dark:text-yellow-400",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Estimate daily, monthly and annual electricity bill for any appliance.",
        longDescription:
            "Punch in any appliance's wattage and hours of use, and get the energy bill at your tariff. Supports tiered tariffs and CO₂ emissions output (using grid emission factor).",
        inputs: [
            { name: "watts", label: "Power", type: "number", unit: "W", default: 1500, min: 1, step: 10 },
            { name: "hours", label: "Hours / Day", type: "number", unit: "h", default: 6, min: 0, max: 24, step: 0.5 },
            { name: "days", label: "Days / Month", type: "number", unit: "", default: 30, min: 1, max: 31, step: 1 },
            { name: "tariff", label: "Tariff", type: "number", unit: "/ kWh", default: 8, min: 0, step: 0.1, help: "Currency-agnostic" },
            { name: "co2Factor", label: "CO₂ Factor", type: "number", unit: "kg/kWh", default: 0.82, min: 0, max: 1.5, step: 0.01, help: "0.82 India avg, 0.43 US avg, 0.05 France" },
        ],
        compute: (v) => {
            const W = num(v.watts);
            const h = num(v.hours);
            const days = num(v.days, 30);
            const tariff = num(v.tariff);
            const co2 = num(v.co2Factor);
            const dailyKWh = (W * h) / 1000;
            const monthlyKWh = dailyKWh * days;
            const yearlyKWh = dailyKWh * 365;
            return {
                primary: { label: "Monthly Bill", value: round(monthlyKWh * tariff, 2), unit: "" , money: true },
                breakdown: [
                    { label: "Daily Consumption", value: round(dailyKWh, 3), unit: "kWh" },
                    { label: "Monthly Consumption", value: round(monthlyKWh, 1), unit: "kWh" },
                    { label: "Yearly Consumption", value: round(yearlyKWh, 0), unit: "kWh" },
                    { label: "Daily Bill", value: round(dailyKWh * tariff, 2), unit: "" , money: true },
                    { label: "Yearly Bill", value: round(yearlyKWh * tariff, 0), unit: "" , money: true },
                    { label: "CO₂ Emitted Yearly", value: round(yearlyKWh * co2, 1), unit: "kg" },
                ],
            };
        },
        formula: {
            equation: "kWh = W × h / 1000;  Cost = kWh × tariff",
            explanation:
                "Multiply power by hours to get watt-hours, divide by 1000 for kWh. Then multiply by your local per-unit electricity tariff.",
        },
        examples: [{ title: "1.5 kW heater, 6 h/day, 30 days, rate=8/unit", inputs: {}, result: "270 kWh → 2160 / month" }],
        faqs: [
            { q: "How to lower the bill?", a: "Switch to inverter ACs, LED lighting, and time-of-day tariffs where available. A 5-star appliance saves 20-30 %." },
            { q: "kWh vs units?", a: "1 unit = 1 kWh. The terms are interchangeable on bills." },
        ],
        relatedIds: ["power-kw-hp", "watts-to-amps", "led-lumens", "elec-load"],
        tags: ["bill", "kwh", "energy", "co2"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "power-factor",
        slug: "power-factor-correction-calculator",
        title: "Power Factor Correction Calculator",
        shortTitle: "Power Factor",
        category: "electrical",
        icon: "Atom",
        iconColor: "text-indigo-600 dark:text-indigo-400",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Calculate the kVAR capacitor bank required to improve power factor.",
        longDescription:
            "Use to size capacitor banks that move pf from existing to target (typically 0.95 lag). Reduces utility penalties, transformer losses and frees-up kVA capacity.",
        inputs: [
            { name: "kw", label: "Real Power", type: "number", unit: "kW", default: 100, min: 0, step: 1 },
            { name: "pfOld", label: "Existing pf", type: "number", unit: "", default: 0.75, min: 0.1, max: 1, step: 0.01 },
            { name: "pfNew", label: "Target pf", type: "number", unit: "", default: 0.95, min: 0.1, max: 1, step: 0.01 },
        ],
        compute: (v) => {
            const P = num(v.kw);
            const old = num(v.pfOld, 1);
            const tgt = num(v.pfNew, 1);
            const tanOld = Math.tan(Math.acos(old));
            const tanNew = Math.tan(Math.acos(tgt));
            const Qc = P * (tanOld - tanNew); // kVAR
            const sOld = P / old;
            const sNew = P / tgt;
            const kvaSaved = sOld - sNew;
            return {
                primary: { label: "Capacitor Required", value: round(Qc, 2), unit: "kVAR" },
                breakdown: [
                    { label: "Apparent Power Old (kVA)", value: round(sOld, 2), unit: "kVA" },
                    { label: "Apparent Power New (kVA)", value: round(sNew, 2), unit: "kVA" },
                    { label: "kVA Saved", value: round(kvaSaved, 2), unit: "kVA" },
                    { label: "tan φ_old → tan φ_new", value: `${round(tanOld, 3)} → ${round(tanNew, 3)}`, unit: "" },
                    { label: "Annual Demand Savings (typical)", value: round(kvaSaved * 12 * 250, 0), unit: "" , money: true },
                ],
                notes: "250/kVA/month is a typical Indian DISCOM demand charge — adjust to your tariff.",
            };
        },
        formula: {
            equation: "Qc = P × (tan φ_old − tan φ_new)",
            explanation:
                "Capacitors supply leading reactive power. Adding Qc kVAR reduces the reactive demand from utility and lifts pf. Stay below pf = 1 to avoid leading-pf penalties.",
        },
        examples: [{ title: "100 kW @ 0.75 → 0.95", inputs: {}, result: "≈ 55.3 kVAR" }],
        faqs: [
            { q: "Why correct pf?", a: "Avoid utility penalties, lower I²R losses, free transformer/cable capacity, increase plant efficiency." },
            { q: "Fixed vs auto bank?", a: "Auto power factor controllers (APFC) switch capacitors in steps to match real-time load — recommended above 50 kVAR." },
        ],
        relatedIds: ["three-phase-power", "transformer-kva", "watts-to-amps"],
        tags: ["pf", "capacitor", "kvar", "correction"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "led-lumens",
        slug: "led-lumens-calculator",
        title: "LED Lighting / Lumens Calculator",
        shortTitle: "LED Lumens",
        category: "electrical",
        icon: "SunDim",
        iconColor: "text-amber-500 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Compute the number of LED fixtures and total wattage needed to light a room to required lux.",
        longDescription:
            "Plan a lighting scheme. From room area, target illuminance (lux) and fixture lumen output, calculate the number of fixtures, total wattage and bill.",
        inputs: [
            { name: "area", label: "Room Area", type: "number", unit: "m²", default: 25, min: 1, step: 0.5 },
            { name: "lux", label: "Required Illuminance", type: "number", unit: "lx", default: 300, min: 50, max: 2000, step: 10, help: "Living room 150-300, office 300-500, kitchen 500" },
            { name: "lpw", label: "Fixture Efficacy", type: "number", unit: "lm/W", default: 100, min: 60, max: 200, step: 5 },
            { name: "fixtureLm", label: "Fixture Output", type: "number", unit: "lm", default: 1200, min: 100, step: 50 },
            { name: "MF", label: "Maintenance Factor", type: "number", unit: "", default: 0.8, min: 0.5, max: 1, step: 0.05, help: "Light loss factor over time" },
            { name: "UF", label: "Utilization Factor", type: "number", unit: "", default: 0.6, min: 0.3, max: 1, step: 0.05, help: "Room reflectance & geometry" },
        ],
        compute: (v) => {
            const A = num(v.area);
            const lx = num(v.lux);
            const lpw = num(v.lpw, 1);
            const lmFix = num(v.fixtureLm, 1);
            const MF = num(v.MF, 0.8);
            const UF = num(v.UF, 0.6);
            const totalLm = (lx * A) / (MF * UF);
            const fixtures = Math.ceil(totalLm / lmFix);
            const totalW = (fixtures * lmFix) / lpw;
            return {
                primary: { label: "Fixtures Needed", value: fixtures, unit: "pcs" },
                breakdown: [
                    { label: "Total Lumens Required", value: round(totalLm, 0), unit: "lm" },
                    { label: "Total Power", value: round(totalW, 1), unit: "W" },
                    { label: "Watts per m²", value: round(totalW / A, 2), unit: "W/m²" },
                    { label: "Daily Energy (8 h)", value: round((totalW * 8) / 1000, 2), unit: "kWh" },
                    { label: "Monthly Energy (8 h × 30)", value: round((totalW * 8 * 30) / 1000, 1), unit: "kWh" },
                ],
                notes: "Reference IS 3646 / IES Handbook — task-specific lux: writing 500, drafting 750, surgery 1000+.",
            };
        },
        formula: {
            equation: "Total lm = (lux × area) / (MF × UF);  Fixtures = ceil(total lm / fixture lm)",
            explanation:
                "Lumens-method (zonal cavity simplified): required lumens = lux × area, divided by maintenance factor (dust, ageing) and utilization factor (room shape & reflectance).",
        },
        examples: [{ title: "25 m² living room @ 300 lx, 1200 lm fixtures", inputs: {}, result: "≈ 13 fixtures (156 W total)" }],
        faqs: [
            { q: "Lux levels?", a: "150-300 living, 300-500 office, 500-750 kitchen, 1000 detailed inspection. Always verify with luxmeter on commissioning." },
            { q: "Why MF and UF?", a: "MF (≈0.8) accounts for dust and lumen depreciation. UF (0.4-0.7) accounts for fixture efficiency and room reflectance." },
        ],
        relatedIds: ["energy-cost", "elec-load", "power-kw-hp"],
        tags: ["led", "lumens", "lux", "lighting"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
