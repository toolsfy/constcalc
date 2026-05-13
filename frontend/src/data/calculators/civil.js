/* eslint-disable no-unused-vars */
import { round, num } from "./_helpers";

// CalcStructCost.com — Civil Engineering NEW calculators (5)
// Note: 5 additional civil calcs (excavation, stairs, beam-load, column-load, retaining-wall)
// remain in their original files but their `category` field has been switched to "civil",
// so they appear under this section automatically.

export const civilCalculators = [
    {
        id: "load",
        slug: "load-calculator",
        title: "Structural Load Calculator",
        shortTitle: "Load",
        category: "civil",
        icon: "Crosshair",
        iconColor: "text-yellow-700 dark:text-yellow-300",
        iconBg: "bg-yellow-100 dark:bg-yellow-950/40",
        description: "Total dead + live + wind/snow load on a floor or roof per IS 875 / ASCE 7.",
        longDescription:
            "Compute total un-factored and factored design loads. Combines self-weight (dead), occupancy (live) and environmental loads using LRFD combination 1.2D + 1.6L (or 1.2D + 1.0L + 1.0W) per IS 875-3.",
        inputs: [
            { name: "area", label: "Floor Area", type: "number", unit: "m²", default: 25, min: 0, step: 0.5 },
            { name: "deadLoad", label: "Dead Load (self + finish)", type: "number", unit: "kN/m²", default: 4.5, min: 0, max: 30, step: 0.1, help: "Slab+plaster ≈ 3.75 kN/m²; add finish 1.0" },
            { name: "use", label: "Occupancy", type: "select", default: "residential", options: [
                { value: "residential", label: "Residential — 2.0 kN/m²" },
                { value: "office", label: "Office — 2.5 kN/m²" },
                { value: "retail", label: "Retail / Shop — 4.0 kN/m²" },
                { value: "assembly", label: "Assembly / Public — 4.0 kN/m²" },
                { value: "library", label: "Library / Storage — 6.0 kN/m²" },
                { value: "industrial", label: "Industrial Light — 5.0 kN/m²" },
            ] },
            { name: "windLoad", label: "Wind / Snow Load", type: "number", unit: "kN/m²", default: 0, min: 0, max: 5, step: 0.1, help: "Add for sloped roofs / cyclonic / snow zones" },
            { name: "combo", label: "Load Combination", type: "select", default: "lrfd", options: [
                { value: "service", label: "Service (D + L)" },
                { value: "lrfd", label: "LRFD (1.2D + 1.6L + 0.5W)" },
                { value: "wind", label: "1.2D + 1.0L + 1.0W" },
            ] },
        ],
        compute: (v) => {
            const A = num(v.area);
            const D = num(v.deadLoad);
            const liveMap = { residential: 2.0, office: 2.5, retail: 4.0, assembly: 4.0, library: 6.0, industrial: 5.0 };
            const L = liveMap[v.use] || 2.0;
            const W = num(v.windLoad);
            let factor;
            if (v.combo === "service") factor = D + L + W;
            else if (v.combo === "lrfd") factor = 1.2 * D + 1.6 * L + 0.5 * W;
            else factor = 1.2 * D + 1.0 * L + 1.0 * W;
            const totalKN = factor * A;
            return {
                primary: { label: "Total Design Load", value: round(totalKN, 1), unit: "kN" },
                breakdown: [
                    { label: "Dead Load (D)", value: round(D, 2), unit: "kN/m²" },
                    { label: "Live Load (L)", value: round(L, 2), unit: "kN/m²" },
                    { label: "Wind / Snow (W)", value: round(W, 2), unit: "kN/m²" },
                    { label: "Combined Load", value: round(factor, 2), unit: "kN/m²" },
                    { label: "Total in Tonnes-Force", value: round(totalKN / 9.807, 2), unit: "t" },
                    { label: "Total in lbf", value: round(totalKN * 224.81, 0), unit: "lbf" },
                ],
                notes: "For seismic add 1.2D + 1.0L + 1.0EQ. Always verify with the latest national code applicable to your project.",
            };
        },
        formula: {
            equation: "w_factored = 1.2D + 1.6L + 0.5W;  Total = w × area",
            explanation:
                "Sum dead, live and environmental loads with their LRFD partial factors. Multiply by floor area to get total kN.",
            steps: [
                "Estimate dead load (slab self-weight + finishes).",
                "Pick live load from occupancy (IS 875-2).",
                "Add wind/snow if exposed (IS 875-3).",
                "Apply LRFD combination factors.",
                "Multiply by area for total design force.",
            ],
        },
        examples: [
            { title: "25 m² residential floor, 4.5 kN/m² DL, 2.0 kN/m² LL, LRFD", inputs: {}, result: "≈ 215.5 kN total" },
        ],
        faqs: [
            { q: "Why factor loads?", a: "Limit-state design adds safety margin to expected loads. 1.2 on dead, 1.6 on live covers under-estimates and overload events." },
            { q: "Common dead-load values?", a: "150 mm RCC slab ≈ 3.75 kN/m², 25 mm tile + plaster ≈ 1.0 kN/m², 230 mm brick wall ≈ 4.6 kN/m of length per metre height." },
        ],
        relatedIds: ["beam-load", "column-load", "slab-thickness", "foundation"],
        tags: ["load", "dead", "live", "lrfd", "is875"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "slab-thickness",
        slug: "slab-thickness-calculator",
        title: "Slab Thickness Calculator",
        shortTitle: "Slab Thickness",
        category: "civil",
        icon: "Note",
        iconColor: "text-stone-700 dark:text-stone-300",
        iconBg: "bg-stone-100 dark:bg-stone-900/40",
        description: "Recommended RCC slab depth from span/effective-depth ratios per IS 456 cl. 23.2.",
        longDescription:
            "Pick the support condition and slab type — get the minimum effective depth d, total thickness D and steel-area Ast (top + bottom) for a given span and load.",
        inputs: [
            { name: "span", label: "Effective Span", type: "number", unit: "m", default: 4, min: 1, step: 0.1 },
            { name: "support", label: "Support Condition", type: "select", default: "simple", options: [
                { value: "simple", label: "Simply Supported (l/d=20)" },
                { value: "continuous", label: "Continuous (l/d=26)" },
                { value: "cantilever", label: "Cantilever (l/d=7)" },
            ] },
            { name: "type", label: "Slab Type", type: "select", default: "oneway", options: [
                { value: "oneway", label: "One-way (l/b ≥ 2)" },
                { value: "twoway", label: "Two-way (l/b < 2)" },
                { value: "flat", label: "Flat Slab" },
            ] },
            { name: "load", label: "Total Factored Load", type: "number", unit: "kN/m²", default: 12, min: 0, step: 0.5 },
            { name: "fck", label: "Concrete Grade", type: "select", default: "25", options: [
                { value: "20", label: "M20" },
                { value: "25", label: "M25" },
                { value: "30", label: "M30" },
            ] },
            { name: "cover", label: "Clear Cover", type: "number", unit: "mm", default: 25, min: 15, max: 60, step: 5 },
        ],
        compute: (v) => {
            const span = num(v.span) * 1000; // mm
            const ratioMap = { simple: 20, continuous: 26, cantilever: 7 };
            const baseRatio = ratioMap[v.support] || 20;
            // Modification for two-way slab
            const typeFactor = v.type === "twoway" ? 1.3 : v.type === "flat" ? 0.9 : 1.0;
            const lOverD = baseRatio * typeFactor;
            const d_effective = Math.ceil(span / lOverD);
            const cover = num(v.cover);
            const barDia = 10; // typical
            const D_total = Math.ceil((d_effective + cover + barDia / 2) / 5) * 5;
            // Approx Ast per IS 456 cl. 26.5.2.1 (0.12 % HYSD)
            const Ast_min = (0.0012 * 1000 * D_total); // mm² per m width
            const w_factored = num(v.load); // already factored
            const Mu = (w_factored * Math.pow(num(v.span), 2)) / 8; // kNm/m for SS
            return {
                primary: { label: "Total Slab Thickness D", value: D_total, unit: "mm" },
                breakdown: [
                    { label: "Effective Depth d", value: d_effective, unit: "mm" },
                    { label: "l/d Ratio Used", value: round(lOverD, 1), unit: "" },
                    { label: "Min Steel Ast", value: round(Ast_min, 0), unit: "mm²/m" },
                    { label: "Design Moment Mu", value: round(Mu, 1), unit: "kNm/m" },
                    { label: "Recommended Bar Spacing", value: 150, unit: "mm c/c" },
                    { label: "Total Thickness in Inches", value: round(D_total / 25.4, 2), unit: "in" },
                ],
                notes: "Minimum slab thickness for fire rating: 100 mm (2 hr), 125 mm (3 hr) per IS 1641.",
            };
        },
        formula: {
            equation: "d = span / (l/d_ratio × type_factor);  D = d + cover + φ/2",
            explanation:
                "IS 456 sets span/effective-depth ratios: 20 (simply), 26 (continuous), 7 (cantilever). Multiply for two-way (1.3) or flat slab (0.9) and round up to nearest 5 mm.",
        },
        examples: [
            { title: "4 m simply-supported one-way slab", inputs: {}, result: "d = 200 mm, D ≈ 230 mm" },
        ],
        faqs: [
            { q: "Why l/d limits?", a: "They prevent excessive deflection without explicit deflection check. Going thinner needs Δ ≤ span/250 or span/350 per use." },
            { q: "Two-way slab?", a: "When the longer span / shorter span ratio is < 2, the slab spans both ways → smaller depth is acceptable." },
        ],
        relatedIds: ["concrete-slab", "beam-load", "load", "column-load"],
        tags: ["slab", "thickness", "is456", "depth"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "soil-bearing",
        slug: "soil-bearing-capacity-calculator",
        title: "Soil Bearing Capacity Calculator",
        shortTitle: "Soil Bearing",
        category: "civil",
        icon: "MapPinArea",
        iconColor: "text-amber-800 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Ultimate and safe bearing capacity (Terzaghi) for shallow strip / square footings.",
        longDescription:
            "Compute ultimate bearing capacity q_u using Terzaghi's bearing-capacity equation (qu = cNc + γDfNq + 0.5γBNγ) and the safe bearing q_safe = qu / FS. Provides Nc, Nq, Nγ for the chosen friction angle.",
        inputs: [
            { name: "shape", label: "Footing Shape", type: "select", default: "square", options: [
                { value: "strip", label: "Strip (continuous)" },
                { value: "square", label: "Square" },
                { value: "circle", label: "Circular" },
            ] },
            { name: "B", label: "Footing Width B", type: "number", unit: "m", default: 1.5, min: 0.3, step: 0.1 },
            { name: "Df", label: "Founding Depth Df", type: "number", unit: "m", default: 1.5, min: 0, step: 0.1 },
            { name: "phi", label: "Friction Angle φ", type: "number", unit: "°", default: 30, min: 0, max: 45, step: 1 },
            { name: "cohesion", label: "Cohesion c", type: "number", unit: "kPa", default: 0, min: 0, max: 200, step: 1 },
            { name: "gamma", label: "Soil Unit Weight γ", type: "number", unit: "kN/m³", default: 18, min: 12, max: 22, step: 0.5 },
            { name: "FS", label: "Factor of Safety", type: "number", unit: "", default: 3, min: 2, max: 4, step: 0.5 },
        ],
        compute: (v) => {
            const phi = (num(v.phi) * Math.PI) / 180;
            // Terzaghi bearing capacity factors (general shear)
            const Nq = Math.exp(Math.PI * Math.tan(phi)) * Math.pow(Math.tan(Math.PI / 4 + phi / 2), 2);
            const Nc = num(v.phi) === 0 ? 5.7 : (Nq - 1) / Math.tan(phi);
            const Ng = 2 * (Nq + 1) * Math.tan(phi);
            // Shape factors (Terzaghi)
            let sc = 1.0, sg = 1.0;
            if (v.shape === "square") { sc = 1.3; sg = 0.8; }
            if (v.shape === "circle") { sc = 1.3; sg = 0.6; }
            const c = num(v.cohesion);
            const g = num(v.gamma);
            const Df = num(v.Df);
            const B = num(v.B);
            const qu = sc * c * Nc + g * Df * Nq + 0.5 * sg * g * B * Ng;
            const FS = num(v.FS, 3);
            const qSafe = qu / FS;
            const Q_capacity = qSafe * (v.shape === "circle" ? Math.PI / 4 * B * B : (v.shape === "strip" ? 1 * B : B * B));
            return {
                primary: { label: "Safe Bearing Capacity", value: round(qSafe, 1), unit: "kPa" },
                breakdown: [
                    { label: "Ultimate Capacity q_u", value: round(qu, 1), unit: "kPa" },
                    { label: "Nc", value: round(Nc, 2), unit: "" },
                    { label: "Nq", value: round(Nq, 2), unit: "" },
                    { label: "Nγ", value: round(Ng, 2), unit: "" },
                    { label: "Allowable Total Load", value: round(Q_capacity, 1), unit: "kN" },
                    { label: "Safe Bearing in t/m²", value: round(qSafe / 9.807, 2), unit: "t/m²" },
                ],
                notes: "Reduce qSafe by 50 % for submerged conditions. Add 25 % for transient wind/seismic per IS 1904.",
            };
        },
        formula: {
            equation: "qu = sc·c·Nc + γ·Df·Nq + 0.5·sg·γ·B·Nγ;  q_safe = qu / FS",
            explanation:
                "Terzaghi's classic equation. Nc, Nq, Nγ depend only on φ. Shape factors sc, sg adjust for square/circular footings. Use FS = 3 for cohesive soil, 2.5 for granular.",
        },
        examples: [
            { title: "Square 1.5 m, Df 1.5 m, φ=30°, γ=18, c=0", inputs: {}, result: "qu ≈ 739 kPa, q_safe ≈ 246 kPa" },
        ],
        faqs: [
            { q: "Why FS = 3?", a: "Soil parameters carry uncertainty. FS 3 is standard for static dead+live; reduce to 2.0 for transient (wind, seismic)." },
            { q: "What if water table is high?", a: "Use submerged unit weight γ_sub = γ_sat − γ_w (≈ 9 kN/m³). This nearly halves Nγ contribution." },
        ],
        relatedIds: ["foundation", "load", "retaining-wall", "earthwork"],
        tags: ["soil", "bearing", "terzaghi", "geotech"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "foundation",
        slug: "foundation-calculator",
        title: "Foundation (Footing) Calculator",
        shortTitle: "Foundation",
        category: "civil",
        icon: "Cards",
        iconColor: "text-orange-800 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Isolated footing size, depth and concrete volume from column load and soil capacity.",
        longDescription:
            "Size a square / rectangular isolated footing for a given column axial load and soil safe bearing capacity. Returns footing dimensions, depth (one-way + two-way shear check) and concrete volume.",
        inputs: [
            { name: "P", label: "Column Axial Load", type: "number", unit: "kN", default: 1000, min: 0, step: 10 },
            { name: "qSafe", label: "Safe Bearing Capacity", type: "number", unit: "kPa", default: 200, min: 50, step: 5 },
            { name: "shape", label: "Footing Shape", type: "select", default: "square", options: [
                { value: "square", label: "Square" },
                { value: "rect", label: "Rectangular (1.5 : 1)" },
            ] },
            { name: "selfWeight", label: "Footing Self-Weight Allowance", type: "number", unit: "%", default: 10, min: 5, max: 20, step: 1 },
            { name: "thickness", label: "Footing Thickness", type: "number", unit: "mm", default: 500, min: 200, max: 1500, step: 25 },
            { name: "cover", label: "Clear Cover (bottom)", type: "number", unit: "mm", default: 50, min: 30, max: 80, step: 5 },
        ],
        compute: (v) => {
            const P = num(v.P);
            const q = num(v.qSafe);
            const sw = 1 + num(v.selfWeight, 10) / 100;
            const A_required = (P * sw) / q; // m²
            let L, W;
            if (v.shape === "rect") {
                W = Math.sqrt(Math.max(0, A_required) / 1.5);
                L = 1.5 * W;
            } else {
                L = W = Math.sqrt(Math.max(0, A_required));
            }
            // Round up to nearest 50 mm
            L = Math.ceil(L * 20) / 20;
            W = Math.ceil(W * 20) / 20;
            const A_provided = L * W;
            const T = num(v.thickness) / 1000;
            const concVol = L * W * T;
            const actualPressure = (P * sw) / A_provided;
            const safety = q / actualPressure;
            return {
                primary: { label: "Footing Size", value: `${round(L, 2)} × ${round(W, 2)}`, unit: "m" },
                breakdown: [
                    { label: "Required Area", value: round(A_required, 3), unit: "m²" },
                    { label: "Provided Area", value: round(A_provided, 3), unit: "m²" },
                    { label: "Footing Thickness D", value: T * 1000, unit: "mm" },
                    { label: "Concrete Volume", value: round(concVol, 3), unit: "m³" },
                    { label: "Bearing Pressure (Actual)", value: round(actualPressure, 1), unit: "kPa" },
                    { label: "Pressure Margin", value: round((safety - 1) * 100, 1), unit: "%" },
                ],
                notes: "Two-way punching shear and one-way wide-beam shear must be verified separately per IS 456 cl. 31.6.",
            };
        },
        formula: {
            equation: "A = P × (1 + sw%) / q_safe;  L = √(A) for square footing",
            explanation:
                "Footing area equals factored axial load (with self-weight) divided by safe bearing capacity. Then size length and width to that area for the chosen shape.",
        },
        examples: [
            { title: "1000 kN column, 200 kPa soil, square, 10 % SW", inputs: {}, result: "≈ 2.35 × 2.35 m, 0.5 m thick, 2.76 m³" },
        ],
        faqs: [
            { q: "When use rectangular footing?", a: "When column is on a property line, rectangular footings (1.5:1) keep the centroid under the load." },
            { q: "Footing thickness rule?", a: "Thumb rule: thickness ≥ 1/4 of footing projection beyond column. Always check punching shear." },
        ],
        relatedIds: ["soil-bearing", "load", "column-load", "footing-concrete"],
        tags: ["footing", "foundation", "isolated", "bearing"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "earthwork",
        slug: "earthwork-calculator",
        title: "Earthwork (Cut & Fill) Calculator",
        shortTitle: "Earthwork",
        category: "civil",
        icon: "TreePalm",
        iconColor: "text-green-800 dark:text-green-300",
        iconBg: "bg-green-100 dark:bg-green-950/40",
        description: "Cut and fill volumes, swell, compaction and number of dump-truck trips.",
        longDescription:
            "Calculate earthwork for site grading: cut volume, fill volume, net cut/fill, soil swell at the loose state and compacted shrinkage at the placed state. Outputs truck loads needed.",
        inputs: [
            { name: "length", label: "Site Length", type: "number", unit: "m", default: 30, min: 0, step: 0.5 },
            { name: "width", label: "Site Width", type: "number", unit: "m", default: 20, min: 0, step: 0.5 },
            { name: "cutDepth", label: "Average Cut Depth", type: "number", unit: "m", default: 0.6, min: 0, step: 0.05 },
            { name: "fillDepth", label: "Average Fill Depth", type: "number", unit: "m", default: 0.4, min: 0, step: 0.05 },
            { name: "swell", label: "Swell Factor", type: "number", unit: "%", default: 25, min: 0, max: 60, step: 1, help: "Loose vs in-situ; clay 30-40 %, sand 10-15 %" },
            { name: "compaction", label: "Compaction Shrinkage", type: "number", unit: "%", default: 12, min: 0, max: 30, step: 1, help: "Compacted vs in-situ; controlled fill 12-18 %" },
            { name: "truckCap", label: "Truck Capacity", type: "number", unit: "m³", default: 10, min: 1, step: 0.5 },
        ],
        compute: (v) => {
            const A = num(v.length) * num(v.width);
            const cutInsitu = A * num(v.cutDepth);
            const fillCompacted = A * num(v.fillDepth);
            const fillInsituRequired = fillCompacted / (1 - num(v.compaction, 0) / 100);
            const netInsitu = cutInsitu - fillInsituRequired; // +ve = export, -ve = import
            const exportLoose = Math.max(netInsitu, 0) * (1 + num(v.swell, 0) / 100);
            const importLoose = Math.max(-netInsitu, 0) * (1 + num(v.swell, 0) / 100);
            const trucks = Math.ceil(Math.max(exportLoose, importLoose) / num(v.truckCap, 1));
            return {
                primary: { label: netInsitu > 0 ? "Net Export" : "Net Import", value: round(Math.abs(netInsitu), 2), unit: "m³ in-situ" },
                breakdown: [
                    { label: "Cut Volume (in-situ)", value: round(cutInsitu, 2), unit: "m³" },
                    { label: "Fill Volume (compacted)", value: round(fillCompacted, 2), unit: "m³" },
                    { label: "Fill Volume (in-situ equivalent)", value: round(fillInsituRequired, 2), unit: "m³" },
                    { label: "Loose Volume to Move", value: round(Math.max(exportLoose, importLoose), 2), unit: "m³" },
                    { label: "Truck Trips (round-up)", value: trucks, unit: "trips" },
                    { label: "Site Area", value: round(A, 2), unit: "m²" },
                ],
                notes: "Swell raises volume from in-situ to loose; compaction shrinks from in-situ to placed. Always test the actual soil before relying on table factors.",
            };
        },
        formula: {
            equation: "V_cut = A × d_cut;  V_fill_insitu = V_fill_compacted / (1 − shrink);  Loose = in-situ × (1 + swell)",
            explanation:
                "Soil expands when excavated (swell) and shrinks when compacted. Convert all volumes to a common 'in-situ' state to net cut against fill, then convert to loose for trucking.",
            steps: [
                "Compute cut volume = area × cut depth.",
                "Compute fill volume (compacted) = area × fill depth.",
                "Convert fill to in-situ by ÷ (1 − shrinkage).",
                "Net cut − fill = export (+) or import (−).",
                "Convert to loose volume × (1 + swell) for truck count.",
            ],
        },
        examples: [
            { title: "30×20 m site, 0.6 m cut, 0.4 m fill, 25 % swell, 12 % shrink", inputs: {}, result: "≈ 87 m³ net cut, 12 trucks @ 10 m³" },
        ],
        faqs: [
            { q: "Typical swell factors?", a: "Sand 10-15 %, gravel 15-25 %, clay 30-40 %, weathered rock 50-70 %." },
            { q: "Why differ shrink from swell?", a: "Swell is loosened state (loaded onto truck). Compaction is the placed state under controlled moisture and effort — denser than in-situ." },
        ],
        relatedIds: ["excavation", "soil-bearing", "foundation", "retaining-wall"],
        tags: ["earthwork", "cut", "fill", "compaction"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
];
