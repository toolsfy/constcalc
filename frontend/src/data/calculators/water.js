/* eslint-disable no-unused-vars */
import { round, num } from "./_helpers";

// CalcStructCost.com — Water & Drainage NEW calculators (5)
// Note: 4 additional calcs (pipe-flow, flow-rate, pipe-pressure, sump-tank) live in
// plumbing.js but their `category` field is now "water-drainage" so they appear here.
// Real engineering: Manning's equation for partially-full sewers, rational method
// Q = C·i·A for storm runoff, ET-based irrigation per FAO-56, sump pump head curves.

export const waterCalculators = [
    {
        id: "rainwater-harvesting",
        slug: "rainwater-harvesting-calculator",
        title: "Rainwater Harvesting Calculator",
        shortTitle: "Rainwater Harvesting",
        category: "water-drainage",
        icon: "Plant",
        iconColor: "text-green-700 dark:text-green-300",
        iconBg: "bg-green-100 dark:bg-green-950/40",
        description: "Annual rainwater harvested from a rooftop, recommended storage tank and recharge pit.",
        longDescription:
            "Estimate annual rainwater capture: A × R × runoff coefficient. Returns annual yield in litres + kL, recommended storage capacity (one rainy-day = 90th percentile event) and recharge pit volume per CGWB.",
        inputs: [
            { name: "roofArea", label: "Roof Catchment Area", type: "number", unit: "m²", default: 100, min: 0, step: 1 },
            { name: "rainfall", label: "Annual Rainfall", type: "number", unit: "mm/yr", default: 1000, min: 100, max: 5000, step: 25, help: "Delhi 800, Bengaluru 970, Mumbai 2400, Cherrapunji 11800" },
            { name: "roofType", label: "Roof Type", type: "select", default: "concrete", options: [
                { value: "concrete", label: "RCC / Concrete (0.85)" },
                { value: "metal", label: "Metal / GI Sheet (0.9)" },
                { value: "tile", label: "Tiled (0.8)" },
                { value: "asphalt", label: "Asphalt Shingle (0.85)" },
                { value: "thatched", label: "Thatched (0.4)" },
            ] },
            { name: "firstFlush", label: "First-Flush Diversion", type: "number", unit: "mm", default: 2, min: 0, max: 10, step: 0.5, help: "First 1-2 mm rinses dust off roof" },
            { name: "tankDays", label: "Storage Days", type: "number", unit: "days", default: 7, min: 1, max: 60, step: 1 },
            { name: "useLPD", label: "Daily Demand", type: "number", unit: "L/day", default: 600, min: 0, step: 50 },
        ],
        compute: (v) => {
            const A = num(v.roofArea);
            const R = num(v.rainfall) / 1000; // m
            const cMap = { concrete: 0.85, metal: 0.90, tile: 0.80, asphalt: 0.85, thatched: 0.40 };
            const c = cMap[v.roofType] || 0.85;
            const ff = num(v.firstFlush) / 1000; // m
            const annualM3 = Math.max(A * (R - ff) * c, 0);
            const annualL = annualM3 * 1000;
            const tankL = num(v.tankDays) * num(v.useLPD);
            // Recharge pit per CGWB: 1 m³ per 25 m² roof for 1 hour at 60 mm/h
            const rechargeM3 = A / 25;
            return {
                primary: { label: "Annual Harvest", value: round(annualL, 0), unit: "litres" },
                breakdown: [
                    { label: "Annual Volume", value: round(annualM3, 2), unit: "m³" },
                    { label: "Annual Volume (kL)", value: round(annualM3, 1), unit: "kL" },
                    { label: "Daily Average", value: round(annualL / 365, 1), unit: "L/day" },
                    { label: "Recommended Storage", value: round(tankL, 0), unit: "L" },
                    { label: "Recharge Pit Volume", value: round(rechargeM3, 1), unit: "m³" },
                    { label: "Runoff Coefficient", value: c, unit: "" },
                    { label: "Bottle Equivalent", value: round(annualL / 20, 0), unit: "20-L bottles" },
                ],
                notes: "First-flush diverter (1-2 mm) rinses bird droppings & dust before water enters the tank. Mandatory in many state RWH codes.",
            };
        },
        formula: {
            equation: "V = A × (R − first_flush) × C_roof",
            explanation:
                "Annual harvest equals roof area × effective rainfall × runoff coefficient. Different roof types have different C: concrete 0.85, metal 0.9, thatched 0.4. Subtract first-flush diversion.",
            steps: [
                "Convert annual rainfall to metres.",
                "Subtract first-flush volume.",
                "Multiply by roof area and runoff coefficient.",
                "Convert to litres / kL / bottles.",
                "Size storage = days × daily demand.",
            ],
        },
        examples: [
            { title: "100 m² concrete roof, 1000 mm rainfall, 2 mm first-flush", inputs: {}, result: "≈ 84,830 L/yr (84.83 kL)" },
        ],
        faqs: [
            { q: "Worth it in low-rainfall cities?", a: "Even at 600 mm/yr a 100 m² roof yields ~50,000 L — covers ~80 days at 600 L/day. RWH cuts dependency on tankers and recharges aquifers." },
            { q: "Storage size?", a: "1-2 weeks of demand for above-ground sumps, longer for arid climates. Excess overflow should go to a recharge pit." },
        ],
        relatedIds: ["water-tank", "stormwater", "drainage", "irrigation"],
        tags: ["rainwater", "harvesting", "rwh", "cgwb"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "drainage",
        slug: "drainage-calculator",
        title: "Drainage Pipe Sizing (Manning)",
        shortTitle: "Drainage",
        category: "water-drainage",
        icon: "FlowArrow",
        iconColor: "text-cyan-700 dark:text-cyan-300",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Capacity of a sewer / drain pipe at given slope using Manning's equation.",
        longDescription:
            "Compute the full-flow capacity of a circular gravity drain using Manning: Q = (1/n)·A·R^(2/3)·S^(1/2). Returns velocity, discharge and recommended slope per IS 1742 / IPC.",
        inputs: [
            { name: "diameter", label: "Pipe Diameter", type: "number", unit: "mm", default: 150, min: 50, max: 1500, step: 25 },
            { name: "slope", label: "Slope", type: "number", unit: "%", default: 1, min: 0.05, max: 10, step: 0.05, help: "Min 1:100 (1 %) per IS 1742" },
            { name: "n", label: "Manning Roughness n", type: "number", unit: "", default: 0.013, min: 0.009, max: 0.025, step: 0.001, help: "PVC 0.009, RCC 0.013, brick 0.017" },
            { name: "fillPct", label: "Flow Depth", type: "number", unit: "%", default: 100, min: 30, max: 100, step: 5, help: "Sewers usually 50-75 % full" },
        ],
        compute: (v) => {
            const D = num(v.diameter) / 1000;
            const S = num(v.slope) / 100;
            const n = num(v.n, 0.013);
            const fill = num(v.fillPct, 100) / 100;
            // Use Manning at full-flow then apply hydraulic factors for partial fill
            const A_full = (Math.PI * D * D) / 4;
            const P_full = Math.PI * D;
            const R_full = A_full / P_full; // = D/4
            const V_full = (1 / n) * Math.pow(R_full, 2 / 3) * Math.sqrt(Math.max(0, S));
            const Q_full = V_full * A_full;
            // Partial-flow ratios (approx) for circular pipe
            // Q/Qfull at fill 50% ≈ 0.5, 75% ≈ 0.92, 100% = 1.0; V/Vfull peaks at ~94 %
            const QRatio = fill === 1 ? 1 : 0.46 * (1 - Math.cos(Math.PI * fill)) + 0.04 * fill;
            const VRatio = fill === 1 ? 1 : 1.4 * Math.sqrt(Math.max(0, fill)) * (1 - 0.5 * fill);
            const Q = Q_full * QRatio;
            const V = V_full * VRatio;
            return {
                primary: { label: "Discharge Q", value: round(Q * 1000, 2), unit: "L/s" },
                breakdown: [
                    { label: "Velocity V", value: round(V, 2), unit: "m/s" },
                    { label: "Q at full flow", value: round(Q_full * 1000, 2), unit: "L/s" },
                    { label: "Q in m³/h", value: round(Q * 3600, 1), unit: "m³/h" },
                    { label: "Q in US GPM", value: round(Q * 15850, 1), unit: "GPM" },
                    { label: "Hydraulic Radius R", value: round(R_full, 4), unit: "m" },
                    { label: "Pipe Cross-Section A", value: round(A_full * 10000, 1), unit: "cm²" },
                ],
                notes: V < 0.6 ? "⚠ Velocity below 0.6 m/s — sediment will settle. Increase slope or reduce pipe size." : V > 3 ? "⚠ Velocity above 3 m/s — pipe wear / abrasion." : "Self-cleansing velocity OK (0.6–3 m/s).",
            };
        },
        formula: {
            equation: "V = (1/n)·R^(2/3)·S^(1/2);  Q = V × A;  R = A / P (hydraulic radius)",
            explanation:
                "Manning's equation governs gravity-driven open-channel and partially-full pipe flow. n increases with roughness (smooth PVC 0.009, brick 0.017). Slope must be ≥ 1 % for self-cleansing.",
        },
        examples: [
            { title: "150 mm PVC at 1 % slope, full flow", inputs: { diameter: 150, slope: 1, n: 0.013, fillPct: 100 }, result: "Q ≈ 22.3 L/s · V ≈ 1.26 m/s" },
        ],
        faqs: [
            { q: "Min/max velocity?", a: "0.6 m/s minimum to prevent siltation (self-cleansing); 3 m/s maximum for concrete sewers (abrasion)." },
            { q: "Why not always full?", a: "Sewers are designed for 50-75 % depth at peak flow. The remaining cross-section vents sewer gases." },
        ],
        relatedIds: ["drain-slope", "pipe-flow", "stormwater", "rain-gutter"],
        tags: ["drainage", "manning", "sewer", "is1742"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "stormwater",
        slug: "stormwater-runoff-calculator",
        title: "Stormwater Runoff Calculator",
        shortTitle: "Stormwater",
        category: "water-drainage",
        icon: "DropHalf",
        iconColor: "text-blue-700 dark:text-blue-300",
        iconBg: "bg-blue-100 dark:bg-blue-950/40",
        description: "Peak runoff Q = C·i·A using the rational method — sites, plots, parking lots.",
        longDescription:
            "Rational method for peak stormwater runoff. Inputs: catchment area, surface mix (impervious / pervious), peak rainfall intensity. Outputs: Q in m³/s, L/s, GPM and recommended drain pipe diameter.",
        inputs: [
            { name: "area", label: "Catchment Area", type: "number", unit: "m²", default: 500, min: 0, step: 10 },
            { name: "imperviousPct", label: "Impervious %", type: "number", unit: "%", default: 60, min: 0, max: 100, step: 5, help: "Roof, paving, road = impervious. Lawns = pervious." },
            { name: "rainfall", label: "Rainfall Intensity", type: "number", unit: "mm/h", default: 100, min: 10, max: 300, step: 5 },
            { name: "duration", label: "Storm Duration", type: "number", unit: "min", default: 60, min: 5, max: 720, step: 5 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const imperv = num(v.imperviousPct, 0) / 100;
            // Composite C
            const c = 0.95 * imperv + 0.30 * (1 - imperv);
            const i = num(v.rainfall) / 1000 / 3600; // m/s
            const Q = c * i * A; // m³/s
            const Lps = Q * 1000;
            const m3h = Q * 3600;
            const totalVol = Q * num(v.duration, 60) * 60; // m³ over storm
            // Recommended pipe diameter at 1 % slope, n=0.013, full flow → solve Q = (1/n)·(D/4)^(2/3)·√S × π D²/4 → for D
            // Approx using D = (Q × 8 × n / (√S × π))^(3/8)
            const D = Math.pow((Q * 4 ** (2 / 3) * num(v.n || 1, 1) * 0.013) / (Math.sqrt(0.01) * Math.PI), 3 / 8);
            const dmm = Math.max(150, Math.ceil((D * 1000) / 50) * 50);
            return {
                primary: { label: "Peak Runoff Q", value: round(Lps, 2), unit: "L/s" },
                breakdown: [
                    { label: "Composite Coefficient C", value: round(c, 2), unit: "" },
                    { label: "Q in m³/s", value: round(Q, 4), unit: "m³/s" },
                    { label: "Q in m³/h", value: round(m3h, 1), unit: "m³/h" },
                    { label: "Q in GPM", value: round(Q * 15850, 0), unit: "GPM" },
                    { label: "Total Storm Volume", value: round(totalVol, 1), unit: "m³" },
                    { label: "Recommended Drain Diameter", value: dmm, unit: "mm" },
                ],
                notes: "Use 100-yr return period for major drains. Add 25 % climate-change safety factor.",
            };
        },
        formula: {
            equation: "Q = C × i × A;  C_comp = 0.95·imp + 0.30·perv",
            explanation:
                "The rational method is the standard urban-drainage equation. C is the runoff coefficient, i the rainfall intensity (m/s), A the area. Composite C blends impervious and pervious surfaces.",
        },
        examples: [
            { title: "500 m², 60 % impervious, 100 mm/h", inputs: {}, result: "C=0.69, Q ≈ 9.5 L/s, recommend ≥ 200 mm pipe" },
        ],
        faqs: [
            { q: "What rainfall to use?", a: "100-year, 5-minute return period from your local meteorological agency. India: 100-200 mm/h coastal, 80-120 inland." },
            { q: "Pervious vs impervious?", a: "Roof, road, paving = impervious (C 0.85-0.95). Lawn 0.20, dense forest 0.10. Composite C is area-weighted." },
        ],
        relatedIds: ["rain-gutter", "drainage", "rainwater-harvesting", "sump-pump"],
        tags: ["stormwater", "runoff", "rational", "drainage"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "irrigation",
        slug: "irrigation-calculator",
        title: "Irrigation Calculator",
        shortTitle: "Irrigation",
        category: "water-drainage",
        icon: "Flower",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Daily / seasonal water demand for lawns, kitchen gardens or farms (FAO-56 ET₀).",
        longDescription:
            "Compute irrigation requirement using crop ET₀ and crop coefficient Kc. Outputs litres/day, hours of run-time at chosen flow, and seasonal water budget.",
        inputs: [
            { name: "area", label: "Irrigation Area", type: "number", unit: "m²", default: 100, min: 0, step: 1 },
            { name: "et0", label: "Reference ET₀", type: "number", unit: "mm/day", default: 5, min: 1, max: 12, step: 0.1, help: "India avg 4-7; Rajasthan summer up to 9-10" },
            { name: "kc", label: "Crop Coefficient Kc", type: "select", default: "lawn", options: [
                { value: "lawn", label: "Lawn / Turf (Kc=0.8)" },
                { value: "veg", label: "Vegetable Garden (Kc=1.0)" },
                { value: "ornamental", label: "Ornamental Shrubs (Kc=0.7)" },
                { value: "tree", label: "Mature Trees (Kc=0.6)" },
                { value: "rice", label: "Paddy Rice (Kc=1.2)" },
            ] },
            { name: "efficiency", label: "Irrigation Efficiency", type: "number", unit: "%", default: 80, min: 50, max: 95, step: 5, help: "Drip 90 %, sprinkler 75 %, surface 60 %" },
            { name: "flowLPM", label: "System Flow Rate", type: "number", unit: "L/min", default: 20, min: 1, step: 1 },
        ],
        compute: (v) => {
            const A = num(v.area);
            const et = num(v.et0); // mm/day
            const kcMap = { lawn: 0.8, veg: 1.0, ornamental: 0.7, tree: 0.6, rice: 1.2 };
            const kc = kcMap[v.kc] || 0.8;
            const eff = num(v.efficiency, 80) / 100;
            const grossMm = (et * kc) / eff; // mm/day delivered
            const dailyL = grossMm * A; // L/day
            const minutes = dailyL / num(v.flowLPM, 1);
            const seasonalL = dailyL * 90; // 90 days
            return {
                primary: { label: "Daily Water Demand", value: round(dailyL, 0), unit: "L/day" },
                breakdown: [
                    { label: "ETc (crop) = ET₀ × Kc", value: round(et * kc, 2), unit: "mm/day" },
                    { label: "Gross Application", value: round(grossMm, 2), unit: "mm/day" },
                    { label: "Run-Time at System Flow", value: round(minutes, 1), unit: "minutes" },
                    { label: "90-Day Seasonal Demand", value: round(seasonalL / 1000, 2), unit: "kL" },
                    { label: "Annual Demand (365 d × avg)", value: round((dailyL * 200) / 1000, 1), unit: "kL" },
                    { label: "kWh / Day (3 m head)", value: round((dailyL * 9.81 * 3) / 3.6e6, 3), unit: "kWh" },
                ],
                notes: "ET₀ varies by season — check IMD agro-met bulletins. Drip irrigation typically halves the gross water requirement vs sprinklers.",
                chart: (() => {
                    // Monthly ET₀ index for India (Jan→Dec): cooler months lower, summer peak
                    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
                    const idx = [0.5, 0.65, 0.85, 1.05, 1.25, 1.15, 0.85, 0.80, 0.95, 0.90, 0.70, 0.55];
                    const data = idx.map((f, i) => ({
                        month: months[i],
                        litres: Math.round(((et * f) * kc / eff) * A),
                    }));
                    return {
                        id: "irrigation",
                        type: "bar",
                        title: "Monthly water demand",
                        subtitle: (A) + " m² · Kc=" + (kc) + " · ET₀ index ×0.5 to ×1.25",
                        data,
                        xKey: "month",
                        yKey: "litres",
                        yKeyLabel: "Daily L/day",
                        xLabel: "",
                        yLabel: "L/day",
                        note: "Bars use a typical N-tropical ET₀ profile centred on your input value. Hottest months drive sizing.",
                    };
                })(),
            };
        },
        formula: {
            equation: "ETc = ET₀ × Kc;  Gross_mm = ETc / efficiency;  Daily L = Gross × A",
            explanation:
                "FAO-56 single-crop coefficient method. Reference evapotranspiration ET₀ from a well-watered grass surface, crop coefficient Kc adjusts for plant type and growth stage.",
        },
        examples: [
            { title: "100 m² lawn, ET₀=5, Kc=0.8, drip 80 % eff", inputs: {}, result: "≈ 500 L/day, 25 min run at 20 LPM" },
        ],
        faqs: [
            { q: "Is Kc constant?", a: "No — varies by growth stage. Establishment Kc 0.4, mid-season peak 1.0-1.2, late season 0.6. FAO-56 has crop-specific tables." },
            { q: "How to measure ET₀?", a: "Class-A pan or weather-station Penman-Monteith. India IMD publishes monthly ET₀ maps for every district." },
        ],
        relatedIds: ["water-usage", "rainwater-harvesting", "pipe-flow", "pump-power"],
        tags: ["irrigation", "et0", "fao", "drip"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "sump-pump",
        slug: "sump-pump-calculator",
        title: "Sump Pump Calculator",
        shortTitle: "Sump Pump",
        category: "water-drainage",
        icon: "GitFork",
        iconColor: "text-indigo-700 dark:text-indigo-300",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Sump pump capacity (GPM / LPM), total head and motor HP for any basement / well.",
        longDescription:
            "Pick a pump for a sump pit. Inputs: required flow, lift height, friction losses. Outputs: total dynamic head (TDH), pump kW / HP, recommended pipe size.",
        inputs: [
            { name: "flow", label: "Required Flow", type: "number", unit: "LPM", default: 200, min: 10, step: 5 },
            { name: "vertical", label: "Vertical Lift", type: "number", unit: "m", default: 4, min: 0, step: 0.5, help: "Sump bottom to discharge outlet" },
            { name: "horizontal", label: "Horizontal Run", type: "number", unit: "m", default: 8, min: 0, step: 0.5 },
            { name: "pipeD", label: "Pipe Diameter", type: "number", unit: "mm", default: 50, min: 25, max: 200, step: 5 },
            { name: "fittings", label: "Equivalent Fittings", type: "number", unit: "m", default: 4, min: 0, step: 0.5, help: "Each 90° elbow ≈ 1 m, valve ≈ 5 m" },
            { name: "efficiency", label: "Pump Efficiency", type: "number", unit: "%", default: 70, min: 40, max: 90, step: 5 },
        ],
        compute: (v) => {
            const QLpm = num(v.flow);
            const Qm3s = QLpm / 60000;
            const D = num(v.pipeD) / 1000;
            const A = (Math.PI * D * D) / 4;
            const V = Qm3s / A;
            // Hazen-Williams friction loss h_f = 10.67 × (Q/C)^1.852 × L / D^4.87,  Q in m³/s, D in m
            const C = 130; // HDPE / PVC
            const Llin = num(v.horizontal) + num(v.vertical) + num(v.fittings);
            const h_f = (10.67 * Math.pow(Qm3s / C, 1.852) * Llin) / Math.pow(D, 4.87);
            const TDH = num(v.vertical) + h_f;
            const eff = num(v.efficiency, 70) / 100;
            // Pump power: P = ρ g Q H / η
            const kW = (1000 * 9.81 * Qm3s * TDH) / (eff * 1000);
            const HP = kW * 1.341;
            const stdHP = [0.5, 0.75, 1, 1.5, 2, 3, 5, 7.5, 10, 15].find((s) => s >= HP) || Math.ceil(HP);
            return {
                primary: { label: "Pump Motor", value: stdHP, unit: "HP" },
                breakdown: [
                    { label: "Total Dynamic Head", value: round(TDH, 2), unit: "m" },
                    { label: "Friction Head Loss", value: round(h_f, 2), unit: "m" },
                    { label: "Discharge Velocity", value: round(V, 2), unit: "m/s" },
                    { label: "Calculated Power", value: round(kW, 2), unit: "kW" },
                    { label: "Calculated Power", value: round(HP, 2), unit: "HP" },
                    { label: "Q in GPM", value: round(QLpm * 0.2642, 1), unit: "GPM" },
                ],
                notes: V < 0.6 ? "⚠ Velocity too low — increase pump or reduce pipe size." : V > 3 ? "⚠ Velocity > 3 m/s — water hammer risk; upsize pipe." : "Velocity OK.",
            };
        },
        formula: {
            equation: "TDH = vertical + h_f;  P = ρ·g·Q·TDH / η",
            explanation:
                "Total dynamic head equals static lift plus friction loss (Hazen-Williams). Pump power = density × g × flow × head ÷ efficiency. Typical sump pumps: 0.5-2 HP residential, 3-7.5 HP commercial.",
            steps: [
                "Compute discharge velocity V = Q / A.",
                "Hazen-Williams friction: h_f = 10.67 × (Q/130)^1.852 × L / D^4.87.",
                "TDH = vertical + friction.",
                "Power kW = 9.81 × Q × TDH / efficiency.",
                "Pick the next standard HP rating.",
            ],
        },
        examples: [
            { title: "200 LPM, 4 m vertical, 8 m horizontal, 50 mm pipe", inputs: {}, result: "TDH ≈ 5.6 m, 0.27 kW → 0.5 HP" },
        ],
        faqs: [
            { q: "Submersible vs pedestal?", a: "Submersible (in sump) lasts 10-15 yrs, quieter, more expensive. Pedestal (motor above water) is cheaper, easier to service, but noisier." },
            { q: "Battery backup?", a: "Mandatory in flood-prone basements — power cuts during storms when pump is needed most. Sized for 2 hrs of cycled operation." },
        ],
        relatedIds: ["sump-tank", "pump-power", "pipe-flow", "drainage", "pipe-pressure"],
        tags: ["sump", "pump", "tdh", "hp"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
