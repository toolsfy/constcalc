// CalcStructCost.com — Blog content registry
// ─────────────────────────────────────────────────────────────────────────────
//
// HOW TO ADD OR EDIT BLOG POSTS (safe, scalable, non-breaking):
//
//   1. To ADD a new post: copy the template at the bottom of this file,
//      fill in all required fields, and append it to the `blogPosts` array.
//      The route /blog/<slug> is created automatically — no routing changes needed.
//
//   2. To EDIT an existing post: locate it by `slug`, edit the fields you want.
//      The `content` array supports: { type: "p" }, { type: "h2" }, { type: "h3" },
//      { type: "ul", items: ["..."] }, { type: "ol", items: ["..."] },
//      { type: "code", text: "..." }, { type: "callout", text: "..." }
//
//   3. NEVER modify Blog.jsx, BlogPost.jsx, or App.js when adding posts.
//      Those files are stable — they read from this array dynamically.
//
//   4. The FIRST post in the array is the "hero" post on the blog listing page.
//      Put your most recent / most important post first.
//
//   5. Required fields per post:
//      slug        — URL-safe string, unique, no spaces (e.g. "my-new-article")
//      title       — Full article title (used in <h1> and SEO <title>)
//      excerpt     — 1–2 sentence summary for listing page and meta description
//      author      — Byline string
//      date        — ISO 8601 date string "YYYY-MM-DD"
//      readTime    — Human string e.g. "5 min read"
//      cover       — Absolute image URL (Unsplash, CDN, or your own)
//      tags        — Array of lowercase strings for filtering
//      relatedCalcId — (optional) Calculator ID to link at the bottom of the post
//      content     — Array of content block objects (see types above)
//
// ─────────────────────────────────────────────────────────────────────────────

