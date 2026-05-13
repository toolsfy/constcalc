// Categories metadata for CalcStructCost.com
// Each category has: id, slug, name, description, accent (tailwind text class), icon (Phosphor name string)

export const categories = [
    {
        id: "construction",
        slug: "construction",
        name: "Construction",
        short: "Brick, mortar, plaster & masonry tools",
        description:
            "Brick, block, mortar, plaster, masonry and construction-cost calculators for civil works and on-site estimation.",
        icon: "Wall",
        accent: "text-orange-600 dark:text-orange-400",
        bg: "bg-orange-100 dark:bg-orange-950/40",
        border: "border-orange-300 dark:border-orange-900",
    },
    {
        id: "concrete-cement",
        slug: "concrete-cement",
        name: "Concrete & Cement",
        short: "Slab, footing, beam, column, mix-ratio & curing",
        description:
            "End-to-end concrete & cement calculators for slabs, footings, columns, beams, ready-mix orders, mix-ratio breakdowns and curing schedules.",
        icon: "Cube",
        accent: "text-stone-700 dark:text-stone-300",
        bg: "bg-stone-100 dark:bg-stone-800/60",
        border: "border-stone-300 dark:border-stone-700",
    },
    {
        id: "brick-block-work",
        slug: "brick-block-work",
        name: "Brick & Block Work",
        short: "Brick, block, AAC, mortar, masonry & retaining walls",
        description:
            "Brick, concrete block, AAC, mortar, partition, retaining and masonry wall calculators with opening deductions and full BOQ output.",
        icon: "CubeTransparent",
        accent: "text-red-700 dark:text-red-400",
        bg: "bg-red-100 dark:bg-red-950/40",
        border: "border-red-300 dark:border-red-900",
    },
    {
        id: "material",
        slug: "material",
        name: "Material & Finishing",
        short: "Paint, primer, tile, flooring, drywall & finishes",
        description:
            "Estimate paint coverage, primer, tile, flooring, drywall sheets, wallpaper rolls and interior/exterior finishing material with precision.",
        icon: "PaintRoller",
        accent: "text-rose-600 dark:text-rose-400",
        bg: "bg-rose-100 dark:bg-rose-950/40",
        border: "border-rose-300 dark:border-rose-900",
    },
    {
        id: "roofing",
        slug: "roofing",
        name: "Roofing",
        short: "Roof pitch, area, shingles, trusses, metal & gutters",
        description:
            "Roof pitch and slope, total roof area, shingle bundles, metal sheets, tiles, trusses, rain-gutter sizing and installed cost — calculators for residential and light-commercial roofs.",
        icon: "Tipi",
        accent: "text-amber-700 dark:text-amber-300",
        bg: "bg-amber-100 dark:bg-amber-950/40",
        border: "border-amber-300 dark:border-amber-900",
    },
    {
        id: "structural",
        slug: "structural",
        name: "Steel & Structural",
        short: "Rebar, BBS, beams, columns & loads",
        description:
            "Compute rebar weights, bar bending schedules and structural load capacities for beams and columns.",
        icon: "Barbell",
        accent: "text-slate-700 dark:text-slate-300",
        bg: "bg-slate-100 dark:bg-slate-800/60",
        border: "border-slate-300 dark:border-slate-700",
    },
    {
        id: "electrical",
        slug: "electrical",
        name: "Electrical",
        short: "Wire size, voltage drop, load & Ohm's law",
        description:
            "Wire sizing, voltage drop, electrical load, conduit fill and Ohm's-law calculators for licensed electricians.",
        icon: "Lightning",
        accent: "text-yellow-600 dark:text-yellow-400",
        bg: "bg-yellow-100 dark:bg-yellow-950/40",
        border: "border-yellow-300 dark:border-yellow-900",
    },
    {
        id: "plumbing",
        slug: "plumbing",
        name: "Plumbing",
        short: "Pipe flow, pump power, pressure & septic",
        description:
            "Pipe volume, flow rate, pump power, water pressure head and septic tank sizing tools.",
        icon: "Drop",
        accent: "text-sky-600 dark:text-sky-400",
        bg: "bg-sky-100 dark:bg-sky-950/40",
        border: "border-sky-300 dark:border-sky-900",
    },
    {
        id: "engineering",
        slug: "engineering",
        name: "Engineering & Cost",
        short: "Cost estimate, area & site planning",
        description:
            "Building cost, land area, gradient and site-planning calculators.",
        icon: "Calculator",
        accent: "text-emerald-600 dark:text-emerald-400",
        bg: "bg-emerald-100 dark:bg-emerald-950/40",
        border: "border-emerald-300 dark:border-emerald-900",
    },
    {
        id: "civil",
        slug: "civil-engineering",
        name: "Civil Engineering",
        short: "Loads, beams, slabs, footings, soil & earthwork",
        description:
            "Structural and geotechnical calculators for civil engineers — dead/live loads, beam reactions, slab thickness, soil bearing, foundations, retaining walls, earthwork and staircase design.",
        icon: "HardHat",
        accent: "text-yellow-700 dark:text-yellow-300",
        bg: "bg-yellow-100 dark:bg-yellow-950/40",
        border: "border-yellow-400 dark:border-yellow-800",
    },
    {
        id: "solar-energy",
        slug: "solar-energy",
        name: "Solar & Energy",
        short: "PV sizing, batteries, inverters, ROI & net metering",
        description:
            "Plan solar PV systems, battery banks, inverter sizing, ROI / payback period, energy savings, net-metering credits and total installed cost — for residential, commercial and off-grid solar.",
        icon: "Sun",
        accent: "text-orange-600 dark:text-orange-400",
        bg: "bg-orange-100 dark:bg-orange-950/40",
        border: "border-orange-400 dark:border-orange-800",
    },
    {
        id: "doors-windows",
        slug: "doors-windows",
        name: "Doors & Windows",
        short: "Sizing, frames, glass, curtains, ventilation",
        description:
            "Plan door and window installations — sizing, frames (timber / aluminium / UPVC), glass area, curtain fabric, ventilation and total cost. Real architectural standards (IS 4021, ASHRAE).",
        icon: "Door",
        accent: "text-indigo-600 dark:text-indigo-400",
        bg: "bg-indigo-100 dark:bg-indigo-950/40",
        border: "border-indigo-400 dark:border-indigo-800",
    },
    {
        id: "water-drainage",
        slug: "water-drainage",
        name: "Water & Drainage",
        short: "Pipe flow, drainage, rainwater, stormwater, irrigation",
        description:
            "Hydraulic and drainage calculators — pipe flow & pressure, drainage / stormwater sizing, rainwater harvesting, irrigation demand, sump-pump sizing. Manning, Hazen-Williams and rational-method backed.",
        icon: "Drop",
        accent: "text-cyan-600 dark:text-cyan-400",
        bg: "bg-cyan-100 dark:bg-cyan-950/40",
        border: "border-cyan-400 dark:border-cyan-800",
    },
    {
        id: "finance-legal",
        slug: "finance-legal",
        name: "Construction Finance & Legal",
        short: "EMI, property tax, stamp duty, registration & invoice tools",
        description:
            "Construction finance & legal calculators — home-loan EMI with full amortization, property tax, stamp duty, registration cost and a SaaS-grade invoice generator. India / international ready.",
        icon: "Bank",
        accent: "text-emerald-700 dark:text-emerald-300",
        bg: "bg-emerald-100 dark:bg-emerald-950/40",
        border: "border-emerald-400 dark:border-emerald-800",
    },
    {
        id: "measurement",
        slug: "measurement-conversion",
        name: "Measurement & Unit Conversion",
        short: "Area, volume, length, weight, density, land area, multi-unit",
        description:
            "Convert between metric and imperial units, compute geometric areas and volumes, density and material quantity. Length, area, volume, mass and density — every construction unit covered.",
        icon: "Ruler",
        accent: "text-fuchsia-600 dark:text-fuchsia-400",
        bg: "bg-fuchsia-100 dark:bg-fuchsia-950/40",
        border: "border-fuchsia-400 dark:border-fuchsia-800",
    },
];

export const getCategory = (slug) => categories.find((c) => c.slug === slug);
