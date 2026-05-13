/* eslint-disable no-unused-vars */
import { round, num } from "./_helpers";

// CalcStructCost.com — Measurement & Unit Conversion calculators (9 NEW, 2026-02)
// Note: `land-area` lives in engineering.js but its category is "measurement".

export const measurementCalculators = [
    {
        id: "area",
        slug: "area-calculator",
        title: "Area Calculator",
        shortTitle: "Area",
        category: "measurement",
        icon: "Crop",
        iconColor: "text-fuchsia-700 dark:text-fuchsia-300",
        iconBg: "bg-fuchsia-100 dark:bg-fuchsia-950/40",
        description: "Compute area of any shape — rectangle, triangle, circle, trapezoid or polygon — in m², ft², acre.",
        longDescription:
            "Multi-shape area calculator. Pick the shape, fill in dimensions and get the result in m², sq ft, sq yd, sq cm and acre. Real geometric formulas (½bh for triangle, πr² for circle, ½(a+b)h for trapezoid).",
        inputs: [
            { name: "shape", label: "Shape", type: "select", default: "rectangle", options: [
                { value: "rectangle", label: "Rectangle" },
                { value: "triangle", label: "Triangle (½ × b × h)" },
                { value: "circle", label: "Circle (π r²)" },
                { value: "trapezoid", label: "Trapezoid (½ × (a+b) × h)" },
                { value: "ellipse", label: "Ellipse (π × a × b)" },
            ] },
            { name: "a", label: "a (length / base / radius)", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "b", label: "b (width / parallel side / minor axis)", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "h", label: "h (height — triangle / trapezoid)", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const a = num(v.a), b = num(v.b), h = num(v.h);
            let area;
            switch (v.shape) {
                case "triangle": area = 0.5 * a * h; break;
                case "circle": area = Math.PI * a * a; break;
                case "trapezoid": area = 0.5 * (a + b) * h; break;
                case "ellipse": area = Math.PI * a * b; break;
                default: area = a * b;
            }
            return {
                primary: { label: "Area", value: round(area, 3), unit: "m²" },
                breakdown: [
                    { label: "sq ft", value: round(area * 10.7639, 2), unit: "ft²" },
                    { label: "sq yd", value: round(area * 1.19599, 3), unit: "yd²" },
                    { label: "sq cm", value: round(area * 10000, 0), unit: "cm²" },
                    { label: "Acre", value: round(area / 4046.86, 5), unit: "ac" },
                    { label: "Hectare", value: round(area / 10000, 5), unit: "ha" },
                ],
            };
        },
        formula: {
            equation: "Rectangle: A=L×W;  Triangle: A=½bh;  Circle: A=πr²;  Trapezoid: A=½(a+b)h",
            explanation:
                "Each shape uses its classic geometric formula. Output is converted into all common area units automatically.",
        },
        examples: [
            { title: "Rectangle 5 × 4 m", inputs: { shape: "rectangle", a: 5, b: 4 }, result: "20 m² · 215.28 ft² · 0.005 ac" },
        ],
        faqs: [
            { q: "Polygon area?", a: "Use the Land Area Calculator for irregular polygons (Shoelace formula)." },
            { q: "Acre in sq ft?", a: "1 acre = 43 560 sq ft = 4046.86 m²." },
        ],
        relatedIds: ["square-foot", "land-area", "cubic-yard", "length-converter"],
        tags: ["area", "geometry", "shape"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "square-foot",
        slug: "square-foot-calculator",
        title: "Square Foot Calculator",
        shortTitle: "Square Foot",
        category: "measurement",
        icon: "BoundingBox",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Room or floor sq ft from feet+inch dimensions. Add up to 4 rooms.",
        longDescription:
            "Add up to four rooms by feet+inch. Outputs each room and total sq ft + sq m. Ideal for paint, flooring or carpet shopping.",
        inputs: [
            { name: "ft1", label: "Room 1 — Length (ft)", type: "number", unit: "ft", default: 12, min: 0, step: 0.1 },
            { name: "in1", label: "Room 1 — Length (in)", type: "number", unit: "in", default: 0, min: 0, step: 1 },
            { name: "wft1", label: "Room 1 — Width (ft)", type: "number", unit: "ft", default: 10, min: 0, step: 0.1 },
            { name: "win1", label: "Room 1 — Width (in)", type: "number", unit: "in", default: 6, min: 0, step: 1 },
            { name: "ft2", label: "Room 2 — Length (ft)", type: "number", unit: "ft", default: 0, min: 0, step: 0.1 },
            { name: "wft2", label: "Room 2 — Width (ft)", type: "number", unit: "ft", default: 0, min: 0, step: 0.1 },
            { name: "ft3", label: "Room 3 — Length (ft)", type: "number", unit: "ft", default: 0, min: 0, step: 0.1 },
            { name: "wft3", label: "Room 3 — Width (ft)", type: "number", unit: "ft", default: 0, min: 0, step: 0.1 },
            { name: "ft4", label: "Room 4 — Length (ft)", type: "number", unit: "ft", default: 0, min: 0, step: 0.1 },
            { name: "wft4", label: "Room 4 — Width (ft)", type: "number", unit: "ft", default: 0, min: 0, step: 0.1 },
        ],
        compute: (v) => {
            const r1 = (num(v.ft1) + num(v.in1) / 12) * (num(v.wft1) + num(v.win1) / 12);
            const r2 = num(v.ft2) * num(v.wft2);
            const r3 = num(v.ft3) * num(v.wft3);
            const r4 = num(v.ft4) * num(v.wft4);
            const total = r1 + r2 + r3 + r4;
            return {
                primary: { label: "Total Square Feet", value: round(total, 2), unit: "sq ft" },
                breakdown: [
                    { label: "Room 1", value: round(r1, 2), unit: "sq ft" },
                    { label: "Room 2", value: round(r2, 2), unit: "sq ft" },
                    { label: "Room 3", value: round(r3, 2), unit: "sq ft" },
                    { label: "Room 4", value: round(r4, 2), unit: "sq ft" },
                    { label: "Square Metres", value: round(total / 10.764, 2), unit: "m²" },
                    { label: "Square Yards", value: round(total / 9, 2), unit: "yd²" },
                ],
            };
        },
        formula: {
            equation: "sq ft = (ft + in/12) × (ft + in/12);  m² = sq ft / 10.764",
            explanation:
                "Convert any inches to decimal feet (÷12), multiply length × width, sum across rooms.",
        },
        examples: [
            { title: "12'0\" × 10'6\"", inputs: { ft1: 12, in1: 0, wft1: 10, win1: 6 }, result: "126 sq ft (≈ 11.71 m²)" },
        ],
        faqs: [
            { q: "Should I include closets?", a: "Yes for paint and flooring. Most carpet contractors will quote without closets — verify before signing." },
            { q: "L-shaped room?", a: "Split into 2 rectangles. Use rooms 1 + 2 in this calculator." },
        ],
        relatedIds: ["area", "land-area", "cubic-yard", "material-quantity"],
        tags: ["square foot", "area", "room"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "cubic-yard",
        slug: "cubic-yard-calculator",
        title: "Cubic Yard Calculator",
        shortTitle: "Cubic Yard",
        category: "measurement",
        icon: "Cube",
        iconColor: "text-orange-700 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Cubic yards of concrete, soil, mulch, gravel — from L × W × depth.",
        longDescription:
            "Order concrete, soil, mulch, gravel, sand or compost in cubic yards. Inputs in feet or metres. Outputs cubic yards, cubic feet, cubic metres and US tons (mass) for granular materials.",
        inputs: [
            { name: "length", label: "Length", type: "number", unit: "ft", default: 20, min: 0, step: 0.1 },
            { name: "width", label: "Width", type: "number", unit: "ft", default: 10, min: 0, step: 0.1 },
            { name: "depth", label: "Depth", type: "number", unit: "in", default: 4, min: 0, step: 0.5 },
            { name: "material", label: "Material (for mass)", type: "select", default: "concrete", options: [
                { value: "concrete", label: "Concrete (≈ 2400 kg/m³)" },
                { value: "topsoil", label: "Topsoil (≈ 1300 kg/m³)" },
                { value: "gravel", label: "Gravel (≈ 1700 kg/m³)" },
                { value: "sand", label: "Sand (≈ 1600 kg/m³)" },
                { value: "mulch", label: "Mulch (≈ 700 kg/m³)" },
            ] },
        ],
        compute: (v) => {
            const L_ft = num(v.length);
            const W_ft = num(v.width);
            const D_ft = num(v.depth) / 12;
            const cubicFt = L_ft * W_ft * D_ft;
            const cubicYd = cubicFt / 27;
            const m3 = cubicFt * 0.0283168;
            const densityMap = { concrete: 2400, topsoil: 1300, gravel: 1700, sand: 1600, mulch: 700 };
            const kg = m3 * (densityMap[v.material] || 2400);
            const usTons = kg * 0.0011023;
            return {
                primary: { label: "Cubic Yards", value: round(cubicYd, 3), unit: "yd³" },
                breakdown: [
                    { label: "Cubic Feet", value: round(cubicFt, 2), unit: "ft³" },
                    { label: "Cubic Metres", value: round(m3, 3), unit: "m³" },
                    { label: "Mass", value: round(kg, 1), unit: "kg" },
                    { label: "US Tons", value: round(usTons, 2), unit: "tons" },
                    { label: "Litres", value: round(m3 * 1000, 0), unit: "L" },
                    { label: "Bags (50 kg cement equiv.)", value: Math.ceil(kg / 50), unit: "bags" },
                ],
            };
        },
        formula: {
            equation: "yd³ = (L_ft × W_ft × D_ft) / 27;  kg = m³ × density",
            explanation:
                "1 cubic yard = 27 cubic feet. Multiply by material density for mass — concrete is heaviest, mulch lightest.",
        },
        examples: [
            { title: "20 × 10 ft slab × 4 in", inputs: {}, result: "≈ 2.47 yd³ (1.89 m³ · 4530 kg concrete)" },
        ],
        faqs: [
            { q: "Why round up?", a: "Concrete trucks deliver in 0.5 yd³ increments and you'll lose 5-10 % to spillage. Round up by 10 %." },
            { q: "What's a 'short ton'?", a: "US short ton = 2000 lb = 907 kg. Metric tonne = 1000 kg." },
        ],
        relatedIds: ["concrete-volume", "volume-converter", "cement-bag", "material-quantity"],
        tags: ["cubic yard", "volume", "concrete", "soil"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "unit-converter",
        slug: "unit-converter",
        title: "Universal Unit Converter",
        shortTitle: "Unit Converter",
        category: "measurement",
        icon: "MathOperations",
        iconColor: "text-violet-700 dark:text-violet-300",
        iconBg: "bg-violet-100 dark:bg-violet-950/40",
        description: "Convert between any pair of units — length, area, volume, weight, temperature, pressure, energy, speed.",
        longDescription:
            "Single-input multi-domain converter. Pick a category (Length, Area, Volume, Mass, Temperature, Pressure, Energy, Speed) and source/target units. Returns the converted value plus all common alternates in that category.",
        inputs: [
            { name: "domain", label: "Category", type: "select", default: "length", options: [
                { value: "length", label: "Length" },
                { value: "area", label: "Area" },
                { value: "volume", label: "Volume" },
                { value: "mass", label: "Mass / Weight" },
                { value: "temperature", label: "Temperature" },
                { value: "pressure", label: "Pressure" },
                { value: "energy", label: "Energy" },
                { value: "speed", label: "Speed" },
            ] },
            { name: "value", label: "Value", type: "number", unit: "", default: 1, step: 0.0001 },
        ],
        compute: (v) => {
            const x = num(v.value);
            const factors = {
                length: { m: 1, mm: 0.001, cm: 0.01, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mile: 1609.344 },
                area: { "m²": 1, "cm²": 0.0001, "ft²": 0.092903, "yd²": 0.836127, "ac": 4046.86, "ha": 10000 },
                volume: { "m³": 1, "L": 0.001, "mL": 0.000001, "ft³": 0.0283168, "yd³": 0.764555, "US gal": 0.00378541, "UK gal": 0.00454609 },
                mass: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.453592, oz: 0.0283495, "ton (metric)": 1000, "ton (US)": 907.185 },
                pressure: { Pa: 1, kPa: 1000, MPa: 1000000, bar: 100000, psi: 6894.76, atm: 101325 },
                energy: { J: 1, kJ: 1000, kWh: 3600000, kcal: 4184, BTU: 1055.06 },
                speed: { "m/s": 1, "km/h": 0.277778, mph: 0.44704, knot: 0.514444, "ft/s": 0.3048 },
            };
            if (v.domain === "temperature") {
                // Temperature handled specially
                const k = x + 273.15;       // assume input °C
                const f = (x * 9) / 5 + 32;
                const r = (k * 9) / 5;
                return {
                    primary: { label: "Result (assumes input is °C)", value: round(x, 4), unit: "°C" },
                    breakdown: [
                        { label: "Kelvin", value: round(k, 4), unit: "K" },
                        { label: "Fahrenheit", value: round(f, 4), unit: "°F" },
                        { label: "Rankine", value: round(r, 4), unit: "°R" },
                    ],
                };
            }
            const tab = factors[v.domain] || {};
            const baseUnit = Object.keys(tab)[0];
            const baseValue = x * tab[baseUnit]; // input unit assumed = base
            const breakdown = Object.entries(tab).map(([u, f]) => ({
                label: u,
                value: round(baseValue / f, 6),
                unit: u,
            }));
            return {
                primary: { label: "Input (" + baseUnit + ")", value: round(x, 4), unit: baseUnit },
                breakdown,
            };
        },
        formula: {
            equation: "value × factor_in = value × factor_out  (each unit's factor relative to a common base unit)",
            explanation:
                "Every unit is mapped to a SI base (m, m², m³, kg, Pa, J, m/s). Conversion = value × from_factor ÷ to_factor.",
        },
        examples: [
            { title: "1 m to other lengths", inputs: { domain: "length", value: 1 }, result: "1000 mm · 100 cm · 3.28 ft · 39.37 in" },
        ],
        faqs: [
            { q: "Which input unit?", a: "The first option in the list is treated as the input unit. Use the dedicated Length / Volume / Weight converters for explicit from-to selection." },
            { q: "Temperature conversions linear?", a: "No — Celsius/Fahrenheit have an offset. Tool handles °C input and returns K/°F/°R correctly." },
        ],
        relatedIds: ["length-converter", "volume-converter", "weight-converter", "density-calc"],
        tags: ["converter", "unit", "si", "imperial"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "length-converter",
        slug: "length-converter",
        title: "Length Converter",
        shortTitle: "Length",
        category: "measurement",
        icon: "Ruler",
        iconColor: "text-cyan-700 dark:text-cyan-300",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Convert any length: mm ↔ cm ↔ m ↔ km ↔ inch ↔ feet ↔ yard ↔ mile.",
        longDescription:
            "Pick the source unit and the value — receive the equivalent in every common length unit (mm, cm, m, km, inch, ft, yd, mile, nautical mile).",
        inputs: [
            { name: "value", label: "Value", type: "number", unit: "", default: 1, step: 0.0001 },
            { name: "from", label: "From Unit", type: "select", default: "m", options: [
                { value: "mm", label: "Millimetre (mm)" },
                { value: "cm", label: "Centimetre (cm)" },
                { value: "m", label: "Metre (m)" },
                { value: "km", label: "Kilometre (km)" },
                { value: "in", label: "Inch (in)" },
                { value: "ft", label: "Foot (ft)" },
                { value: "yd", label: "Yard (yd)" },
                { value: "mile", label: "Mile" },
            ] },
        ],
        compute: (v) => {
            const x = num(v.value);
            const f = { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mile: 1609.344 };
            const meters = x * (f[v.from] || 1);
            return {
                primary: { label: "Metres", value: round(meters, 6), unit: "m" },
                breakdown: [
                    { label: "Millimetres", value: round(meters / f.mm, 4), unit: "mm" },
                    { label: "Centimetres", value: round(meters / f.cm, 4), unit: "cm" },
                    { label: "Kilometres", value: round(meters / f.km, 6), unit: "km" },
                    { label: "Inches", value: round(meters / f.in, 4), unit: "in" },
                    { label: "Feet", value: round(meters / f.ft, 4), unit: "ft" },
                    { label: "Yards", value: round(meters / f.yd, 4), unit: "yd" },
                    { label: "Miles", value: round(meters / f.mile, 6), unit: "mile" },
                    { label: "Nautical Miles", value: round(meters / 1852, 6), unit: "nmi" },
                ],
            };
        },
        formula: {
            equation: "metres = value × factor;  any unit = metres / factor_to_target",
            explanation:
                "All units map to metres. Multiply input by its factor to get metres, then divide by every other unit's factor.",
        },
        examples: [
            { title: "5 km to ft / mile", inputs: { value: 5, from: "km" }, result: "16,404 ft · 3.107 mile" },
        ],
        faqs: [
            { q: "1 inch in mm?", a: "Exactly 25.4 mm (international standard since 1959)." },
            { q: "Survey foot?", a: "US survey foot = 0.30480061 m, ~2 ppm longer than the international foot. Negligible for most uses." },
        ],
        relatedIds: ["unit-converter", "volume-converter", "weight-converter", "area"],
        tags: ["length", "converter", "metric", "imperial"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "volume-converter",
        slug: "volume-converter",
        title: "Volume Converter",
        shortTitle: "Volume",
        category: "measurement",
        icon: "CubeFocus",
        iconColor: "text-blue-700 dark:text-blue-300",
        iconBg: "bg-blue-100 dark:bg-blue-950/40",
        description: "Convert volume: L ↔ mL ↔ m³ ↔ ft³ ↔ yd³ ↔ US gal ↔ UK gal ↔ barrel.",
        longDescription:
            "Convert any volume between metric (mL, L, m³) and imperial (ft³, yd³, US gallon, UK gallon, barrel) units.",
        inputs: [
            { name: "value", label: "Value", type: "number", unit: "", default: 1, step: 0.0001 },
            { name: "from", label: "From Unit", type: "select", default: "m3", options: [
                { value: "mL", label: "Millilitre (mL)" },
                { value: "L", label: "Litre (L)" },
                { value: "m3", label: "Cubic Metre (m³)" },
                { value: "ft3", label: "Cubic Foot (ft³)" },
                { value: "yd3", label: "Cubic Yard (yd³)" },
                { value: "usgal", label: "US Gallon" },
                { value: "ukgal", label: "UK Gallon" },
                { value: "barrel", label: "Barrel (Oil, 159 L)" },
            ] },
        ],
        compute: (v) => {
            const x = num(v.value);
            const f = { mL: 0.000001, L: 0.001, m3: 1, ft3: 0.0283168, yd3: 0.764555, usgal: 0.00378541, ukgal: 0.00454609, barrel: 0.158987 };
            const m3 = x * (f[v.from] || 1);
            return {
                primary: { label: "Cubic Metres", value: round(m3, 6), unit: "m³" },
                breakdown: [
                    { label: "Millilitres", value: round(m3 / f.mL, 1), unit: "mL" },
                    { label: "Litres", value: round(m3 / f.L, 4), unit: "L" },
                    { label: "Cubic Feet", value: round(m3 / f.ft3, 4), unit: "ft³" },
                    { label: "Cubic Yards", value: round(m3 / f.yd3, 4), unit: "yd³" },
                    { label: "US Gallons", value: round(m3 / f.usgal, 4), unit: "US gal" },
                    { label: "UK Gallons", value: round(m3 / f.ukgal, 4), unit: "UK gal" },
                    { label: "Barrels (Oil)", value: round(m3 / f.barrel, 4), unit: "bbl" },
                ],
            };
        },
        formula: {
            equation: "m³ = value × factor;  target = m³ / factor_target",
            explanation: "All units mapped to cubic metres. 1 m³ = 1000 L; 1 ft³ = 28.32 L; 1 US gal = 3.785 L; 1 oil barrel = 158.99 L.",
        },
        examples: [
            { title: "1 m³ to other units", inputs: {}, result: "1000 L · 35.31 ft³ · 264.17 US gal" },
        ],
        faqs: [
            { q: "US vs UK gallon?", a: "US gal = 3.785 L; UK (imperial) gal = 4.546 L. Petroleum uses US gal worldwide." },
            { q: "Barrel always 159 L?", a: "Oil barrel = 158.987 L. Beer barrel and dry barrel differ — pick from the dropdown carefully." },
        ],
        relatedIds: ["cubic-yard", "unit-converter", "length-converter", "concrete-volume"],
        tags: ["volume", "converter", "gallon", "litre"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "density-calc",
        slug: "density-calculator",
        title: "Density Calculator",
        shortTitle: "Density",
        category: "measurement",
        icon: "Equals",
        iconColor: "text-indigo-700 dark:text-indigo-300",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Density ρ = m / V, with a 12-material reference table built-in.",
        longDescription:
            "Compute density from any mass / volume pair. Compare against built-in densities of 12 common construction materials.",
        inputs: [
            { name: "mass", label: "Mass", type: "number", unit: "kg", default: 100, min: 0, step: 0.1 },
            { name: "volume", label: "Volume", type: "number", unit: "m³", default: 0.05, min: 0, step: 0.001 },
            { name: "compare", label: "Compare to Material", type: "select", default: "none", options: [
                { value: "none", label: "(Pure calculation)" },
                { value: "concrete", label: "Concrete (2400)" },
                { value: "steel", label: "Steel (7850)" },
                { value: "wood", label: "Wood, oak (700)" },
                { value: "aluminium", label: "Aluminium (2700)" },
                { value: "glass", label: "Glass (2500)" },
                { value: "brick", label: "Brick (1800)" },
                { value: "water", label: "Water (1000)" },
                { value: "ice", label: "Ice (917)" },
                { value: "soil", label: "Topsoil (1300)" },
                { value: "sand", label: "Sand (1600)" },
                { value: "gravel", label: "Gravel (1700)" },
                { value: "asphalt", label: "Asphalt (2300)" },
            ] },
        ],
        compute: (v) => {
            const m = num(v.mass);
            const V = Math.max(num(v.volume), 0.000001);
            const rho = m / V;
            const refMap = { concrete: 2400, steel: 7850, wood: 700, aluminium: 2700, glass: 2500, brick: 1800, water: 1000, ice: 917, soil: 1300, sand: 1600, gravel: 1700, asphalt: 2300 };
            const ref = refMap[v.compare];
            const lbcuft = rho * 0.062428;
            const sg = rho / 1000;
            return {
                primary: { label: "Density", value: round(rho, 1), unit: "kg/m³" },
                breakdown: [
                    { label: "g/cm³", value: round(rho / 1000, 4), unit: "g/cm³" },
                    { label: "lb/ft³", value: round(lbcuft, 2), unit: "lb/ft³" },
                    { label: "Specific Gravity", value: round(sg, 4), unit: "" },
                    { label: "Floats in Water?", value: rho < 1000 ? "Yes" : "No", unit: "" },
                    ...(ref ? [{ label: "Vs " + v.compare + " (" + ref + " kg/m³)", value: round((rho / ref) * 100, 1), unit: "%" }] : []),
                ],
            };
        },
        formula: {
            equation: "ρ = m / V",
            explanation:
                "Density is mass per unit volume. Specific gravity = density of substance / density of water (at 4 °C, 1000 kg/m³).",
        },
        examples: [
            { title: "100 kg in 0.05 m³", inputs: {}, result: "2000 kg/m³ (close to brick / sand)" },
        ],
        faqs: [
            { q: "Is steel really 7850?", a: "Yes — for plain carbon steel. Stainless ≈ 7900-8000, cast iron 7100-7300." },
            { q: "What units to feed in?", a: "kg and m³. Use the unit converter to translate from imperial first." },
        ],
        relatedIds: ["unit-converter", "cubic-yard", "weight-converter", "material-quantity"],
        tags: ["density", "rho", "specific gravity"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "weight-converter",
        slug: "weight-converter",
        title: "Weight Converter",
        shortTitle: "Weight",
        category: "measurement",
        icon: "Scales",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Convert mass: kg ↔ g ↔ mg ↔ lb ↔ oz ↔ metric ton ↔ US ton.",
        longDescription:
            "Convert any mass between metric (mg, g, kg, tonne) and imperial (oz, lb, US ton, UK ton, stone) units.",
        inputs: [
            { name: "value", label: "Value", type: "number", unit: "", default: 1, step: 0.0001 },
            { name: "from", label: "From Unit", type: "select", default: "kg", options: [
                { value: "mg", label: "Milligram (mg)" },
                { value: "g", label: "Gram (g)" },
                { value: "kg", label: "Kilogram (kg)" },
                { value: "tonne", label: "Metric Tonne" },
                { value: "oz", label: "Ounce (oz)" },
                { value: "lb", label: "Pound (lb)" },
                { value: "stone", label: "Stone (UK, 14 lb)" },
                { value: "ston", label: "US Short Ton (2000 lb)" },
                { value: "lton", label: "UK Long Ton (2240 lb)" },
            ] },
        ],
        compute: (v) => {
            const x = num(v.value);
            const f = { mg: 0.000001, g: 0.001, kg: 1, tonne: 1000, oz: 0.0283495, lb: 0.453592, stone: 6.35029, ston: 907.185, lton: 1016.05 };
            const kg = x * (f[v.from] || 1);
            return {
                primary: { label: "Kilograms", value: round(kg, 6), unit: "kg" },
                breakdown: [
                    { label: "Milligrams", value: round(kg / f.mg, 0), unit: "mg" },
                    { label: "Grams", value: round(kg / f.g, 3), unit: "g" },
                    { label: "Metric Tonnes", value: round(kg / f.tonne, 6), unit: "t" },
                    { label: "Ounces", value: round(kg / f.oz, 4), unit: "oz" },
                    { label: "Pounds", value: round(kg / f.lb, 4), unit: "lb" },
                    { label: "Stones (UK)", value: round(kg / f.stone, 4), unit: "st" },
                    { label: "US Short Tons", value: round(kg / f.ston, 6), unit: "ston" },
                    { label: "UK Long Tons", value: round(kg / f.lton, 6), unit: "lton" },
                ],
            };
        },
        formula: {
            equation: "kg = value × factor;  target = kg / factor_target",
            explanation:
                "1 kg = 2.2046 lb. 1 lb = 16 oz = 0.4536 kg. US short ton = 2000 lb = 907 kg. Metric tonne = 1000 kg.",
        },
        examples: [
            { title: "100 kg to lb / oz", inputs: { value: 100, from: "kg" }, result: "220.46 lb · 3527.4 oz" },
        ],
        faqs: [
            { q: "Mass vs weight?", a: "Strictly, mass is in kg and weight in newtons (kg × g). In day-to-day use, 'weight' is used for mass — the lb-kg conversion is mass-to-mass." },
            { q: "Stone — still used?", a: "Yes in the UK & Ireland for human body weight. 1 stone = 14 lb = 6.35 kg." },
        ],
        relatedIds: ["unit-converter", "density-calc", "material-quantity", "length-converter"],
        tags: ["weight", "mass", "converter"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "material-quantity",
        slug: "material-quantity-calculator",
        title: "Material Quantity Calculator",
        shortTitle: "Material Quantity",
        category: "measurement",
        icon: "Package",
        iconColor: "text-rose-700 dark:text-rose-300",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Mass of any construction material from L × W × H + density (kg / tons / bags).",
        longDescription:
            "From a volume + density, compute the mass needed to fill it: kg, tonnes and number of standard 50 kg bags. Pick from 12 built-in material densities or specify your own.",
        inputs: [
            { name: "length", label: "Length", type: "number", unit: "m", default: 5, min: 0, step: 0.1 },
            { name: "width", label: "Width", type: "number", unit: "m", default: 3, min: 0, step: 0.1 },
            { name: "depth", label: "Depth", type: "number", unit: "m", default: 0.15, min: 0, step: 0.01 },
            { name: "material", label: "Material", type: "select", default: "concrete", options: [
                { value: "concrete", label: "Concrete (2400 kg/m³)" },
                { value: "cement", label: "Cement (1440 kg/m³)" },
                { value: "sand", label: "Sand, dry (1600 kg/m³)" },
                { value: "gravel", label: "Gravel (1700 kg/m³)" },
                { value: "soil", label: "Topsoil (1300 kg/m³)" },
                { value: "brick", label: "Brick (1800 kg/m³)" },
                { value: "steel", label: "Steel (7850 kg/m³)" },
                { value: "wood", label: "Wood, oak (700 kg/m³)" },
                { value: "asphalt", label: "Asphalt (2300 kg/m³)" },
                { value: "mulch", label: "Mulch (700 kg/m³)" },
                { value: "water", label: "Water (1000 kg/m³)" },
                { value: "custom", label: "Custom Density" },
            ] },
            { name: "customDensity", label: "Custom Density", type: "number", unit: "kg/m³", default: 1000, min: 100, step: 25 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 25, step: 1 },
            { name: "bagSize", label: "Bag Size", type: "number", unit: "kg", default: 50, min: 1, step: 1 },
        ],
        compute: (v) => {
            const V = num(v.length) * num(v.width) * num(v.depth);
            const dMap = { concrete: 2400, cement: 1440, sand: 1600, gravel: 1700, soil: 1300, brick: 1800, steel: 7850, wood: 700, asphalt: 2300, mulch: 700, water: 1000 };
            const d = v.material === "custom" ? num(v.customDensity, 1000) : (dMap[v.material] || 2400);
            const wasted = V * (1 + num(v.wastage, 0) / 100);
            const kg = wasted * d;
            const bags = Math.ceil(kg / num(v.bagSize, 50));
            return {
                primary: { label: "Mass Required", value: round(kg, 1), unit: "kg" },
                breakdown: [
                    { label: "Volume", value: round(V, 3), unit: "m³" },
                    { label: "Volume + Wastage", value: round(wasted, 3), unit: "m³" },
                    { label: "Mass in Tonnes", value: round(kg / 1000, 3), unit: "t" },
                    { label: "Mass in lb", value: round(kg * 2.2046, 1), unit: "lb" },
                    { label: "Bags @ " + num(v.bagSize, 50) + " kg", value: bags, unit: "bags" },
                    { label: "Density Used", value: d, unit: "kg/m³" },
                ],
            };
        },
        formula: {
            equation: "Mass = L × W × D × (1 + waste%) × density",
            explanation:
                "Compute volume from dimensions, multiply by material density and a wastage allowance, divide by bag size for the number of bags.",
        },
        examples: [
            { title: "5 × 3 × 0.15 m concrete slab, 5 % waste", inputs: {}, result: "≈ 5670 kg (5.67 t · 114 × 50 kg bags)" },
        ],
        faqs: [
            { q: "Is bulk density same as compacted?", a: "No — bulk (loose) density is lower. For compacted gravel, multiply bulk density × 1.05-1.10." },
            { q: "Custom material?", a: "Pick 'Custom Density' and enter the material's bulk density in kg/m³ from the supplier datasheet." },
        ],
        relatedIds: ["cubic-yard", "density-calc", "concrete-volume", "weight-converter"],
        tags: ["material", "quantity", "mass", "bags"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "super-built-up-area",
        slug: "super-built-up-area-calculator",
        title: "Super Built-up Area Calculator",
        shortTitle: "Super Built-up",
        category: "measurement",
        icon: "FrameCorners",
        iconColor: "text-fuchsia-700 dark:text-fuchsia-300",
        iconBg: "bg-fuchsia-100 dark:bg-fuchsia-950/40",
        description: "Convert carpet area → built-up → super built-up using RERA loading factor and balcony / common areas.",
        longDescription:
            "Real-estate area calculator that walks from Carpet Area (RERA-defined usable area) to Built-up Area (carpet + walls + balcony) and finally Super Built-up Area (built-up + share of lobby, lift, staircase, society room — the so-called 'loading factor' of 25-35 % typical in Indian apartments). Returns price-per-sqft on each base so buyers can compare apples-to-apples.",
        inputs: [
            { name: "carpet", label: "Carpet Area (RERA)", type: "number", unit: "sq ft", default: 800, min: 50, step: 10 },
            { name: "wallPct", label: "Wall Area (% of Carpet)", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 0.5, help: "Internal & external walls — typical 5-12%" },
            { name: "balcony", label: "Balcony Area", type: "number", unit: "sq ft", default: 80, min: 0, step: 5 },
            { name: "loadingPct", label: "Loading Factor (Common Area %)", type: "number", unit: "%", default: 30, min: 0, max: 60, step: 1, help: "Lobby, lift, stairs, society — 25-35% typical" },
            { name: "rate", label: "Quoted Rate per sq ft", type: "number", unit: "/sq ft", default: 8500, min: 0, step: 50, help: "Builder's headline price" },
        ],
        compute: (v) => {
            const carpet = num(v.carpet, 0);
            const wallPct = num(v.wallPct, 0);
            const balcony = num(v.balcony, 0);
            const loadingPct = num(v.loadingPct, 0);
            const rate = num(v.rate, 0);

            const wallArea = carpet * (wallPct / 100);
            const builtUp = carpet + wallArea + balcony;
            const superBuiltUp = builtUp * (1 + loadingPct / 100);
            const efficiency = superBuiltUp > 0 ? (carpet / superBuiltUp) * 100 : 0;
            const totalCost = superBuiltUp * rate;
            const ratePerCarpet = carpet > 0 ? totalCost / carpet : 0;

            return {
                primary: { label: "Super Built-up Area", value: round(superBuiltUp, 2), unit: "sq ft" },
                breakdown: [
                    { label: "Carpet Area", value: round(carpet, 2), unit: "sq ft" },
                    { label: "Wall Area", value: round(wallArea, 2), unit: "sq ft" },
                    { label: "Balcony Area", value: round(balcony, 2), unit: "sq ft" },
                    { label: "Built-up Area", value: round(builtUp, 2), unit: "sq ft" },
                    { label: "Loading Factor Used", value: loadingPct, unit: "%" },
                    { label: "Common Area Loaded", value: round(superBuiltUp - builtUp, 2), unit: "sq ft" },
                    { label: "Carpet Efficiency", value: round(efficiency, 1), unit: "%" },
                    { label: "Total Cost (Headline Rate × Super B/U)", value: round(totalCost, 0), unit: "", money: true },
                    { label: "Effective Rate per Carpet sq ft", value: round(ratePerCarpet, 0), unit: "", money: true },
                    { label: "Super Built-up in m²", value: round(superBuiltUp / 10.764, 2), unit: "m²" },
                ],
                notes: "RERA mandates that ALL marketing materials show Carpet Area, but builders still quote rates on Super Built-up. Always compute the effective rate-per-carpet to compare across projects.",
            };
        },
        formula: {
            equation: "Built-up = Carpet + Walls + Balcony\nSuper Built-up = Built-up × (1 + Loading%)\nEfficiency = Carpet ÷ Super Built-up",
            explanation:
                "Carpet Area is the RERA-defined usable space (excluding walls). Built-up adds wall thickness and balcony. Super Built-up loads a proportional share of lobby, lift shaft, stairs and society amenities — the 'loading factor' that ranges 20-40 % depending on project quality and amenities.",
            steps: [
                "Carpet Area is the wall-to-wall floor space (RERA filing).",
                "Add wall area (~8 % of carpet) + balcony to get Built-up.",
                "Multiply Built-up by (1 + Loading %) to get Super Built-up.",
                "Compare effective rate-per-carpet across competing projects.",
            ],
        },
        examples: [
            { title: "800 sqft carpet, 30% loading, rate=8500/sqft", inputs: {}, result: "Super B/U ≈ 1145 sqft · Total 97.4 L · Effective 12 175/sqft on carpet" },
        ],
        faqs: [
            { q: "Why does loading factor vary so much?", a: "Premium projects with grand lobbies, multiple lifts, clubhouses and gardens have higher loading (35-40 %). Affordable / utility-grade projects keep it under 25 %." },
            { q: "Is super built-up legal under RERA?", a: "RERA prohibits selling on Super Built-up alone — agreements must show Carpet. Builders still quote rates on Super for marketing parity. Always check both numbers in the agreement." },
            { q: "How to verify carpet area?", a: "Measure wall-to-wall after possession. RERA allows ±3 % tolerance. Beyond that, the buyer can claim refund of proportional cost." },
        ],
        relatedIds: ["area", "square-foot", "land-area", "construction-cost", "emi-home-loan"],
        tags: ["super built-up", "carpet area", "rera", "real estate", "loading factor"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "parking-space",
        slug: "parking-space-calculator",
        title: "Parking Space Calculator",
        shortTitle: "Parking Space",
        category: "measurement",
        icon: "Car",
        iconColor: "text-fuchsia-700 dark:text-fuchsia-300",
        iconBg: "bg-fuchsia-100 dark:bg-fuchsia-950/40",
        description: "Total parking area for N vehicles — with driveway aisle, layout type and residential/commercial mode.",
        longDescription:
            "Parking-space calculator following IRC SP-12, NBC and IS:8506 guidelines. Computes total parking footprint for a given number of vehicles, the aisle/driveway allowance for the chosen layout (parallel / perpendicular / 60° angled / 45° angled), and a layout-efficiency ratio. Supports residential (compact car), SUV, light commercial vehicle and 2-wheeler stalls.",
        inputs: [
            { name: "count", label: "Number of Vehicles", type: "number", unit: "veh", default: 20, min: 1, max: 5000, step: 1 },
            { name: "vehicle", label: "Vehicle Type", type: "select", default: "car", options: [
                { value: "car", label: "Compact Car (5.0 × 2.5 m)" },
                { value: "suv", label: "SUV / MPV (5.5 × 2.7 m)" },
                { value: "lcv", label: "Light Commercial (6.0 × 3.0 m)" },
                { value: "twoWheeler", label: "Two-Wheeler (2.0 × 0.9 m)" },
            ] },
            { name: "layout", label: "Layout Type", type: "select", default: "perpendicular", options: [
                { value: "parallel", label: "Parallel (along curb)" },
                { value: "perpendicular", label: "Perpendicular (90°)" },
                { value: "angle60", label: "Angled 60°" },
                { value: "angle45", label: "Angled 45°" },
            ] },
            { name: "mode", label: "Site Type", type: "select", default: "residential", options: [
                { value: "residential", label: "Residential" },
                { value: "commercial", label: "Commercial / Mall" },
                { value: "industrial", label: "Industrial" },
            ] },
            { name: "stallEffPct", label: "Stall-to-Aisle Efficiency", type: "number", unit: "%", default: 65, min: 30, max: 90, step: 1, help: "Stall area ÷ total parking area — typical 55-75%" },
        ],
        compute: (v) => {
            const count = num(v.count, 0);
            const stalls = {
                car: { L: 5.0, W: 2.5, label: "Car" },
                suv: { L: 5.5, W: 2.7, label: "SUV" },
                lcv: { L: 6.0, W: 3.0, label: "LCV" },
                twoWheeler: { L: 2.0, W: 0.9, label: "Two-Wheeler" },
            };
            const s = stalls[v.vehicle] || stalls.car;
            const stallArea = s.L * s.W; // m²
            const totalStallArea = stallArea * count;

            // Layout multipliers (stall + share of aisle / driveway). Industry-standard.
            const layoutMult = {
                parallel: 1.55,        // long aisle, narrow stalls — least efficient depthwise
                perpendicular: 1.55,   // 90° - widest aisle (~7.0 m two-way)
                angle60: 1.40,
                angle45: 1.30,
            };
            const m = layoutMult[v.layout] || 1.55;

            // Mode multipliers — commercial sites need more circulation
            const modeMult = { residential: 1.0, commercial: 1.10, industrial: 1.15 }[v.mode] || 1.0;

            const eff = num(v.stallEffPct, 65) / 100;
            // Total area: stall × layoutMultiplier × modeMultiplier, divided by user's efficiency
            const totalArea = (totalStallArea * m * modeMult) / eff;
            const aisleArea = totalArea - totalStallArea;
            const perVehicle = count > 0 ? totalArea / count : 0;

            return {
                primary: { label: "Total Parking Area Required", value: round(totalArea, 1), unit: "m²" },
                breakdown: [
                    { label: "Stall Footprint (per veh)", value: round(stallArea, 2), unit: "m²" },
                    { label: "Total Stall Area", value: round(totalStallArea, 1), unit: "m²" },
                    { label: "Aisle / Driveway Area", value: round(aisleArea, 1), unit: "m²" },
                    { label: "Area per Vehicle (incl. aisle)", value: round(perVehicle, 1), unit: "m²" },
                    { label: "Total Parking in sq ft", value: round(totalArea * 10.764, 0), unit: "sq ft" },
                    { label: "Vehicle Type", value: s.label, unit: "" },
                    { label: "Layout Multiplier", value: m, unit: "×" },
                    { label: "Site-Type Multiplier", value: modeMult, unit: "×" },
                    { label: "Stall Efficiency", value: round(eff * 100, 0), unit: "%" },
                ],
                notes: "Add 5-10 % extra for ramps, columns and turning radii in basement parking. Most municipal authorities mandate 1 car-parking per 80-100 m² built-up area for residential and 1 per 50 m² for commercial.",
            };
        },
        formula: {
            equation: "Total Area = (N × Stall × Layout × ModeMult) ÷ Efficiency",
            explanation:
                "Each parked vehicle requires its own stall footprint plus a proportional share of the access aisle / driveway. The layout multiplier (1.30 for 45° angled to 1.55 for perpendicular) covers aisle width; the mode multiplier accounts for higher circulation needs in malls / industrial sites; the efficiency factor (≈ 65 % for surface lots, ≈ 55 % for basement) divides out final overhead.",
            steps: [
                "Compute stall footprint = L × W per vehicle type.",
                "Multiply by vehicle count for total stall area.",
                "Apply layout multiplier (perp 1.55, parallel 1.55, 60° 1.40, 45° 1.30).",
                "Apply site-type multiplier (residential 1.0, commercial 1.10, industrial 1.15).",
                "Divide by stall efficiency (typical 60-70 %) to get total parking area.",
            ],
        },
        examples: [
            { title: "20 cars, perpendicular, residential", inputs: {}, result: "≈ 595 m² (≈ 6406 sq ft) · ~30 m² per car incl aisles" },
            { title: "100 cars, 45° angled, commercial mall", inputs: { count: 100, layout: "angle45", mode: "commercial" }, result: "≈ 2120 m² · ~21 m² per car (45° saves space)" },
        ],
        faqs: [
            { q: "What's the minimum parking required by code?", a: "NBC India: 1 ECS (equivalent car space) per dwelling for residential, 2 ECS per 100 m² for commercial. ECS = 13.75 m² nominal. Local DCR may differ." },
            { q: "Why does perpendicular need so much aisle?", a: "A 90° stall needs a 6.0-7.0 m wide aisle for two-way traffic; angled stalls (45-60°) reduce this to 4.0-5.5 m, saving 15-20 % of total area." },
            { q: "Should I include disabled parking?", a: "Yes — IS 4963 mandates 3.6 m wide stalls (vs 2.5 m standard), 1 stall per 25 vehicles. Add ~10 % overhead to your total." },
        ],
        relatedIds: ["area", "land-area", "square-foot", "super-built-up-area", "construction-cost"],
        tags: ["parking", "space planning", "layout", "ECS", "driveway"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
