/* eslint-disable no-unused-vars */
import { round, num, safeDiv } from "./_helpers";

// NOTE: 4 entries in this file have been re-categorised to "water-drainage"
// (pipe-flow, flow-rate, pipe-pressure, sump-tank) and now appear under
// /category/water-drainage. They physically remain in plumbing.js to keep the
// git diff small. Future refactor: move them to /data/calculators/water.js.

export const plumbingCalculators = [
    {
        id: "pipe-volume",
        slug: "pipe-volume-calculator",
        title: "Pipe Volume Calculator",
        shortTitle: "Pipe Volume",
        category: "plumbing",
        icon: "Drop",
        iconColor: "text-sky-600 dark:text-sky-400",
        iconBg: "bg-sky-100 dark:bg-sky-950/40",
        description: "Internal volume of a pipe in litres, gallons and cubic metres.",
        longDescription: "Compute the internal volume of a circular pipe given internal diameter and length. Used for filling, flushing and pressure-test sizing.",
        inputs: [
            { name: "id", label: "Inside Diameter", type: "number", unit: "mm", default: 50, min: 0, step: 1 },
            { name: "length", label: "Length", type: "number", unit: "m", default: 10, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const r = num(v.id) / 2 / 1000;
            const vol = Math.PI * r * r * num(v.length); // m³
            return {
                primary: { label: "Pipe Volume", value: round(vol * 1000, 2), unit: "L" },
                breakdown: [
                    { label: "Cubic Metres", value: round(vol, 5), unit: "m³" },
                    { label: "US Gallons", value: round(vol * 264.172, 2), unit: "gal" },
                    { label: "Imp Gallons", value: round(vol * 219.969, 2), unit: "gal" },
                ],
            };
        },
        formula: { equation: "V = π × r² × L", explanation: "Standard volume of a cylinder." },
        examples: [{ title: "50 mm × 10 m", inputs: {}, result: "19.6 L" }],
        faqs: [{ q: "Inside vs outside diameter?", a: "Always use the internal diameter; outside diameter includes pipe wall thickness." }],
        relatedIds: ["pipe-flow", "pump-power", "water-pressure"],
        tags: ["pipe", "volume", "plumbing"],
        flags: { trending: false, popular: true, featured: false, newAdded: false },
    },
    {
        id: "pipe-flow",
        slug: "pipe-flow-calculator",
        title: "Pipe Flow (Hazen-Williams)",
        shortTitle: "Pipe Flow",
        category: "water-drainage",
        icon: "Waves",
        iconColor: "text-cyan-600 dark:text-cyan-400",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Flow rate through a pipe using the Hazen-Williams equation.",
        longDescription: "Calculates volumetric flow rate Q using the Hazen-Williams empirical formula. Suitable for water at room temperature.",
        inputs: [
            { name: "C", label: "Roughness Coefficient C", type: "number", default: 130, min: 50, max: 200, step: 1 },
            { name: "D", label: "Inside Diameter", type: "number", unit: "mm", default: 100, min: 0, step: 1 },
            { name: "S", label: "Hydraulic Slope (head loss / length)", type: "number", default: 0.005, min: 0, step: 0.0005 },
        ],
        compute: (v) => {
            const D = num(v.D) / 1000; // m
            const Q = 0.278 * num(v.C) * Math.pow(D, 2.63) * Math.pow(num(v.S), 0.54); // m³/s
            return {
                primary: { label: "Flow Rate", value: round(Q * 1000, 2), unit: "L/s" },
                breakdown: [
                    { label: "m³/h", value: round(Q * 3600, 2), unit: "m³/h" },
                    { label: "GPM (US)", value: round(Q * 15850.3, 1), unit: "gpm" },
                    { label: "L/min", value: round(Q * 60000, 1), unit: "L/min" },
                ],
            };
        },
        formula: {
            equation: "Q = 0.278 × C × D^2.63 × S^0.54",
            explanation: "Hazen-Williams (SI). C ≈ 130 for new cast iron, 150 for PVC, 100 for old steel.",
        },
        examples: [{ title: "PVC 100 mm, S=0.005, C=150", inputs: { C: 150, D: 100, S: 0.005 }, result: "≈ 18 L/s" }],
        faqs: [{ q: "When should I use Darcy-Weisbach instead?", a: "When you need high accuracy, non-Newtonian fluids, or high temperatures. Hazen-Williams is empirical." }],
        relatedIds: ["pipe-volume", "pump-power", "water-pressure"],
        tags: ["flow", "hazen-williams"],
        flags: { trending: false, popular: false, featured: true, newAdded: false },
    },
    {
        id: "water-pressure",
        slug: "water-pressure-calculator",
        title: "Water Pressure (Head) Calculator",
        shortTitle: "Water Pressure",
        category: "plumbing",
        icon: "Gauge",
        iconColor: "text-blue-600 dark:text-blue-400",
        iconBg: "bg-blue-100 dark:bg-blue-950/40",
        description: "Convert between water column height (m) and pressure (bar / psi / kPa).",
        longDescription: "Convert water head to pressure and vice versa using P = ρgh. Useful for sizing overhead tanks and pumps.",
        inputs: [
            { name: "head", label: "Water Head", type: "number", unit: "m", default: 10, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const h = num(v.head);
            const Pa = 1000 * 9.81 * h; // Pa
            return {
                primary: { label: "Pressure", value: round(Pa / 100000, 3), unit: "bar" },
                breakdown: [
                    { label: "kPa", value: round(Pa / 1000, 2), unit: "kPa" },
                    { label: "psi", value: round(Pa * 0.000145038, 2), unit: "psi" },
                    { label: "kg/cm²", value: round(Pa * 0.0000101972, 3), unit: "kg/cm²" },
                ],
            };
        },
        formula: { equation: "P = ρ × g × h", explanation: "ρ = 1000 kg/m³ for water, g = 9.81 m/s²." },
        examples: [{ title: "10 m head", inputs: {}, result: "≈ 1.0 bar" }],
        faqs: [{ q: "Rule of thumb?", a: "Each 1 m of water head ≈ 0.1 bar ≈ 1.42 psi." }],
        relatedIds: ["pump-power", "pipe-flow", "pipe-volume"],
        tags: ["pressure", "head", "bar"],
        flags: { trending: true, popular: false, featured: false, newAdded: false },
    },
    {
        id: "pump-power",
        slug: "pump-power-calculator",
        title: "Pump Power Calculator",
        shortTitle: "Pump Power",
        category: "plumbing",
        icon: "EngineFan",
        iconColor: "text-teal-600 dark:text-teal-400",
        iconBg: "bg-teal-100 dark:bg-teal-950/40",
        description: "Hydraulic and shaft power needed to lift water at a given flow rate and head.",
        longDescription: "P_hydraulic = ρgQH; shaft power divides by efficiency. Used for sizing booster, sump and irrigation pumps.",
        inputs: [
            { name: "Q", label: "Flow Rate", type: "number", unit: "L/s", default: 5, min: 0, step: 0.1 },
            { name: "H", label: "Total Head", type: "number", unit: "m", default: 30, min: 0, step: 0.1 },
            { name: "eff", label: "Pump Efficiency", type: "number", unit: "%", default: 65, min: 1, max: 95, step: 1 },
        ],
        compute: (v) => {
            const Q = num(v.Q) / 1000; // m³/s
            const H = num(v.H);
            const Phyd = 1000 * 9.81 * Q * H; // W
            const Pshaft = Phyd / (num(v.eff) / 100);
            return {
                primary: { label: "Shaft Power", value: round(Pshaft / 1000, 2), unit: "kW" },
                breakdown: [
                    { label: "Hydraulic Power", value: round(Phyd / 1000, 2), unit: "kW" },
                    { label: "Horsepower", value: round(Pshaft / 745.7, 2), unit: "HP" },
                ],
            };
        },
        formula: { equation: "P_hyd = ρgQH;  P_shaft = P_hyd / η", explanation: "Use η ≈ 0.6–0.8 for typical centrifugal pumps." },
        examples: [{ title: "5 L/s, 30 m, 65%", inputs: {}, result: "≈ 2.26 kW" }],
        faqs: [{ q: "Why divide by efficiency?", a: "Real pumps lose energy as heat and noise; the motor must supply more than the hydraulic power." }],
        relatedIds: ["pipe-flow", "water-pressure", "pipe-volume"],
        tags: ["pump", "kw", "hp"],
        flags: { trending: true, popular: true, featured: true, newAdded: false },
    },
    {
        id: "septic",
        slug: "septic-tank-calculator",
        title: "Septic Tank Size Calculator",
        shortTitle: "Septic Tank",
        category: "plumbing",
        icon: "Toilet",
        iconColor: "text-indigo-600 dark:text-indigo-400",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Required septic tank capacity for a household using BIS 2470 sizing rules.",
        longDescription: "Compute septic tank capacity for given users, water consumption and detention period as per IS 2470 / BS 6297.",
        inputs: [
            { name: "users", label: "Number of Users", type: "number", default: 5, min: 1, step: 1 },
            { name: "consumption", label: "Water Consumption", type: "number", unit: "L/person/day", default: 135, min: 0, step: 5 },
            { name: "detention", label: "Detention Period", type: "number", unit: "days", default: 1, min: 0.5, step: 0.5 },
            { name: "sludge", label: "Sludge Allowance", type: "number", unit: "L/person", default: 70, min: 0, step: 5 },
        ],
        compute: (v) => {
            const liquid = num(v.users) * num(v.consumption) * num(v.detention);
            const sludge = num(v.users) * num(v.sludge);
            const total = liquid + sludge;
            const totalM3 = total / 1000;
            const depth = 1.2;
            const ratio = 2;
            const W = Math.sqrt(Math.max(0, totalM3 / (depth * ratio)));
            const L = W * ratio;
            return {
                primary: { label: "Tank Capacity", value: round(totalM3, 2), unit: "m³" },
                breakdown: [
                    { label: "Liquid Storage", value: round(liquid, 0), unit: "L" },
                    { label: "Sludge Storage", value: round(sludge, 0), unit: "L" },
                    { label: "Suggested L × W × D", value: `${round(L, 2)} × ${round(W, 2)} × ${depth}`, unit: "m" },
                ],
            };
        },
        formula: { equation: "V = users × (consumption × detention + sludge)", explanation: "Per IS 2470." },
        examples: [{ title: "5 users, 135 L/d, 1 day", inputs: {}, result: "≈ 1.025 m³" }],
        faqs: [{ q: "Minimum tank size?", a: "IS 2470 prescribes a minimum capacity of 1 m³ regardless of calculation." }],
        relatedIds: ["water-pressure", "pump-power"],
        tags: ["septic", "tank", "is 2470"],
        flags: { trending: false, popular: false, featured: false, newAdded: true },
    },
    {
        id: "pipe-size",
        slug: "pipe-size-calculator",
        title: "Pipe Size Calculator",
        shortTitle: "Pipe Sizing",
        category: "plumbing",
        icon: "Funnel",
        iconColor: "text-blue-700 dark:text-blue-300",
        iconBg: "bg-blue-100 dark:bg-blue-950/40",
        description: "Recommended pipe internal diameter for a target flow rate and velocity.",
        longDescription:
            "From your flow demand and target velocity, computes minimum internal diameter and snaps to the next commercial DN size. 1.5 m/s is a sensible velocity for cold-water mains; 2 m/s for risers; 0.6–1 m/s for drainage.",
        inputs: [
            { name: "flowRate", label: "Flow Rate", type: "number", unit: "L/s", default: 5, min: 0, step: 0.1 },
            { name: "velocity", label: "Target Velocity", type: "number", unit: "m/s", default: 1.5, min: 0.1, max: 5, step: 0.1 },
        ],
        compute: (v) => {
            const Q = num(v.flowRate) / 1000; // m³/s
            const A = num(v.velocity) > 0 ? safeDiv(Q, num(v.velocity)) : 0; // m²
            const D = Math.sqrt(Math.max(0, 4 * A) / Math.PI); // m
            const D_mm = D * 1000;
            const standards = [20, 25, 32, 40, 50, 65, 75, 80, 100, 125, 150, 200, 250, 300, 400, 500, 600];
            const rec = standards.find((s) => s >= D_mm) || 600;
            return {
                primary: { label: "Recommended Pipe Size", value: rec, unit: "mm (DN)" },
                breakdown: [
                    { label: "Theoretical Internal Dia", value: round(D_mm, 1), unit: "mm" },
                    { label: "Cross-Section Area", value: round(A * 1e6, 0), unit: "mm²" },
                    { label: "Flow in m³/h", value: round(Q * 3600, 2), unit: "m³/h" },
                    { label: "Flow in US GPM", value: round(Q * 15850, 1), unit: "gpm" },
                ],
            };
        },
        formula: {
            equation: "A = Q / v;  D = √(4A / π)",
            explanation:
                "Continuity equation applied. Choose velocity based on system: 1.5 m/s for mains, 2 m/s for risers, 0.6 m/s for gravity drainage.",
            steps: [
                "Convert flow to m³/s.",
                "Required area = flow ÷ velocity.",
                "Diameter = √(4 × area ÷ π).",
                "Round up to nearest commercial DN size.",
            ],
        },
        examples: [
            { title: "5 L/s @ 1.5 m/s", inputs: {}, result: "DN 80 mm (theoretical 65.1 mm)" },
            { title: "2 L/s @ 2.0 m/s", inputs: { flowRate: 2, velocity: 2 }, result: "DN 40 mm" },
        ],
        faqs: [
            { q: "What velocity should I pick?", a: "Cold-water mains 1.2–1.5 m/s, hot-water mains 1.0–1.2, sewage gravity 0.6–1.2, fire mains 2–4. Going too fast wastes head; too slow wastes pipe." },
            { q: "What's DN?", a: "Diameter Nominal — the standard ISO designation; the actual ID is close to but not exactly the DN value, depending on schedule/wall thickness." },
        ],
        relatedIds: ["pipe-volume", "pipe-flow", "pipe-pressure", "flow-rate", "gpm"],
        tags: ["pipe size", "diameter", "sizing"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "water-tank",
        slug: "water-tank-calculator",
        title: "Water Tank Calculator",
        shortTitle: "Water Tank",
        category: "plumbing",
        icon: "Cylinder",
        iconColor: "text-cyan-700 dark:text-cyan-300",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Tank capacity in litres + gallons, plus persons supplied per IS 1172 (135 L/p/day).",
        longDescription:
            "Compute the capacity of rectangular or cylindrical overhead/underground water tanks. Returns capacity in L, m³, US gallons, UK gallons and the number of persons it serves at 135 L/person/day.",
        inputs: [
            {
                name: "shape",
                label: "Tank Shape",
                type: "select",
                default: "rect",
                options: [
                    { value: "rect", label: "Rectangular (L × W × H)" },
                    { value: "cyl", label: "Cylindrical (D × H)" },
                ],
            },
            { name: "length", label: "Length (rect only)", type: "number", unit: "m", default: 2, min: 0, step: 0.05 },
            { name: "width", label: "Width (rect only)", type: "number", unit: "m", default: 1.5, min: 0, step: 0.05 },
            { name: "diameter", label: "Diameter (cyl only)", type: "number", unit: "m", default: 1.5, min: 0, step: 0.05 },
            { name: "height", label: "Height", type: "number", unit: "m", default: 1, min: 0, step: 0.05 },
            { name: "consumption", label: "Consumption per Person", type: "number", unit: "L/p/day", default: 135, min: 0, step: 5 },
        ],
        compute: (v) => {
            let volM3;
            if (v.shape === "cyl") {
                volM3 = Math.PI * Math.pow(num(v.diameter) / 2, 2) * num(v.height);
            } else {
                volM3 = num(v.length) * num(v.width) * num(v.height);
            }
            const litres = volM3 * 1000;
            const persons = litres / Math.max(num(v.consumption), 1);
            return {
                primary: { label: "Tank Capacity", value: round(litres, 0), unit: "L" },
                breakdown: [
                    { label: "Cubic Metres", value: round(volM3, 3), unit: "m³" },
                    { label: "US Gallons", value: round(litres * 0.264172, 1), unit: "gal" },
                    { label: "UK Gallons", value: round(litres * 0.219969, 1), unit: "gal" },
                    { label: "Persons Supplied (1 day)", value: round(persons, 1), unit: "persons" },
                    { label: "Family of 5 — Days Supplied", value: round(litres / (5 * 135), 1), unit: "days" },
                ],
            };
        },
        formula: {
            equation: "Rect: V = L × W × H;  Cyl: V = π(D/2)²H",
            explanation: "1 m³ = 1 000 L. Indian Standard IS 1172 recommends 135 L/person/day for full plumbing, 70 L/person/day for partial.",
            steps: [
                "Compute volume by shape.",
                "Convert to litres × 1 000.",
                "Convert to US gal × 0.2642 and UK gal × 0.2200.",
                "Divide by per-person consumption to estimate occupancy.",
            ],
        },
        examples: [
            { title: "2 × 1.5 × 1 m rectangular", inputs: {}, result: "3 000 L · 22 persons (1 day) · 4.4 days for family of 5" },
        ],
        faqs: [
            { q: "Overhead vs underground?", a: "Sized the same. Overhead tank typically holds 1 day's supply; underground sump holds 2–3 days for redundancy." },
            { q: "Consumption per person?", a: "IS 1172: 135 L/p/day domestic, 200 L/p/day in cities with full plumbing. Drier regions may design for 70–100 L/p/day." },
        ],
        relatedIds: ["pipe-volume", "septic", "water-usage", "water-pressure"],
        tags: ["tank", "capacity", "litres"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "flow-rate",
        slug: "flow-rate-calculator",
        title: "Flow Rate Calculator",
        shortTitle: "Flow Rate",
        category: "water-drainage",
        icon: "Timer",
        iconColor: "text-teal-700 dark:text-teal-300",
        iconBg: "bg-teal-100 dark:bg-teal-950/40",
        description: "Volumetric flow rate from any volume + time pair, output in 5 common units.",
        longDescription:
            "Generic Q = V / t. Enter any volume / time pair (multiple unit combos) and get the flow rate in L/s, L/min, m³/h, US GPM and UK GPM simultaneously.",
        inputs: [
            { name: "volume", label: "Volume", type: "number", default: 100, min: 0, step: 1 },
            {
                name: "volumeUnit",
                label: "Volume Unit",
                type: "select",
                default: "L",
                options: [
                    { value: "L", label: "Litres (L)" },
                    { value: "m3", label: "Cubic Metres (m³)" },
                    { value: "gal_us", label: "US Gallons" },
                    { value: "gal_uk", label: "UK Gallons" },
                    { value: "ft3", label: "Cubic Feet (ft³)" },
                ],
            },
            { name: "time", label: "Time", type: "number", default: 60, min: 0, step: 1 },
            {
                name: "timeUnit",
                label: "Time Unit",
                type: "select",
                default: "s",
                options: [
                    { value: "s", label: "Seconds" },
                    { value: "min", label: "Minutes" },
                    { value: "h", label: "Hours" },
                ],
            },
        ],
        compute: (v) => {
            const volToL = { L: 1, m3: 1000, gal_us: 3.78541, gal_uk: 4.54609, ft3: 28.3168 };
            const timeToS = { s: 1, min: 60, h: 3600 };
            const litres = num(v.volume) * (volToL[v.volumeUnit] || 1);
            const seconds = num(v.time) * (timeToS[v.timeUnit] || 1);
            const Lps = seconds > 0 ? litres / seconds : 0;
            return {
                primary: { label: "Flow Rate", value: round(Lps, 3), unit: "L/s" },
                breakdown: [
                    { label: "L/min", value: round(Lps * 60, 2), unit: "L/min" },
                    { label: "m³/h", value: round(Lps * 3.6, 3), unit: "m³/h" },
                    { label: "US GPM", value: round(Lps * 15.8503, 2), unit: "gpm" },
                    { label: "UK GPM", value: round(Lps * 13.1981, 2), unit: "gpm" },
                    { label: "Volume Total", value: round(litres, 1), unit: "L" },
                    { label: "Time Total", value: round(seconds, 1), unit: "s" },
                ],
            };
        },
        formula: {
            equation: "Q = V / t",
            explanation: "Pure unit conversion: 1 m³/h = 1 000 L/h = 16.667 L/min = 0.2778 L/s = 4.403 US GPM.",
            steps: [
                "Convert volume → litres.",
                "Convert time → seconds.",
                "Divide → flow rate in L/s.",
                "Apply unit factors for L/min, m³/h, GPM.",
            ],
        },
        examples: [
            { title: "100 L in 60 s", inputs: {}, result: "1.667 L/s = 100 L/min = 26.4 US GPM" },
            { title: "10 m³ in 1 hour", inputs: { volume: 10, volumeUnit: "m3", time: 1, timeUnit: "h" }, result: "2.778 L/s = 44 US GPM" },
        ],
        faqs: [
            { q: "GPM US vs UK?", a: "1 US GPM = 3.785 L/min; 1 UK GPM = 4.546 L/min. Always confirm which standard you're working with." },
            { q: "Drinking-fountain flow?", a: "0.5–1 GPM (0.03–0.06 L/s); kitchen taps 1.5–2 GPM; shower heads 1.5–2.5 GPM (low-flow)." },
        ],
        relatedIds: ["gpm", "pipe-flow", "pipe-size", "pipe-volume"],
        tags: ["flow rate", "Q", "lps", "gpm"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "plumbing-cost",
        slug: "plumbing-cost-calculator",
        title: "Plumbing Cost Calculator",
        shortTitle: "Plumbing Cost",
        category: "plumbing",
        icon: "Wallet",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Material + fittings + labor cost for a typical plumbing rough-in.",
        longDescription:
            "Estimates a plumbing project: cold-water (CPVC), hot-water (CPVC), drain (PVC), fittings count and labor hours — sums into a total. Override prices for your local supply.",
        inputs: [
            { name: "cpvcMeters", label: "CPVC Meters", type: "number", default: 30, min: 0, step: 1 },
            { name: "cpvcRate", label: "CPVC Rate", type: "number", unit: "/m", default: 3, min: 0, step: 0.1 },
            { name: "pvcMeters", label: "PVC Drain Meters", type: "number", default: 25, min: 0, step: 1 },
            { name: "pvcRate", label: "PVC Rate", type: "number", unit: "/m", default: 2.5, min: 0, step: 0.1 },
            { name: "fittings", label: "Fittings", type: "number", default: 40, min: 0, step: 1 },
            { name: "fittingsRate", label: "Fitting Rate (avg)", type: "number", unit: "/each", default: 1.5, min: 0, step: 0.1 },
            { name: "fixtures", label: "Fixtures (taps, valves, etc.)", type: "number", default: 10, min: 0, step: 1 },
            { name: "fixturesRate", label: "Fixture Rate (avg)", type: "number", unit: "/each", default: 25, min: 0, step: 1 },
            { name: "laborHours", label: "Labor Hours", type: "number", default: 24, min: 0, step: 1 },
            { name: "laborRate", label: "Labor Rate", type: "number", unit: "/h", default: 18, min: 0, step: 1 },
        ],
        compute: (v) => {
            const cur = "";
            const cpvc = num(v.cpvcMeters) * num(v.cpvcRate);
            const pvc = num(v.pvcMeters) * num(v.pvcRate);
            const fittings = num(v.fittings) * num(v.fittingsRate);
            const fixtures = num(v.fixtures) * num(v.fixturesRate);
            const labor = num(v.laborHours) * num(v.laborRate);
            const total = cpvc + pvc + fittings + fixtures + labor;
            return {
                primary: { label: "Total Plumbing Cost", value: round(total, 0), unit: cur , money: true },
                breakdown: [
                    { label: "CPVC Pipe", value: round(cpvc, 2), unit: cur },
                    { label: "PVC Drain", value: round(pvc, 2), unit: cur },
                    { label: "Fittings", value: round(fittings, 2), unit: cur },
                    { label: "Fixtures", value: round(fixtures, 2), unit: cur },
                    { label: "Labor", value: round(labor, 2), unit: cur , money: true },
                    { label: "Material %", value: round(((cpvc + pvc + fittings + fixtures) / Math.max(total, 0.01)) * 100, 1), unit: "%" },
                ],
            };
        },
        formula: {
            equation: "Total = Σ (qty × unit price) + Hours × Rate",
            explanation:
                "Material lines + fittings + fixtures + labor hours. Typical residential: $1 200–2 500 per bathroom; $300–800 per kitchen.",
            steps: [
                "Sum each material category (length × rate).",
                "Add fittings × per-unit price.",
                "Add fixtures × per-unit price.",
                "Add labor hours × rate.",
            ],
        },
        examples: [
            { title: "Default 1-bath rough-in", inputs: {}, result: " 727 (44 % material / 56 % labor)" },
        ],
        faqs: [
            { q: "Where do fittings fit?", a: "Fittings = elbows, tees, couplings, valves. Budget ~30 fittings per typical bathroom rough-in." },
            { q: "Should I include fixtures?", a: "Yes — taps, mixers, shower roses and isolation valves are typically supplied by the plumber. Toilets and basins are often homeowner-supplied." },
        ],
        relatedIds: ["pipe-size", "pipe-volume", "plumbing-cost"],
        tags: ["plumbing cost", "estimate", "rough-in"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "drainage-slope",
        slug: "drainage-slope-calculator",
        title: "Drainage Slope Calculator",
        shortTitle: "Drainage Slope",
        category: "plumbing",
        icon: "WaveSawtooth",
        iconColor: "text-yellow-700 dark:text-yellow-300",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Convert pipe length × slope to fall (mm) and ratio (1:n) for gravity drains.",
        longDescription:
            "Sloped drains rely on gravity. Enter pipe length and slope (% or fall) to get all formats — fall in mm, % gradient and ratio. Includes IPC / IS 1742 recommended slopes per pipe size.",
        inputs: [
            { name: "pipeLength", label: "Pipe Length", type: "number", unit: "m", default: 10, min: 0, step: 0.1 },
            { name: "slopePct", label: "Slope", type: "number", unit: "%", default: 2.5, min: 0.1, max: 25, step: 0.1 },
            {
                name: "pipeSize",
                label: "Pipe Size",
                type: "select",
                default: "100",
                options: [
                    { value: "75", label: "75 mm — recommended 1:50 (2 %)" },
                    { value: "100", label: "100 mm — recommended 1:40 (2.5 %)" },
                    { value: "150", label: "150 mm — recommended 1:60 (1.67 %)" },
                    { value: "200", label: "200 mm — recommended 1:90 (1.11 %)" },
                ],
            },
        ],
        compute: (v) => {
            const L = num(v.pipeLength);
            const pct = num(v.slopePct);
            const fall = L * pct / 100; // m
            const ratioN = pct > 0 ? 100 / pct : 0;
            const recommended = { "75": 2.0, "100": 2.5, "150": 1.67, "200": 1.11 };
            const recPct = recommended[v.pipeSize] || 2.5;
            return {
                primary: { label: "Pipe Fall (drop)", value: round(fall * 1000, 1), unit: "mm" },
                breakdown: [
                    { label: "Slope %", value: round(pct, 2), unit: "%" },
                    { label: "Slope Ratio", value: `1 : ${round(ratioN, 1)}`, unit: "" },
                    { label: "Fall in metres", value: round(fall, 3), unit: "m" },
                    { label: "Recommended for " + v.pipeSize + " mm", value: round(recPct, 2), unit: "%" },
                    { label: "Velocity (approx)", value: round(0.71 * Math.sqrt(Math.max(0, pct)), 2), unit: "m/s" },
                ],
                notes:
                    pct < recPct * 0.7
                        ? "Slope below the recommended minimum — risk of sluggish drainage and solids settling."
                        : pct > recPct * 2
                          ? "Slope very steep — water moves too fast, solids may not be carried (siphonage and noise)."
                          : "Slope within the recommended band.",
            };
        },
        formula: {
            equation: "Fall = Length × Slope %;  Ratio = 1 : (100 / Slope %)",
            explanation:
                "Drainage gradients are commonly written as 1:n where n = 100/Slope%. IPC, IS 1742 and BS EN 12056 list minimum slopes per pipe size.",
            steps: [
                "Enter pipe length and slope %.",
                "Fall = length × slope ÷ 100.",
                "Ratio 1:n where n = 100 ÷ slope %.",
                "Compare to recommended slope for the chosen pipe size.",
            ],
        },
        examples: [
            { title: "10 m of 100 mm pipe @ 2.5 % (1:40)", inputs: {}, result: "Fall = 250 mm" },
        ],
        faqs: [
            { q: "What's a self-cleansing velocity?", a: "0.6–0.9 m/s for sanitary drains; 0.75 m/s minimum to keep solids moving." },
            { q: "Can slope be too steep?", a: "Yes — water outruns solids and the pipe acts as a slide. Stick within the recommended band." },
        ],
        relatedIds: ["pipe-size", "pipe-flow", "pipe-volume", "septic"],
        tags: ["drainage", "slope", "gradient"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "water-usage",
        slug: "water-usage-calculator",
        title: "Water Usage Calculator",
        shortTitle: "Water Usage",
        category: "plumbing",
        icon: "ChartBar",
        iconColor: "text-sky-700 dark:text-sky-300",
        iconBg: "bg-sky-100 dark:bg-sky-950/40",
        description: "Daily / monthly / annual household water use with cost estimate.",
        longDescription:
            "Build a fixture-by-fixture water-use picture: showers, flushes, sink uses, laundry and dishwasher loads, plus any fixed daily extras. Multiplies by occupancy and a per-m³ rate to estimate cost.",
        inputs: [
            { name: "persons", label: "Persons in Household", type: "number", default: 4, min: 1, step: 1 },
            { name: "showers", label: "Showers per Day per Person", type: "number", default: 1, min: 0, step: 0.5 },
            { name: "showerMin", label: "Shower Duration", type: "number", unit: "min", default: 8, min: 0, step: 1 },
            { name: "showerFlow", label: "Shower Flow", type: "number", unit: "L/min", default: 9, min: 0, step: 0.5 },
            { name: "flushes", label: "Flushes per Day per Person", type: "number", default: 5, min: 0, step: 1 },
            { name: "flushVol", label: "Flush Volume", type: "number", unit: "L", default: 6, min: 0, step: 0.5 },
            { name: "sinkUses", label: "Sink Uses per Day per Person", type: "number", default: 8, min: 0, step: 1 },
            { name: "sinkVol", label: "Sink Use Volume", type: "number", unit: "L", default: 3, min: 0, step: 0.5 },
            { name: "laundryWeek", label: "Laundry Loads / Week", type: "number", default: 4, min: 0, step: 1 },
            { name: "laundryVol", label: "Per Laundry Load", type: "number", unit: "L", default: 60, min: 0, step: 5 },
            { name: "dishWeek", label: "Dishwasher Loads / Week", type: "number", default: 7, min: 0, step: 1 },
            { name: "dishVol", label: "Per Dish Load", type: "number", unit: "L", default: 15, min: 0, step: 1 },
            { name: "ratePerM3", label: "Water Rate", type: "number", unit: "/m³", default: 1.5, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const cur = "";
            const showerL = num(v.persons) * num(v.showers) * num(v.showerMin) * num(v.showerFlow);
            const flushL = num(v.persons) * num(v.flushes) * num(v.flushVol);
            const sinkL = num(v.persons) * num(v.sinkUses) * num(v.sinkVol);
            const laundryL = (num(v.laundryWeek) / 7) * num(v.laundryVol);
            const dishL = (num(v.dishWeek) / 7) * num(v.dishVol);
            const dailyL = showerL + flushL + sinkL + laundryL + dishL;
            const monthlyL = dailyL * 30;
            const annualL = dailyL * 365;
            const annualCost = (annualL / 1000) * num(v.ratePerM3);
            return {
                primary: { label: "Daily Water Usage", value: round(dailyL, 0), unit: "L" },
                breakdown: [
                    { label: "Showers", value: round(showerL, 0), unit: "L/day" },
                    { label: "Toilets", value: round(flushL, 0), unit: "L/day" },
                    { label: "Sinks", value: round(sinkL, 0), unit: "L/day" },
                    { label: "Laundry", value: round(laundryL, 0), unit: "L/day" },
                    { label: "Dishwasher", value: round(dishL, 0), unit: "L/day" },
                    { label: "Per Person", value: round(dailyL / Math.max(num(v.persons), 1), 0), unit: "L/p/day" },
                    { label: "Monthly", value: round(monthlyL / 1000, 2), unit: "m³" },
                    { label: "Annual Cost", value: round(annualCost, 0), unit: cur , money: true },
                ],
            };
        },
        formula: {
            equation: "Daily L = persons × Σ (uses × per-use volume) + weekly fixtures ÷ 7",
            explanation:
                "Average per-person use is 130–200 L/day. Showers and toilets together account for ~60 % of household consumption.",
            steps: [
                "Showers: persons × showers × duration × flow.",
                "Toilets: persons × flushes × flush volume.",
                "Sinks: persons × uses × volume.",
                "Laundry/dishwasher: weekly loads ÷ 7 × per-load volume.",
                "Sum to get daily; multiply by 30/365 for monthly/annual; multiply by per-m³ rate for cost.",
            ],
        },
        examples: [
            { title: "Default 4-person household", inputs: {}, result: "≈ 654 L/day · 245 m³/year ·  367/year" },
        ],
        faqs: [
            { q: "Is 130 L/p/day realistic?", a: "Globally yes. India: 135–200 (urban), Europe: 120–150, USA: 300+. Conservation programs target 100." },
            { q: "Easiest savings?", a: "Low-flow shower heads (4 L/min instead of 9) save 30 L per shower; dual-flush toilets save 30 % on toilet water." },
        ],
        relatedIds: ["water-tank", "septic", "pipe-volume"],
        tags: ["water usage", "consumption", "household"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "pipe-pressure",
        slug: "pipe-pressure-calculator",
        title: "Pipe Pressure Calculator",
        shortTitle: "Pipe Pressure",
        category: "water-drainage",
        icon: "Speedometer",
        iconColor: "text-rose-700 dark:text-rose-400",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Friction head loss + pressure drop in a pipe using Hazen-Williams.",
        longDescription:
            "Engineering pressure-drop calculator. Uses Hazen-Williams empirical formula with C = 130 (default for new cast iron / 150 for PVC, 100 for old steel). Returns head loss (m), pressure drop (bar/psi/kPa) and velocity.",
        inputs: [
            { name: "pipeLength", label: "Pipe Length", type: "number", unit: "m", default: 100, min: 0, step: 0.5 },
            { name: "pipeID", label: "Pipe Inside Diameter", type: "number", unit: "mm", default: 50, min: 0, step: 1 },
            { name: "flowRate", label: "Flow Rate", type: "number", unit: "L/s", default: 2, min: 0, step: 0.1 },
            {
                name: "C",
                label: "Roughness Coefficient",
                type: "select",
                default: "130",
                options: [
                    { value: "150", label: "150 — PVC / new" },
                    { value: "140", label: "140 — copper" },
                    { value: "130", label: "130 — new cast iron" },
                    { value: "120", label: "120 — concrete" },
                    { value: "100", label: "100 — old steel" },
                    { value: "80", label: "80 — corroded steel" },
                ],
            },
            { name: "inletPressure", label: "Inlet Pressure", type: "number", unit: "bar", default: 3, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const Q = num(v.flowRate) / 1000; // m³/s
            const D = num(v.pipeID) / 1000; // m
            const L = num(v.pipeLength);
            const C = parseFloat(v.C);
            // Hazen-Williams: hf = 10.67 × L × Q^1.852 / (C^1.852 × D^4.87)
            const hf = (10.67 * L * Math.pow(Q, 1.852)) / (Math.pow(C, 1.852) * Math.pow(D, 4.87));
            const v_ms = D > 0 ? Q / ((Math.PI / 4) * D * D) : 0;
            const dropBar = hf * 0.0981; // 1 m H2O ≈ 0.0981 bar
            const outletBar = num(v.inletPressure) - dropBar;
            return {
                primary: { label: "Pressure Drop", value: round(dropBar, 3), unit: "bar" },
                breakdown: [
                    { label: "Head Loss", value: round(hf, 3), unit: "m" },
                    { label: "Pressure Drop (kPa)", value: round(dropBar * 100, 2), unit: "kPa" },
                    { label: "Pressure Drop (psi)", value: round(dropBar * 14.5038, 2), unit: "psi" },
                    { label: "Velocity", value: round(v_ms, 2), unit: "m/s" },
                    { label: "Outlet Pressure", value: round(outletBar, 3), unit: "bar" },
                    { label: "Drop per 100 m", value: round((dropBar / Math.max(L, 0.01)) * 100, 3), unit: "bar/100m" },
                ],
                notes:
                    v_ms > 3
                        ? "Velocity > 3 m/s — risk of erosion, water-hammer and noise; increase pipe diameter."
                        : v_ms < 0.6 && Q > 0.0001
                          ? "Velocity < 0.6 m/s — risk of sediment deposition in long horizontal runs."
                          : null,
            };
        },
        formula: {
            equation: "h_f = 10.67 × L × Q^1.852 / (C^1.852 × D^4.87)",
            explanation:
                "Hazen-Williams empirical formula (SI). Valid for water near room temperature in pipes from 75 mm upward; for smaller pipes use Darcy-Weisbach.",
            steps: [
                "Convert Q to m³/s and D to metres.",
                "Apply the Hazen-Williams formula for head loss in metres.",
                "Convert to bar (× 0.0981), kPa (× 9.81), psi (× 1.422).",
                "Compute velocity = Q ÷ cross-section area.",
            ],
        },
        examples: [
            { title: "100 m, 50 mm PVC, 2 L/s, C=130", inputs: {}, result: "h_f ≈ 2.82 m → 0.28 bar drop" },
            { title: "Same, with C=150 (new PVC)", inputs: { C: "150" }, result: "h_f ≈ 2.17 m → 0.21 bar drop" },
        ],
        faqs: [
            { q: "Why does C matter?", a: "C captures internal roughness. New PVC = 150 (smooth). Old corroded steel = 80 (rough). Pressure drop scales as 1/C^1.852." },
            { q: "Hazen-Williams vs Darcy-Weisbach?", a: "Darcy-Weisbach is more accurate (any fluid, any temperature) but requires viscosity & friction factor. Hazen-Williams is fast and widely used for water at 10–25 °C." },
        ],
        relatedIds: ["pipe-flow", "water-pressure", "pipe-size", "pump-power"],
        tags: ["pressure drop", "friction", "head loss"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "gpm",
        slug: "gpm-calculator",
        title: "GPM Calculator",
        shortTitle: "GPM",
        category: "plumbing",
        icon: "WaveTriangle",
        iconColor: "text-indigo-700 dark:text-indigo-300",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Convert any flow rate to GPM (US/UK) and back — bidirectional unit converter.",
        longDescription:
            "Industry-standard flow-rate converter. Pick any input unit (L/s, L/min, m³/h, US GPM, UK GPM, ft³/min) and we display all five major equivalents instantly.",
        inputs: [
            { name: "flowValue", label: "Flow Value", type: "number", default: 10, min: 0, step: 0.01 },
            {
                name: "flowUnit",
                label: "Input Unit",
                type: "select",
                default: "gpm_us",
                options: [
                    { value: "lps", label: "L/s (litres per second)" },
                    { value: "lpm", label: "L/min" },
                    { value: "m3h", label: "m³/h" },
                    { value: "gpm_us", label: "US GPM" },
                    { value: "gpm_uk", label: "UK GPM" },
                    { value: "cfm", label: "ft³/min (CFM)" },
                ],
            },
        ],
        compute: (v) => {
            // Convert input to L/s first
            const toLps = {
                lps: 1,
                lpm: 1 / 60,
                m3h: 1 / 3.6,
                gpm_us: 0.06309,
                gpm_uk: 0.07577,
                cfm: 0.4719,
            };
            const Lps = num(v.flowValue) * (toLps[v.flowUnit] || 1);
            return {
                primary: { label: "L/s (litres per second)", value: round(Lps, 4), unit: "L/s" },
                breakdown: [
                    { label: "L/min", value: round(Lps * 60, 2), unit: "L/min" },
                    { label: "m³/h", value: round(Lps * 3.6, 3), unit: "m³/h" },
                    { label: "US GPM", value: round(Lps / 0.06309, 2), unit: "gpm" },
                    { label: "UK GPM", value: round(Lps / 0.07577, 2), unit: "gpm" },
                    { label: "ft³/min (CFM)", value: round(Lps / 0.4719, 2), unit: "cfm" },
                    { label: "m³/s", value: round(Lps / 1000, 6), unit: "m³/s" },
                ],
            };
        },
        formula: {
            equation: "1 US GPM = 3.7854 L/min = 0.06309 L/s = 0.227 m³/h",
            explanation:
                "GPM (Gallons Per Minute) is the most common pump and fixture flow unit in the US. UK GPM uses imperial gallons (4.546 L vs 3.785 L US).",
            steps: [
                "Convert input value to L/s using the unit factor.",
                "Apply unit factors to display L/min, m³/h, US GPM, UK GPM, CFM.",
            ],
        },
        examples: [
            { title: "10 US GPM", inputs: {}, result: "0.6309 L/s = 37.85 L/min = 2.27 m³/h" },
            { title: "5 m³/h", inputs: { flowValue: 5, flowUnit: "m3h" }, result: "1.389 L/s = 22.0 US GPM" },
        ],
        faqs: [
            { q: "When do I need GPM?", a: "When sourcing US-spec pumps, sprinklers, water heaters, dishwashers and washing machines, all flow ratings are in GPM." },
            { q: "US vs UK GPM difference?", a: "20 % — 1 UK gal = 1.20 US gal. Check the spec carefully when ordering across markets." },
        ],
        relatedIds: ["flow-rate", "pipe-flow", "pipe-size", "pump-power"],
        tags: ["gpm", "flow", "units", "converter"],
        flags: { trending: false, popular: true, featured: true, newAdded: true },
    },
    {
        id: "hot-water-demand",
        slug: "hot-water-demand-calculator",
        title: "Hot Water Demand Calculator",
        shortTitle: "Hot Water Demand",
        category: "plumbing",
        icon: "Thermometer",
        iconColor: "text-red-600 dark:text-red-400",
        iconBg: "bg-red-100 dark:bg-red-950/40",
        description: "Estimate daily hot water consumption and instantaneous geyser/heater capacity needed for a household.",
        longDescription:
            "Predict total daily hot water demand (litres) and recommend storage tank size + heater kW rating. Uses ASHRAE / IS 2065 fixture demand factors and a temperature rise model (cold to set point).",
        inputs: [
            { name: "people", label: "Number of Occupants", type: "number", unit: "ppl", default: 4, min: 1, step: 1 },
            { name: "perPerson", label: "Hot Water per Person/Day", type: "number", unit: "L", default: 50, min: 20, max: 200, step: 5, help: "Typical: 40-60 L (residential), 80 L (luxury)" },
            { name: "tCold", label: "Inlet Cold Temp", type: "number", unit: "°C", default: 20, min: 5, max: 35, step: 1 },
            { name: "tHot", label: "Set-Point Temp", type: "number", unit: "°C", default: 60, min: 35, max: 80, step: 1 },
            { name: "peakFactor", label: "Peak Hour Factor", type: "number", unit: "×", default: 1.7, min: 1.0, max: 3.0, step: 0.1, help: "1.7-2.0 typical; higher for hostels/hotels" },
        ],
        compute: (v) => {
            const ppl = num(v.people, 1);
            const perPerson = num(v.perPerson, 50);
            const tCold = num(v.tCold);
            const tHot = num(v.tHot);
            const peak = num(v.peakFactor, 1.7);
            const dailyL = ppl * perPerson;
            const peakLph = (dailyL / 24) * peak; // litres per hour at peak
            const dT = Math.max(tHot - tCold, 1);
            // Energy: m × c × ΔT;  c=4.186 kJ/kg·°C, density 1 kg/L
            const dailyKJ = dailyL * 4.186 * dT;
            const dailyKWh = dailyKJ / 3600;
            // Heater kW for instantaneous = peak L/h × 4.186 × dT / 3600
            const heaterKW = (peakLph * 4.186 * dT) / 3600;
            // Suggested storage tank — 25% of daily demand
            const tankL = Math.ceil((dailyL * 0.25) / 5) * 5;
            return {
                primary: { label: "Daily Hot Water Demand", value: round(dailyL, 0), unit: "L/day" },
                breakdown: [
                    { label: "Peak Hour Flow", value: round(peakLph, 1), unit: "L/h" },
                    { label: "Suggested Storage Tank", value: tankL, unit: "L" },
                    { label: "Instantaneous Heater Capacity", value: round(heaterKW, 2), unit: "kW" },
                    { label: "Daily Energy Consumption", value: round(dailyKWh, 2), unit: "kWh" },
                    { label: "Temperature Rise ΔT", value: round(dT, 1), unit: "°C" },
                ],
                notes: "For solar water heaters, multiply storage by 1.5× (per IS 12933).",
            };
        },
        formula: {
            equation: "Q = m × cp × ΔT;  Heater kW = (peak L/h × 4.186 × ΔT) / 3600",
            explanation:
                "Specific heat of water cp = 4.186 kJ/kg°C and density 1 kg/L. Multiply daily litres by cp × (Thot-Tcold) to get energy. Storage geyser size ≈ 25 % of daily demand or peak hour flow, whichever is larger.",
            steps: [
                "Total daily litres = occupants × per-person demand.",
                "Peak L/h = (daily / 24) × peak factor.",
                "Energy kWh = litres × 4.186 × ΔT / 3600.",
                "Heater kW = peak L/h × 4.186 × ΔT / 3600.",
                "Suggested storage = 25 % of daily demand.",
            ],
        },
        examples: [
            { title: "4 people, 50 L each, 20→60 °C", inputs: { people: 4, perPerson: 50, tCold: 20, tHot: 60, peakFactor: 1.7 }, result: "200 L/day; ~1.55 kW heater" },
        ],
        faqs: [
            { q: "How big should my geyser be?", a: "Storage geysers are typically 15-25 L for 1-2 people, 25-35 L for 3-4, and 50 L+ for 5 or more. Always verify against this calculator's peak hour flow." },
            { q: "Solar adjustment?", a: "Solar water heaters need oversized storage (≈1.5×) to ride through cloudy days. Add an electric backup of ~50 % of the calculated kW." },
        ],
        relatedIds: ["water-usage", "pipe-size", "plumbing-cost", "pump-power"],
        tags: ["hot water", "geyser", "demand", "energy"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "sump-tank",
        slug: "sump-tank-calculator",
        title: "Sump / Underground Tank Calculator",
        shortTitle: "Sump Tank",
        category: "water-drainage",
        icon: "Bathtub",
        iconColor: "text-cyan-700 dark:text-cyan-400",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Size an underground sump (UG) tank and pick optimum L×W×D dimensions.",
        longDescription:
            "Underground sumps store 1-2 days of water before pumping it to the overhead tank. This tool calculates the required volume from occupants & demand, and suggests practical L×W×D plus brick/RCC wall area for costing.",
        inputs: [
            { name: "people", label: "Number of Occupants", type: "number", unit: "ppl", default: 6, min: 1, step: 1 },
            { name: "perPerson", label: "Daily Demand per Person", type: "number", unit: "L", default: 135, min: 50, max: 400, step: 5, help: "IS 1172: 135 L/day residential" },
            { name: "days", label: "Storage Days", type: "number", unit: "days", default: 2, min: 1, max: 5, step: 1 },
            { name: "depth", label: "Working Depth", type: "number", unit: "m", default: 1.5, min: 0.6, max: 4, step: 0.1 },
            { name: "lwRatio", label: "Length:Width Ratio", type: "number", unit: ":1", default: 1.5, min: 1, max: 3, step: 0.1 },
        ],
        compute: (v) => {
            const ppl = num(v.people, 1);
            const perPerson = num(v.perPerson, 135);
            const days = num(v.days, 2);
            const D = num(v.depth, 1.5);
            const ratio = num(v.lwRatio, 1.5);
            const totalL = ppl * perPerson * days;
            const volM3 = totalL / 1000;
            // L × W × D = vol, with L = ratio × W
            // ratio × W² × D = vol → W = sqrt(vol/(ratio×D))
            const W = Math.sqrt(Math.max(0, volM3 / (ratio * D)));
            const L = W * ratio;
            const wallArea = 2 * (L + W) * D;
            return {
                primary: { label: "Sump Capacity", value: round(totalL, 0), unit: "litres" },
                breakdown: [
                    { label: "Volume", value: round(volM3, 2), unit: "m³" },
                    { label: "Length", value: round(L, 2), unit: "m" },
                    { label: "Width", value: round(W, 2), unit: "m" },
                    { label: "Depth", value: round(D, 2), unit: "m" },
                    { label: "Wall Surface (4 sides)", value: round(wallArea, 2), unit: "m²" },
                    { label: "US Gallons", value: round(totalL * 0.2642, 0), unit: "US gal" },
                ],
                notes: "Add a 150-200 mm freeboard above water level. Provide a 600 mm manhole.",
            };
        },
        formula: {
            equation: "V = N × q × d;  L × W × D = V with L = r × W → W = √(V / (r × D))",
            explanation:
                "Total water requirement = occupants × per-capita daily demand × storage days. The tank's footprint follows the chosen L:W ratio while the depth is fixed. Wall area helps you cost brickwork or RCC.",
        },
        examples: [
            { title: "6 people × 135 L × 2 days, 1.5 m deep, 1.5:1", inputs: { people: 6, perPerson: 135, days: 2, depth: 1.5, lwRatio: 1.5 }, result: "1620 L → ~1.34 m × 0.90 m × 1.5 m" },
        ],
        faqs: [
            { q: "Recommended storage days?", a: "1 day for areas with 24×7 supply, 2-3 days for intermittent supply, 5+ days for off-grid borewell systems." },
            { q: "Sump or overhead tank — which to size first?", a: "Sump first (raw daily demand). Overhead tank is typically 1/3 of sump for daily use." },
        ],
        relatedIds: ["water-tank", "water-usage", "pump-power", "hot-water-demand"],
        tags: ["sump", "underground", "tank", "storage"],
        flags: { trending: false, popular: true, featured: false, newAdded: true },
    },
];