export const blogPosts = [
    {
        slug: "how-to-calculate-concrete-volume",
        title: "How to Calculate Concrete Volume — A Complete 2026 Guide",
        excerpt:
            "Learn how to estimate concrete volume for slabs, footings, and columns using simple formulas — including the 1.54 dry-volume factor every contractor should know.",
        author: "CalcStructCost Engineering Desk",
        date: "2026-02-04",
        readTime: "6 min read",
        cover: "https://images.unsplash.com/photo-1581092450399-5ae75a7a360f?w=1200&q=70",
        tags: ["concrete", "volume", "estimation"],
        relatedCalcId: "concrete-volume",
        content: [
            { type: "p", text: "Concrete volume is the foundation of every cost estimate. Whether you are pouring a small porch slab or a multi-storey RCC raft, getting this number right keeps your project on budget and on schedule." },
            { type: "h2", text: "The Basic Formula" },
            { type: "p", text: "For a rectangular pour the volume is simply length × width × thickness. The result is in cubic metres. Multiply by 35.3147 to get cubic feet, or by 1.30795 for cubic yards." },
            { type: "h2", text: "Why the 1.54 Factor?" },
            { type: "p", text: "Wet concrete contains water that fills voids in cement, sand and aggregate. When cured, the water evaporates and the volume shrinks. To compensate, multiply the wet volume by 1.54 to obtain the dry-material volume needed." },
            { type: "h2", text: "Adding Wastage" },
            { type: "p", text: "Industry standard wastage is 5 % for ready-mix and up to 10 % for site-mixed concrete on uneven ground. For our concrete volume calculator the default is 5 %." },
            { type: "h2", text: "Quick Example" },
            { type: "p", text: "A 5 m × 4 m × 0.15 m driveway slab with 5 % wastage requires 3.15 m³ of concrete — about 8 truckloads of a 5 m³ mixer. Use our Concrete Volume Calculator to crunch your specific numbers." },
        ],
    },
    {
        slug: "cement-bag-formula-explained",
        title: "Cement Bag Formula Explained — How Many Bags Per m³?",
        excerpt:
            "The exact derivation of cement bag count using mix ratio, dry-volume factor and cement density. With ready-to-use tables for M5–M25.",
        author: "CalcStructCost Engineering Desk",
        date: "2026-01-29",
        readTime: "5 min read",
        cover: "https://images.unsplash.com/photo-1765378025255-5c2ff04563f4?w=1200&q=70",
        tags: ["cement", "mix design"],
        relatedCalcId: "cement-bag",
        content: [
            { type: "p", text: "Knowing the cement bag count for any concrete grade is one of the most common questions on a construction site. Here's how the math works." },
            { type: "h2", text: "Step 1 — Dry Volume" },
            { type: "p", text: "Multiply your wet volume by 1.54 to get the dry-material volume." },
            { type: "h2", text: "Step 2 — Cement Portion" },
            { type: "p", text: "Divide by the sum of mix-ratio parts. For M20 (1:1.5:3), the cement portion is 1 / 5.5 = 0.182 of the dry volume." },
            { type: "h2", text: "Step 3 — Convert to Bags" },
            { type: "p", text: "Multiply the cement volume by 1440 kg/m³ (cement density) and divide by 50 kg per bag." },
            { type: "h2", text: "Quick Lookup Table (per m³)" },
            { type: "p", text: "M5: 2.4 bags · M7.5: 3.0 · M10: 4.0 · M15: 6.4 · M20: 8.0 · M25: 11.2 bags. Use our Cement Bag Calculator for precise numbers." },
        ],
    },
    {
        slug: "voltage-drop-iec-vs-nec",
        title: "Voltage Drop — IEC 3 % vs NEC 5 % Limits",
        excerpt:
            "Most engineers know voltage drop matters but pick the wrong limit. Here's the difference between IEC 60364, NEC 210.19 and the practical thresholds for branch and feeder circuits.",
        author: "CalcStructCost Electrical Desk",
        date: "2026-01-22",
        readTime: "4 min read",
        cover: "https://images.unsplash.com/photo-1550423732-a322236d2ff8?w=1200&q=70",
        tags: ["electrical", "voltage drop", "iec", "nec"],
        relatedCalcId: "voltage-drop",
        content: [
            { type: "p", text: "Voltage drop is the reduction in voltage along a conductor due to its resistance. Keeping it within limits ensures equipment runs efficiently and safely." },
            { type: "h2", text: "IEC 60364 — 3 % Limit" },
            { type: "p", text: "IEC 60364-5-52 recommends a maximum voltage drop of 3 % for lighting circuits and 5 % for power circuits under normal operating conditions." },
            { type: "h2", text: "NEC 210.19 — 5 % Limit" },
            { type: "p", text: "The National Electrical Code (NEC) in the US recommends no more than 3 % on branch circuits and 5 % total (branch + feeder) from the service panel to the outlet." },
            { type: "h2", text: "Practical Calculation" },
            { type: "p", text: "Voltage Drop = (2 × L × I × ρ) / A, where L = cable length (m), I = current (A), ρ = resistivity of conductor (Ω·mm²/m), A = cross-sectional area (mm²)." },
            { type: "h2", text: "Which Standard Should I Use?" },
            { type: "p", text: "Use IEC 60364 for projects in Europe, Asia, Australia and most international standards. Use NEC for US and Canada. Always check local authority having jurisdiction (AHJ) requirements." },
        ],
    },
    {
        slug: "rebar-weight-formula",
        title: "Rebar Weight Formula — The D²/162 Rule Demystified",
        excerpt:
            "The single formula every civil engineer uses to convert bar diameter to weight per metre — and why 162 is not a random number.",
        author: "CalcStructCost Structural Desk",
        date: "2026-01-15",
        readTime: "4 min read",
        cover: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=70",
        tags: ["rebar", "steel", "structural"],
        relatedCalcId: "steel-weight",
        content: [
            { type: "p", text: "Every structural engineer knows the formula: W = D²/162, where W is weight in kg/m and D is the diameter in mm. But where does 162 come from?" },
            { type: "h2", text: "Derivation" },
            { type: "p", text: "Steel density = 7850 kg/m³. A bar of diameter D mm has a cross-sectional area of π(D/2)² mm² = πD²/4 mm². Weight per metre = Area × density × 1 m = (πD²/4 mm²) × (7850 kg/m³) × (1 m) × (1 m²/1000000 mm²) = πD² × 7850 / 4000000 = D² × 0.00617 ≈ D²/162 kg/m." },
            { type: "h2", text: "Quick Reference (kg/m)" },
            { type: "ul", items: ["8mm: 0.395", "10mm: 0.617", "12mm: 0.888", "16mm: 1.578", "20mm: 2.469", "25mm: 3.854", "32mm: 6.313"] },
            { type: "h2", text: "Bar Bending Schedule" },
            { type: "p", text: "Multiply kg/m × total cut length of all bars of that diameter, then sum across all diameters to get total steel weight. Add 3–5 % for laps and wastage." },
        ],
    },
    {
        slug: "solar-panel-sizing-guide",
        title: "Solar Panel Sizing — How to Calculate Your System Size",
        excerpt:
            "A step-by-step methodology for sizing a residential or commercial solar PV system based on energy consumption, peak sun hours, and inverter capacity.",
        author: "CalcStructCost Solar Desk",
        date: "2026-01-08",
        readTime: "7 min read",
        cover: "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=70",
        tags: ["solar", "energy", "pv system"],
        relatedCalcId: "solar-battery",
        content: [
            { type: "p", text: "Sizing a solar PV system correctly means balancing three things: your energy consumption, available sunlight, and the battery/grid backup you need." },
            { type: "h2", text: "Step 1 — Calculate Your Daily Energy Need" },
            { type: "p", text: "Add up the wattage × hours per day for every appliance in your home or facility. The result is your daily energy consumption in Wh. Divide by 1000 to convert to kWh." },
            { type: "h2", text: "Step 2 — Find Your Peak Sun Hours" },
            { type: "p", text: "Peak Sun Hours (PSH) is the number of hours per day that solar irradiance equals 1000 W/m². For India this ranges from 4.5 to 6.5 PSH depending on location. For the UK it's typically 2.5–3.5." },
            { type: "h2", text: "Step 3 — Calculate Panel Capacity" },
            { type: "p", text: "System size (kWp) = Daily energy (kWh) / (PSH × system efficiency). Typical efficiency is 0.75–0.85 accounting for wiring, inverter, and dust losses." },
            { type: "h2", text: "Step 4 — Size the Battery Bank" },
            { type: "p", text: "Battery capacity (Ah) = Daily energy (Wh) × backup days / (system voltage × DoD). DoD (Depth of Discharge) is typically 0.5 for lead-acid and 0.8 for lithium." },
        ],
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// ACCESSOR — used by Blog.jsx, BlogPost.jsx, and RelatedPost components
// Do NOT modify these functions when adding posts.
// ─────────────────────────────────────────────────────────────────────────────

/** Get a single post by slug. Returns undefined if not found. */
export const getPost = (slug) => blogPosts.find((p) => p.slug === slug);

/** Get all posts sorted by date descending (newest first). */
export const getPostsSorted = () =>
    [...blogPosts].sort((a, b) => new Date(b.date) - new Date(a.date));

/** Get posts matching a tag (case-insensitive). */
export const getPostsByTag = (tag) =>
    blogPosts.filter((p) => p.tags.map((t) => t.toLowerCase()).includes(tag.toLowerCase()));

/** Get up to `n` related posts — excludes the current post. */
export const getRelatedPosts = (currentSlug, n = 3) =>
    blogPosts.filter((p) => p.slug !== currentSlug).slice(0, n);

// ─────────────────────────────────────────────────────────────────────────────
// BLOG POST TEMPLATE — copy this block to add a new post
// ─────────────────────────────────────────────────────────────────────────────
/*
    {
        slug: "your-url-safe-slug",
        title: "Your Full Article Title",
        excerpt: "One or two sentences summarising the article for the listing page and SEO meta description.",
        author: "CalcStructCost Engineering Desk",
        date: "2026-MM-DD",
        readTime: "X min read",
        cover: "https://images.unsplash.com/PHOTO_ID?w=1200&q=70",
        tags: ["tag1", "tag2"],
        relatedCalcId: "calc-id-here",   // optional — link to a specific calculator
        content: [
            { type: "p", text: "Your opening paragraph." },
            { type: "h2", text: "Section Heading" },
            { type: "p", text: "Section body text." },
            { type: "ul", items: ["Bullet one", "Bullet two", "Bullet three"] },
            { type: "ol", items: ["Step one", "Step two"] },
            { type: "callout", text: "A highlighted tip or warning box." },
            { type: "code", text: "Formula = value × factor" },
        ],
    },
*/
