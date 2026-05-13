/* eslint-disable no-unused-vars */
import { round, num, safeDiv, clamp } from "./_helpers";

// CalcStructCost.com — Doors & Windows calculators (8 NEW, 2026-02)
// All real architectural standards: window-to-floor 10-20% (NBC India), ASHRAE 62.1
// ventilation rates, IS 4021 timber framing, Saint-Gobain glass coverage, fabric
// pleat ratios for curtains.

export const doorsWindowsCalculators = [
    {
        id: "window-size",
        slug: "window-size-calculator",
        title: "Window Size Calculator",
        shortTitle: "Window Size",
        category: "doors-windows",
        icon: "Browsers",
        iconColor: "text-indigo-700 dark:text-indigo-300",
        iconBg: "bg-indigo-100 dark:bg-indigo-950/40",
        description: "Recommend window size from room area, daylight target and climate (NBC / IS 7662).",
        longDescription:
            "Use NBC India / IES daylight rules to size a window: 10-12 % window-to-floor for residential, 20 % for naturally-lit work spaces, 5-8 % for AC interiors. Returns the minimum opening + a suggested standard size.",
        inputs: [
            { name: "roomL", label: "Room Length", type: "number", unit: "m", default: 4, min: 0, step: 0.1 },
            { name: "roomW", label: "Room Width", type: "number", unit: "m", default: 3.5, min: 0, step: 0.1 },
            { name: "use", label: "Room Use", type: "select", default: "bedroom", options: [
                { value: "bedroom", label: "Bedroom (10–12 %)" },
                { value: "living", label: "Living / Daylit (15 %)" },
                { value: "office", label: "Office / Workspace (20 %)" },
                { value: "kitchen", label: "Kitchen (15 %)" },
                { value: "bathroom", label: "Bathroom (8 %)" },
                { value: "ac", label: "Air-Conditioned (8 %)" },
            ] },
            { name: "windows", label: "Number of Windows", type: "number", unit: "", default: 1, min: 1, max: 6, step: 1 },
            { name: "height", label: "Preferred Window Height", type: "number", unit: "mm", default: 1200, min: 600, max: 2400, step: 50 },
        ],
        compute: (v) => {
            const A_floor = num(v.roomL) * num(v.roomW);
            const ratioMap = { bedroom: 0.11, living: 0.15, office: 0.20, kitchen: 0.15, bathroom: 0.08, ac: 0.08 };
            const ratio = ratioMap[v.use] || 0.10;
            const A_window = A_floor * ratio;
            const perWindow = A_window / num(v.windows, 1);
            const H = num(v.height) / 1000;
            const W = perWindow / H;
            // Pick next std width (multiples of 100 mm)
            const Wstd = Math.ceil((W * 1000) / 100) * 100;
            return {
                primary: { label: "Recommended Window", value: `${Wstd} × ${num(v.height)}`, unit: "mm" },
                breakdown: [
                    { label: "Floor Area", value: round(A_floor, 2), unit: "m²" },
                    { label: "Required Window Area (total)", value: round(A_window, 2), unit: "m²" },
                    { label: "Per Window Area", value: round(perWindow, 2), unit: "m²" },
                    { label: "Calculated Width", value: round(W * 1000, 0), unit: "mm" },
                    { label: "Standard Width (round-up)", value: Wstd, unit: "mm" },
                    { label: "Window-to-Floor Ratio", value: round(ratio * 100, 1), unit: "%" },
                ],
                notes: "NBC India: openings ≥ 10 % of floor for ventilation, ≥ 1/10 of floor for daylight in habitable rooms.",
            };
        },
        formula: {
            equation: "A_window = ratio × A_floor;  W_each = A_window / (n × H)",
            explanation:
                "Pick the window-to-floor ratio for the room's intended use, multiply by floor area, divide by chosen height to get width per window.",
        },
        examples: [
            { title: "4 × 3.5 m bedroom, 1 window, 1.2 m high", inputs: {}, result: "≈ 1300 × 1200 mm window" },
        ],
        faqs: [
            { q: "Why daylight ratios?", a: "Healthy interiors need 1.5–2.5 % daylight factor. Window-to-floor ratios are a quick proxy that meets most national codes." },
            { q: "Standard sizes?", a: "Common Indian: 600/900/1200/1500 × 1200/1500/1800 mm. Standard US: 24″/36″/48″ wide × 36″/48″/60″ tall." },
        ],
        relatedIds: ["glass-area", "ventilation", "upvc-window", "aluminum-frame", "window-cost"],
        tags: ["window", "size", "daylight", "nbc"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "door-frame",
        slug: "door-frame-calculator",
        title: "Door Frame Calculator",
        shortTitle: "Door Frame",
        category: "doors-windows",
        icon: "Garage",
        iconColor: "text-amber-800 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Timber, steel or aluminium door frame quantity — running metres + cubic feet of timber.",
        longDescription:
            "Calculate jamb + head running length, timber volume in CFT (for IS 4021 hardwood frames) or aluminium / steel section length. Includes a wastage factor and standard cross-sections.",
        inputs: [
            { name: "doorW", label: "Door Width", type: "number", unit: "mm", default: 900, min: 600, step: 50 },
            { name: "doorH", label: "Door Height", type: "number", unit: "mm", default: 2100, min: 1800, step: 50 },
            { name: "qty", label: "Number of Doors", type: "number", unit: "", default: 4, min: 1, step: 1 },
            { name: "material", label: "Frame Material", type: "select", default: "timber", options: [
                { value: "timber", label: "Hardwood Timber" },
                { value: "steel", label: "Steel Pressed" },
                { value: "aluminum", label: "Aluminium" },
            ] },
            { name: "sectionW", label: "Section Width", type: "number", unit: "mm", default: 100, min: 50, step: 5 },
            { name: "sectionT", label: "Section Thickness", type: "number", unit: "mm", default: 65, min: 25, step: 5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
            { name: "rate", label: "Rate / Unit", type: "number", unit: "", default: 1500, min: 0, step: 50, help: "/CFT for timber, /m for steel/alu" },
        ],
        compute: (v) => {
            const lengthPerDoor = (2 * num(v.doorH) + num(v.doorW)) / 1000; // jamb + head, in metres
            const total = lengthPerDoor * num(v.qty, 1) * (1 + num(v.wastage, 0) / 100);
            let primaryQty, primaryUnit, cost;
            if (v.material === "timber") {
                const sectionM2 = (num(v.sectionW) * num(v.sectionT)) / 1e6;
                const volM3 = total * sectionM2;
                const cft = volM3 * 35.315;
                primaryQty = round(cft, 2);
                primaryUnit = "CFT";
                cost = cft * num(v.rate);
            } else {
                primaryQty = round(total, 2);
                primaryUnit = "m";
                cost = total * num(v.rate);
            }
            return {
                primary: { label: "Frame Quantity", value: primaryQty, unit: primaryUnit , money: true },
                breakdown: [
                    { label: "Total Frame Length", value: round(total, 2), unit: "m" },
                    { label: "Per Door Length", value: round(lengthPerDoor, 2), unit: "m" },
                    { label: "Section Area", value: `${num(v.sectionW)} × ${num(v.sectionT)}`, unit: "mm" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Cost per Door", value: round(safeDiv(cost, Math.max(num(v.qty, 1), 1)), 0), unit: "" },
                ],
            };
        },
        formula: {
            equation: "L_per_door = 2H + W;  Total = qty × L × (1 + w);  V_timber = Total × b × t",
            explanation:
                "A 3-piece frame (2 jambs + head) wraps the door's perimeter minus the threshold. Multiply by section size for timber volume in m³ → CFT.",
            steps: [
                "Frame length per door = 2 × height + width.",
                "Multiply by quantity and wastage.",
                "For timber, multiply by section area to get m³ → CFT (× 35.315).",
                "For steel / aluminium, output is running metres directly.",
                "Multiply by rate for cost.",
            ],
        },
        examples: [
            { title: "4 doors × 900 × 2100 mm, 100 × 65 mm hardwood", inputs: {}, result: "≈ 5.07 CFT (7600 @ 1500/CFT)" },
        ],
        faqs: [
            { q: "Door frame timber?", a: "IS 4021 specifies seasoned hardwood. Common species: Sal, Teak, Sheesham. Sap-wood and dead knots not allowed." },
            { q: "Why double the height?", a: "Both jambs run the full door height; only one head spans the width. So total = 2H + W." },
        ],
        relatedIds: ["window-size", "aluminum-frame", "upvc-window", "window-cost"],
        tags: ["door", "frame", "timber", "is4021"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "glass-area",
        slug: "glass-area-calculator",
        title: "Glass Area Calculator",
        shortTitle: "Glass Area",
        category: "doors-windows",
        icon: "Aperture",
        iconColor: "text-sky-700 dark:text-sky-300",
        iconBg: "bg-sky-100 dark:bg-sky-950/40",
        description: "Total glass area, weight and cost for windows / partitions / facades.",
        longDescription:
            "Compute area in m² + sq ft and weight at the chosen thickness for float / toughened / laminated glass. Returns rate per sq ft and total. Glass density 2500 kg/m³.",
        inputs: [
            { name: "width", label: "Pane Width", type: "number", unit: "mm", default: 1200, min: 100, step: 10 },
            { name: "height", label: "Pane Height", type: "number", unit: "mm", default: 1500, min: 100, step: 10 },
            { name: "qty", label: "Number of Panes", type: "number", unit: "", default: 4, min: 1, step: 1 },
            { name: "thickness", label: "Thickness", type: "number", unit: "mm", default: 6, min: 3, max: 25, step: 1 },
            { name: "type", label: "Glass Type", type: "select", default: "toughened", options: [
                { value: "float", label: "Float (annealed)" },
                { value: "toughened", label: "Toughened" },
                { value: "laminated", label: "Laminated PVB" },
                { value: "lowE", label: "Low-E Insulated" },
            ] },
            { name: "ratePerSqft", label: "Rate / sq ft", type: "number", unit: "", default: 95, min: 0, step: 5 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 5, min: 0, max: 20, step: 1 },
        ],
        compute: (v) => {
            const A_one = (num(v.width) / 1000) * (num(v.height) / 1000);
            const A_total = A_one * num(v.qty, 1);
            const A_billing = A_total * (1 + num(v.wastage, 0) / 100);
            const sqft = A_billing * 10.764;
            const wt = A_total * (num(v.thickness) / 1000) * 2500; // kg
            const cost = sqft * num(v.ratePerSqft);
            return {
                primary: { label: "Total Glass Area", value: round(A_total, 2), unit: "m²" },
                breakdown: [
                    { label: "Per Pane Area", value: round(A_one, 2), unit: "m²" },
                    { label: "With Wastage", value: round(A_billing, 2), unit: "m²" },
                    { label: "Total in sq ft", value: round(sqft, 2), unit: "sq ft" },
                    { label: "Total Weight", value: round(wt, 1), unit: "kg" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Cost per Pane", value: round(safeDiv(cost, Math.max(num(v.qty, 1), 1)), 0), unit: "" },
                ],
                notes: v.type === "toughened" ? "Toughened glass cannot be cut or drilled after manufacture — order to exact size." : null,
            };
        },
        formula: {
            equation: "A = w × h × qty × (1 + waste%);  W = A × t × 2500 kg/m³",
            explanation:
                "Glass density is 2500 kg/m³. Each mm of thickness adds ~2.5 kg/m². Always order with at least 5 % wastage allowance for cuts and breakage.",
        },
        examples: [
            { title: "4 panes 1200 × 1500 × 6 mm toughened", inputs: {}, result: "≈ 7.2 m² · 108 kg · ~7239" },
        ],
        faqs: [
            { q: "Float vs toughened?", a: "Toughened is 4-5× stronger and breaks into harmless pebbles. Mandatory for ≥ 1.5 m² unsupported panes per IS 16231." },
            { q: "Glass weight rule of thumb?", a: "2.5 kg/m² per mm thickness. A 12 mm pane = 30 kg/m²." },
        ],
        relatedIds: ["window-size", "upvc-window", "aluminum-frame", "window-cost"],
        tags: ["glass", "toughened", "area", "weight"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "curtain",
        slug: "curtain-calculator",
        title: "Curtain Fabric Calculator",
        shortTitle: "Curtain",
        category: "doors-windows",
        icon: "FlagBanner",
        iconColor: "text-rose-700 dark:text-rose-300",
        iconBg: "bg-rose-100 dark:bg-rose-950/40",
        description: "Curtain fabric (running metres + panels) for any window — pencil, pinch or eyelet pleat.",
        longDescription:
            "Plan curtain fabric. Inputs: window width, drop, fabric width, pleat type. Outputs: panels needed, total fabric in running metres + cost.",
        inputs: [
            { name: "windowW", label: "Window / Track Width", type: "number", unit: "m", default: 2.0, min: 0.3, step: 0.05 },
            { name: "drop", label: "Curtain Drop", type: "number", unit: "m", default: 2.4, min: 0.5, step: 0.05 },
            { name: "fabricW", label: "Fabric Roll Width", type: "number", unit: "m", default: 1.4, min: 0.9, max: 3, step: 0.1, help: "Standard 1.10, 1.40 or 2.80 m" },
            { name: "pleat", label: "Pleat Type", type: "select", default: "pencil", options: [
                { value: "flat", label: "Flat (×1.0 fullness)" },
                { value: "pencil", label: "Pencil Pleat (×2.0)" },
                { value: "pinch", label: "Pinch Pleat (×2.5)" },
                { value: "eyelet", label: "Eyelet (×2.0)" },
                { value: "wave", label: "S-Wave (×1.8)" },
            ] },
            { name: "hemTop", label: "Top Hem", type: "number", unit: "cm", default: 8, min: 0, step: 1 },
            { name: "hemBot", label: "Bottom Hem", type: "number", unit: "cm", default: 12, min: 0, step: 1 },
            { name: "rate", label: "Fabric Rate", type: "number", unit: "/m", default: 350, min: 0, step: 25 },
        ],
        compute: (v) => {
            const fullnessMap = { flat: 1.0, pencil: 2.0, pinch: 2.5, eyelet: 2.0, wave: 1.8 };
            const fullness = fullnessMap[v.pleat] || 2;
            const requiredW = num(v.windowW) * fullness;
            const panels = Math.ceil(requiredW / num(v.fabricW, 1.4));
            const dropTotal = num(v.drop) + (num(v.hemTop) + num(v.hemBot)) / 100;
            const totalFabric = panels * dropTotal;
            const cost = totalFabric * num(v.rate);
            return {
                primary: { label: "Fabric Required", value: round(totalFabric, 2), unit: "m" },
                breakdown: [
                    { label: "Fullness Multiplier", value: fullness, unit: "×" },
                    { label: "Required Width (with fullness)", value: round(requiredW, 2), unit: "m" },
                    { label: "Number of Panels", value: panels, unit: "drops" },
                    { label: "Drop incl. Hems", value: round(dropTotal, 2), unit: "m" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Cost per Panel", value: round(cost / panels, 0), unit: "" , money: true },
                ],
                notes: "Add 5-10 cm extra at the top to allow for header tape stitching.",
            };
        },
        formula: {
            equation: "W_required = W_window × fullness;  panels = ⌈W_required / W_fabric⌉;  L = panels × (drop + hems)",
            explanation:
                "Fullness = how much fabric gathers per unit window width. Pencil pleat doubles it, pinch pleat 2.5×. Add hems to drop length.",
            steps: [
                "Multiply window width by fullness for required gathered width.",
                "Divide by fabric roll width and round up to whole panels.",
                "Add top + bottom hem to the drop.",
                "Multiply panels × drop = total running metres.",
            ],
        },
        examples: [
            { title: "2 m window × 2.4 m drop, pencil, 1.4 m fabric", inputs: {}, result: "3 panels · 7.8 m · ~2730" },
        ],
        faqs: [
            { q: "Pencil vs pinch pleat?", a: "Pencil is the most economical at 2× fullness. Pinch is more decorative at 2.5× and uses 25 % more fabric." },
            { q: "Do I need lining?", a: "Yes for daylight blocking. Lining adds 1× fabric width — buy lining matching the panel count, not the fullness." },
        ],
        relatedIds: ["window-size", "glass-area", "ventilation", "upvc-window"],
        tags: ["curtain", "fabric", "pleat", "window"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "window-cost",
        slug: "window-cost-calculator",
        title: "Window Cost Calculator",
        shortTitle: "Window Cost",
        category: "doors-windows",
        icon: "Storefront",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Total installed window cost — frame + glass + fittings + labour with overhead.",
        longDescription:
            "Build a transparent window estimate covering frame (timber / aluminium / UPVC), glass (single / DGU), hardware, sealants, labour and contractor margin. Returns /sq ft benchmark.",
        inputs: [
            { name: "width", label: "Window Width", type: "number", unit: "mm", default: 1200, min: 300, step: 50 },
            { name: "height", label: "Window Height", type: "number", unit: "mm", default: 1500, min: 300, step: 50 },
            { name: "qty", label: "Number of Windows", type: "number", unit: "", default: 6, min: 1, step: 1 },
            { name: "frame", label: "Frame Material", type: "select", default: "upvc", options: [
                { value: "timber", label: "Timber" },
                { value: "aluminum", label: "Aluminium Powder-Coated" },
                { value: "upvc", label: "UPVC Multi-Chamber" },
                { value: "steel", label: "Steel" },
            ] },
            { name: "framePerSqft", label: "Frame Rate", type: "number", unit: "/sqft", default: 380, min: 0, step: 10 },
            { name: "glassPerSqft", label: "Glass Rate", type: "number", unit: "/sqft", default: 110, min: 0, step: 5 },
            { name: "hardware", label: "Hardware (per window)", type: "number", unit: "", default: 600, min: 0, step: 50 },
            { name: "labourPerSqft", label: "Labour Rate", type: "number", unit: "/sqft", default: 60, min: 0, step: 5 },
            { name: "ohPct", label: "Overhead + Profit", type: "number", unit: "%", default: 18, min: 0, max: 35, step: 1 },
        ],
        compute: (v) => {
            const sqftPer = ((num(v.width) / 1000) * (num(v.height) / 1000)) * 10.764;
            const sqftTotal = sqftPer * num(v.qty, 1);
            const frame = sqftTotal * num(v.framePerSqft);
            const glass = sqftTotal * num(v.glassPerSqft);
            const hardware = num(v.hardware) * num(v.qty, 1);
            const labour = sqftTotal * num(v.labourPerSqft);
            const sub = frame + glass + hardware + labour;
            const op = sub * (num(v.ohPct, 0) / 100);
            const total = sub + op;
            return {
                primary: { label: "Total Cost", value: round(total, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Frame", value: round(frame, 0), unit: "" , money: true },
                    { label: "Glass", value: round(glass, 0), unit: "" , money: true },
                    { label: "Hardware", value: round(hardware, 0), unit: "" , money: true },
                    { label: "Labour", value: round(labour, 0), unit: "" , money: true },
                    { label: "Overhead + Profit", value: round(op, 0), unit: "" , money: true },
                    { label: "Total Area", value: round(sqftTotal, 1), unit: "sq ft" },
                    { label: "Cost per Window", value: round(safeDiv(total, Math.max(num(v.qty, 1), 1)), 0), unit: "" },
                    { label: "Cost per sq ft", value: round(total / sqftTotal, 0), unit: "/sqft" , money: true },
                ],
            };
        },
        formula: {
            equation: "Total = (frame + glass + labour) × sqft + hardware × qty;  + OH%",
            explanation:
                "Frame and glass are billed per sq ft. Hardware is per window. Labour is per sq ft. Apply contractor overhead-profit at the end.",
        },
        examples: [
            { title: "6 × 1200 × 1500 mm UPVC + 5 mm glass", inputs: {}, result: "116 sqft total · ≈ 84,600" },
        ],
        faqs: [
            { q: "UPVC vs aluminium?", a: "UPVC has better thermal & sound insulation, lower maintenance. Aluminium is slimmer profile, more colour options. Cost is similar today." },
            { q: "DGU worth it?", a: "Double-glazed units cut heat gain by 30-40 % and noise by 5-10 dB. Premium ~30-50 % over single glass — pays back via AC savings in 2-4 yrs." },
        ],
        relatedIds: ["window-size", "glass-area", "upvc-window", "aluminum-frame", "door-frame"],
        tags: ["window", "cost", "estimate"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "ventilation",
        slug: "ventilation-calculator",
        title: "Ventilation (ACH) Calculator",
        shortTitle: "Ventilation",
        category: "doors-windows",
        icon: "Wind",
        iconColor: "text-cyan-700 dark:text-cyan-300",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Required CFM / m³/h and air changes per hour (ACH) for any room — ASHRAE 62.1.",
        longDescription:
            "Pick a room use and get the required outdoor airflow per ASHRAE 62.1, plus the achievable ACH from your room volume. Outputs CFM, m³/h and the recommended fan / window opening size.",
        inputs: [
            { name: "length", label: "Room Length", type: "number", unit: "m", default: 4, min: 0.5, step: 0.1 },
            { name: "width", label: "Room Width", type: "number", unit: "m", default: 3.5, min: 0.5, step: 0.1 },
            { name: "height", label: "Ceiling Height", type: "number", unit: "m", default: 3, min: 2, step: 0.1 },
            { name: "use", label: "Room Use", type: "select", default: "bedroom", options: [
                { value: "bedroom", label: "Bedroom (4 ACH)" },
                { value: "living", label: "Living Room (6 ACH)" },
                { value: "kitchen", label: "Kitchen (15 ACH)" },
                { value: "bathroom", label: "Bathroom (8 ACH)" },
                { value: "office", label: "Office (6 ACH)" },
                { value: "garage", label: "Garage (8 ACH)" },
                { value: "smoking", label: "Smoking Lounge (30 ACH)" },
            ] },
            { name: "occupants", label: "Occupants", type: "number", unit: "", default: 2, min: 0, step: 1 },
        ],
        compute: (v) => {
            const V = num(v.length) * num(v.width) * num(v.height);
            const achMap = { bedroom: 4, living: 6, kitchen: 15, bathroom: 8, office: 6, garage: 8, smoking: 30 };
            const ach = achMap[v.use] || 4;
            const m3h = V * ach;
            const cfm = m3h * 0.5886;
            const ls = m3h / 3.6;
            const occupantCFM = num(v.occupants) * 7.5; // ASHRAE 62.1 person rate
            const finalCFM = Math.max(cfm, occupantCFM);
            // Window opening at 1 m/s wind crossing
            const openingArea = (m3h / 3600) / 1.0;
            return {
                primary: { label: "Required Airflow", value: round(finalCFM, 1), unit: "CFM" },
                breakdown: [
                    { label: "Room Volume", value: round(V, 2), unit: "m³" },
                    { label: "Air Changes / hour", value: ach, unit: "ACH" },
                    { label: "Airflow", value: round(m3h, 1), unit: "m³/h" },
                    { label: "Airflow", value: round(ls, 1), unit: "L/s" },
                    { label: "Per-Person Required", value: round(occupantCFM, 1), unit: "CFM" },
                    { label: "Window Opening at 1 m/s wind", value: round(openingArea, 2), unit: "m²" },
                ],
                notes: "ASHRAE 62.1: 7.5 CFM/person + 0.06 CFM/sq ft for offices. Use the larger of room ACH or occupant requirement.",
            };
        },
        formula: {
            equation: "Q (m³/h) = V × ACH;  CFM = Q × 0.5886",
            explanation:
                "Airflow equals room volume times required air changes per hour. ASHRAE 62.1 also sets a per-person rate; size to whichever is greater.",
        },
        examples: [
            { title: "4 × 3.5 × 3 m bedroom, 2 occupants, 4 ACH", inputs: {}, result: "≈ 99 CFM (168 m³/h)" },
        ],
        faqs: [
            { q: "What's ACH?", a: "Air changes per hour — number of times the room volume is replaced with outdoor air per hour. Bedrooms 4, kitchens 15, smoking 30." },
            { q: "Window or fan?", a: "Up to 6 ACH can be cross-ventilated by windows in mild climates. Higher ACH or sealed buildings need mechanical exhaust." },
        ],
        relatedIds: ["window-size", "glass-area", "upvc-window"],
        tags: ["ventilation", "ach", "ashrae", "airflow"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "aluminum-frame",
        slug: "aluminum-frame-calculator",
        title: "Aluminium Frame Calculator",
        shortTitle: "Aluminium Frame",
        category: "doors-windows",
        icon: "SquaresFour",
        iconColor: "text-zinc-700 dark:text-zinc-300",
        iconBg: "bg-zinc-100 dark:bg-zinc-900/40",
        description: "Aluminium section length, weight (kg) and cost for windows / doors / partitions.",
        longDescription:
            "Compute total aluminium running length, weight (at typical 1.2 kg/m for 2-track sliding sections) and material cost. Supports custom kg/m for premium / heavy systems.",
        inputs: [
            { name: "width", label: "Frame Width", type: "number", unit: "mm", default: 1500, min: 100, step: 10 },
            { name: "height", label: "Frame Height", type: "number", unit: "mm", default: 1200, min: 100, step: 10 },
            { name: "qty", label: "Number of Frames", type: "number", unit: "", default: 6, min: 1, step: 1 },
            { name: "type", label: "Frame Type", type: "select", default: "sliding2", options: [
                { value: "fixed", label: "Fixed (perimeter only)" },
                { value: "sliding2", label: "2-Track Sliding (extra mullion)" },
                { value: "sliding3", label: "3-Track Sliding" },
                { value: "casement", label: "Casement (perimeter + 1 mullion)" },
            ] },
            { name: "kgPerM", label: "Section Weight", type: "number", unit: "kg/m", default: 1.2, min: 0.3, max: 5, step: 0.05 },
            { name: "ratePerKg", label: "Rate per Kg", type: "number", unit: "/kg", default: 280, min: 0, step: 10 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const w = num(v.width) / 1000;
            const h = num(v.height) / 1000;
            const perim = 2 * (w + h);
            const extraMap = { fixed: 0, sliding2: h, sliding3: 2 * h, casement: h };
            const lengthPer = perim + extraMap[v.type];
            const total = lengthPer * num(v.qty, 1) * (1 + num(v.wastage, 0) / 100);
            const kg = total * num(v.kgPerM, 1.2);
            const cost = kg * num(v.ratePerKg);
            return {
                primary: { label: "Total Aluminium Length", value: round(total, 2), unit: "m" },
                breakdown: [
                    { label: "Per-Frame Length", value: round(lengthPer, 2), unit: "m" },
                    { label: "Total Weight", value: round(kg, 2), unit: "kg" },
                    { label: "Material Cost", value: round(cost, 0), unit: "" , money: true },
                    { label: "Cost per Frame", value: round(safeDiv(cost, Math.max(num(v.qty, 1), 1)), 0), unit: "" },
                    { label: "Frame Type", value: v.type === "sliding2" ? "2-Track Sliding" : v.type, unit: "" , money: true },
                ],
                notes: "Anodized: 250-300/kg. Powder-coated: 300-400/kg. Premium imported: 500+/kg.",
            };
        },
        formula: {
            equation: "L_per = 2(w+h) + extras_for_type;  Total = L_per × qty × (1 + waste);  Weight = L × kg/m",
            explanation:
                "Aluminium is sold by weight (currency/kg). Multiply running metres by the section's kg/m. Sliding & casement frames need extra mullions / tracks beyond the perimeter.",
        },
        examples: [
            { title: "6 × 1500 × 1200 mm 2-track sliding, 1.2 kg/m", inputs: {}, result: "≈ 41 m, 49 kg, ~13,720" },
        ],
        faqs: [
            { q: "Section choice?", a: "20-series for partitions, 27-series for windows, 40-series for sliding doors. Heavier sections = higher kg/m but better wind-load resistance." },
            { q: "Powder vs anodized?", a: "Anodized has metallic finish but limited colours. Powder-coating offers any RAL colour, lasts 20+ yr if salt-spray rated." },
        ],
        relatedIds: ["upvc-window", "glass-area", "window-size", "window-cost", "door-frame"],
        tags: ["aluminum", "frame", "section", "window"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "upvc-window",
        slug: "upvc-window-calculator",
        title: "UPVC Window Calculator",
        shortTitle: "UPVC Window",
        category: "doors-windows",
        icon: "DoorOpen",
        iconColor: "text-violet-700 dark:text-violet-300",
        iconBg: "bg-violet-100 dark:bg-violet-950/40",
        description: "UPVC frame perimeter, profile metres, reinforcement steel and total cost.",
        longDescription:
            "Plan a UPVC sliding / casement window. Computes profile running metres, GI reinforcement bars (must extend full perimeter at this profile size), gasket length and total installed cost.",
        inputs: [
            { name: "width", label: "Window Width", type: "number", unit: "mm", default: 1500, min: 600, step: 50 },
            { name: "height", label: "Window Height", type: "number", unit: "mm", default: 1200, min: 600, step: 50 },
            { name: "qty", label: "Number of Windows", type: "number", unit: "", default: 6, min: 1, step: 1 },
            { name: "type", label: "Window Type", type: "select", default: "sliding", options: [
                { value: "sliding", label: "2-Track Sliding (60 mm)" },
                { value: "casement", label: "Casement (70 mm)" },
                { value: "fixed", label: "Fixed (60 mm)" },
                { value: "tilt", label: "Tilt-and-Turn (88 mm)" },
            ] },
            { name: "ratePerSqft", label: "Installed Rate", type: "number", unit: "/sqft", default: 550, min: 0, step: 25 },
            { name: "wastage", label: "Wastage", type: "number", unit: "%", default: 8, min: 0, max: 25, step: 1 },
        ],
        compute: (v) => {
            const w = num(v.width) / 1000;
            const h = num(v.height) / 1000;
            const perim = 2 * (w + h);
            const extraMap = { sliding: h, casement: h, fixed: 0, tilt: h };
            const profileM = (perim + extraMap[v.type]) * num(v.qty, 1) * (1 + num(v.wastage, 0) / 100);
            const reinforcement = profileM * 0.95; // GI reinforcement runs ~95 % of profile
            const gasketM = profileM;
            const sqft = w * h * 10.764 * num(v.qty, 1);
            const cost = sqft * num(v.ratePerSqft);
            const profileWidth = { sliding: 60, casement: 70, fixed: 60, tilt: 88 }[v.type];
            return {
                primary: { label: "Total Installed Cost", value: round(cost, 0), unit: "" , money: true },
                breakdown: [
                    { label: "UPVC Profile Length", value: round(profileM, 2), unit: "m" },
                    { label: "GI Reinforcement", value: round(reinforcement, 2), unit: "m" },
                    { label: "EPDM Gasket Length", value: round(gasketM, 2), unit: "m" },
                    { label: "Total Window Area", value: round(sqft, 1), unit: "sq ft" },
                    { label: "Profile Width", value: profileWidth, unit: "mm" },
                    { label: "Cost per Window", value: round(safeDiv(cost, Math.max(num(v.qty, 1), 1)), 0), unit: "" },
                ],
                notes: "Specify multi-chamber (3-5 chamber) profile for thermal performance. Lead-free formulations are now standard (IS 10117).",
            };
        },
        formula: {
            equation: "Profile = 2(w+h) + extras;  GI ≈ 0.95 × profile;  Cost = sq ft × rate",
            explanation:
                "UPVC profiles need internal GI steel for stiffness — runs ~95 % of profile length. EPDM gasket equals profile length. Cost is normally quoted per sq ft installed.",
        },
        examples: [
            { title: "6 × 1500 × 1200 mm 2-track sliding", inputs: {}, result: "≈ 116 sqft · 63,700 installed" },
        ],
        faqs: [
            { q: "UPVC vs aluminium?", a: "UPVC: better insulation (U≈1.2), no condensation, no corrosion. Aluminium: thinner sightline, more colour options. Pick UPVC for thermal comfort." },
            { q: "Why GI reinforcement?", a: "UPVC alone bends under wind load. The 1.5 mm galvanised iron core inside the profile gives structural rigidity for windows > 1.2 m wide." },
        ],
        relatedIds: ["aluminum-frame", "glass-area", "window-size", "window-cost", "door-frame"],
        tags: ["upvc", "window", "profile", "gi"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
