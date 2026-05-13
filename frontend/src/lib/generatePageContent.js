// CalcStructCost.com — Dynamic Tool Page Content Generator
// Produces professional About / How to Use / Why Use / Instructions / Manual Override
// content for every calculator page from the existing data model.
// NO changes to calc data files required.

// ─── Category display names ──────────────────────────────────────────────────
const CAT_LABELS = {
    construction: "Construction",
    "concrete-cement": "Concrete & Cement",
    "brick-block-work": "Brick & Blockwork",
    material: "Material & Finishing",
    roofing: "Roofing",
    structural: "Structural & Steel",
    electrical: "Electrical",
    plumbing: "Plumbing",
    engineering: "Engineering",
    civil: "Civil Engineering",
    "solar-energy": "Solar Energy",
    "doors-windows": "Doors & Windows",
    "water-drainage": "Water & Drainage",
    "finance-legal": "Finance & Legal",
    measurement: "Measurement & Conversion",
};

// ─── Who-should-use mapping ───────────────────────────────────────────────────
const WHO_SHOULD_USE = {
    construction: ["Civil engineers", "Site contractors", "Quantity surveyors", "Building estimators", "Home builders", "Project managers"],
    "concrete-cement": ["Structural engineers", "Concrete contractors", "Site supervisors", "DIY home builders", "Ready-mix suppliers"],
    "brick-block-work": ["Masonry contractors", "Structural designers", "Site engineers", "Quantity surveyors"],
    material: ["Interior designers", "Flooring contractors", "Paint contractors", "Material suppliers", "Home owners"],
    roofing: ["Roofing contractors", "Structural engineers", "Quantity surveyors", "Home owners"],
    structural: ["Structural engineers", "Steel fabricators", "Site engineers", "Steel suppliers"],
    electrical: ["Electrical engineers", "Licensed electricians", "Energy auditors", "Facilities managers"],
    plumbing: ["Plumbing engineers", "Plumbers", "MEP designers", "Facilities managers"],
    engineering: ["Civil engineers", "Geotechnical engineers", "Design engineers", "Students"],
    civil: ["Civil engineers", "Infrastructure planners", "Highway engineers", "Survey teams"],
    "solar-energy": ["Solar installers", "Energy consultants", "Home owners", "Real estate developers"],
    "doors-windows": ["Interior designers", "Carpenters", "Facade engineers", "Building contractors"],
    "water-drainage": ["Civil engineers", "Plumbing designers", "Environmental engineers", "Municipal teams"],
    "finance-legal": ["Home buyers", "Property investors", "Financial advisors", "Real estate professionals"],
    measurement: ["Engineers", "Surveyors", "Students", "Construction professionals", "International teams"],
};

// ─── Practical use-cases by category ─────────────────────────────────────────
const USE_CASES = {
    construction: [
        "Estimating material quantities for residential or commercial projects",
        "Preparing tender documents and bill of quantities (BOQ)",
        "Double-checking contractor quotations",
        "Pre-construction budgeting and feasibility studies",
    ],
    "concrete-cement": [
        "Calculating concrete volumes for slabs, columns, beams and footings",
        "Determining cement, sand and aggregate proportions for nominal mixes",
        "Ordering ready-mix concrete accurately to reduce wastage",
        "Site-mixed concrete batching for small to medium projects",
    ],
    "brick-block-work": [
        "Estimating brick quantities and mortar volumes for walls",
        "Comparing brick vs. block construction costs",
        "Planning masonry schedules for large construction projects",
    ],
    material: [
        "Planning flooring, paint and finishing material orders",
        "Reducing material wastage with accurate quantity estimates",
        "Preparing purchase orders for procurement teams",
    ],
    roofing: [
        "Calculating roof area, pitch and material requirements",
        "Estimating roofing material quantities for tenders",
        "Comparing different roofing systems on cost-per-m² basis",
    ],
    structural: [
        "Computing steel weight and rebar quantities for structural drawings",
        "Verifying steel quantities against bar bending schedules",
        "Material cost estimation for structural steel fabrication",
    ],
    electrical: [
        "Sizing electrical wiring for residential or commercial installations",
        "Calculating electricity consumption and utility billing",
        "Energy auditing and cost reduction planning",
    ],
    plumbing: [
        "Sizing water supply pipes and drainage systems",
        "Calculating pipe pressure losses and pump requirements",
        "Estimating plumbing material quantities for projects",
    ],
    engineering: [
        "Structural load analysis and design checks",
        "Foundation bearing capacity calculations",
        "Pre-design engineering feasibility studies",
    ],
    civil: [
        "Earthwork volume calculations for road and site works",
        "Culvert and drainage design",
        "Highway gradient and sight distance verification",
    ],
    "solar-energy": [
        "Sizing solar panel arrays for residential or commercial use",
        "Estimating energy generation and grid export potential",
        "Calculating solar ROI and payback periods",
    ],
    "doors-windows": [
        "Computing frame material quantities for doors and windows",
        "Estimating glazing areas and curtain material",
        "Tendering facade and joinery works",
    ],
    "water-drainage": [
        "Designing rainwater harvesting systems",
        "Sizing drainage networks and retention tanks",
        "Calculating daily water demand for buildings",
    ],
    "finance-legal": [
        "Calculating home loan EMI and total interest payable",
        "Estimating stamp duty and registration costs before property purchase",
        "Preparing construction loan schedules and cash flow projections",
    ],
    measurement: [
        "Converting measurements between metric and imperial systems",
        "Verifying unit consistency in engineering drawings",
        "Supporting international project documentation",
    ],
};

// ─── Benefits by category ─────────────────────────────────────────────────────
const BENEFITS = {
    construction: ["Prevents costly material shortages on site", "Reduces over-ordering and material waste", "Speeds up BOQ preparation significantly"],
    "concrete-cement": ["Ensures correct mix proportions for structural integrity", "Optimises cement orders to reduce cost", "Prevents under-pouring or over-ordering ready-mix"],
    "brick-block-work": ["Accurate brick count eliminates project delays", "Reduces mortar waste", "Speeds up masonry planning and procurement"],
    material: ["Precise quantities eliminate guesswork in purchasing", "Reduces on-site waste by up to 15%", "Professional reports for client approval"],
    roofing: ["Accurate area calculations prevent material shortages", "Reduces re-ordering delays", "Supports competitive tender preparation"],
    structural: ["Ensures structural safety through accurate steel quantities", "Reduces steel wastage and cut-off", "Accelerates BBS preparation"],
    electrical: ["Prevents wiring failures from undersized conductors", "Optimises energy usage and reduces utility bills", "Supports load scheduling for panels and switchboards"],
    plumbing: ["Correctly sized pipes ensure adequate flow and pressure", "Prevents pipe corrosion from velocity issues", "Reduces rework from incorrect pipe sizing"],
    engineering: ["Provides quick structural checks before detailed design", "Reduces design iteration time", "Supports preliminary client presentations"],
    civil: ["Speeds up earthwork and BOQ calculations", "Reduces survey effort through accurate pre-design estimates", "Supports infrastructure project feasibility"],
    "solar-energy": ["Maximises ROI through accurate system sizing", "Prevents under-sizing that limits energy generation", "Enables informed comparison of system options"],
    "doors-windows": ["Accurate material quantities for competitive pricing", "Prevents measurement errors in joinery fabrication", "Speeds up facade design documentation"],
    "water-drainage": ["Ensures adequate water supply for occupants", "Prevents drainage undersizing and flooding risk", "Supports sustainable water management planning"],
    "finance-legal": ["Prevents financial surprises before property purchase", "Enables accurate loan comparison across lenders", "Supports cash flow planning for construction projects"],
    measurement: ["Eliminates manual conversion errors", "Speeds up documentation for international projects", "Ensures unit consistency across multi-discipline teams"],
};

// ─── Main generator function ──────────────────────────────────────────────────

/**
 * Generates structured page content for a calculator from its data model.
 * Returns an object with: about, howToUse, whyUse, instructions, manualOverride
 */
export const generatePageContent = (calc, cat) => {
    const catKey = calc?.category || "";
    const catLabel = cat?.name || CAT_LABELS[catKey] || "Engineering";
    const title = calc?.title || "Calculator";
    const desc = calc?.longDescription || calc?.description || "";
    const inputs = calc?.inputs || [];
    const hasMoneyInputs = inputs.some((i) => ["cost", "rate", "price", "tariff"].some((k) => i.name.toLowerCase().includes(k)));

    // ── About ────────────────────────────────────────────────────────────────
    const about = {
        intro: `The ${title} is a free, browser-based tool designed for ${catLabel.toLowerCase()} professionals. ${desc}`,
        useCases: USE_CASES[catKey] || [
            "Professional project estimation",
            "Academic and educational calculations",
            "Client presentation and reporting",
        ],
        whoShouldUse: WHO_SHOULD_USE[catKey] || ["Engineers", "Contractors", "Quantity surveyors", "Students"],
    };

    // ── How to Use ────────────────────────────────────────────────────────────
    const howToUse = [
        ...(inputs.length > 0
            ? inputs.slice(0, 5).map((inp, i) => ({
                  step: i + 1,
                  title: `Enter ${inp.label}`,
                  detail: inp.help
                      ? inp.help
                      : inp.type === "select"
                      ? `Choose the appropriate ${inp.label.toLowerCase()} from the dropdown options provided.`
                      : `Enter your ${inp.label.toLowerCase()}${inp.unit ? ` in ${inp.unit}` : ""}. ${inp.min !== undefined ? `Minimum value: ${inp.min}.` : ""}`.trim(),
              }))
            : [{ step: 1, title: "Enter your values", detail: "Fill in all required input fields with your project-specific data." }]),
        {
            step: inputs.length + 1,
            title: "Review the results",
            detail: "The calculator updates results instantly as you type. Check the primary result and detailed breakdown below the inputs.",
        },
        {
            step: inputs.length + 2,
            title: "Export or share",
            detail: "Use the Copy, .txt, .csv, or .pdf buttons to save and share your results. The Live Link button copies a pre-filled URL for collaboration.",
        },
    ];

    // ── Why Use ───────────────────────────────────────────────────────────────
    const whyUse = {
        headline: `Why engineers and contractors use this tool`,
        points: [
            ...(BENEFITS[catKey] || [
                "Saves hours of manual calculation time",
                "Reduces errors from manual computation",
                "Produces professional, shareable reports",
            ]),
            "Works in 20 languages with instant language switching",
            `Supports ${Object.keys({ INR: 1, USD: 1, EUR: 1, GBP: 1, AED: 1 }).join(", ")} and 15+ currencies with live exchange rates`,
            "No account or software installation required — runs entirely in your browser",
        ],
    };

    // ── Instructions / Best Practices ─────────────────────────────────────────
    const instructions = [
        {
            title: "Use accurate input values",
            body: "For best results, use actual measured or surveyed dimensions rather than estimates. Even a 5% error in inputs can lead to significant material quantity discrepancies.",
        },
        {
            title: "Apply appropriate wastage",
            body: "Always add a wastage factor (typically 5–15% depending on material and site conditions). The Manual Override panel lets you specify a custom wastage percentage.",
        },
        {
            title: "Verify local rates",
            body: `The tool uses indicative default rates. For accurate cost estimates, enter your actual local ${hasMoneyInputs ? "prices and labour rates" : "material rates"} using the Manual Override section.`,
        },
        {
            title: "Units must be consistent",
            body: "Ensure all measurements are in the same unit system. Use the Metric / Imperial / Mixed presets at the top of the calculator to convert all inputs simultaneously.",
        },
        {
            title: "Results are indicative",
            body: "This calculator provides engineering estimates based on standard formulas. For structural or safety-critical work, always verify results with a licensed professional engineer.",
        },
    ];

    // ── Manual Override Section ───────────────────────────────────────────────
    const manualOverride = {
        about: `The Manual Override section allows you to replace the ${title}'s default assumptions — such as material rates, labour costs, wastage percentages, and local pricing — with your own real-world values. This is essential when working on projects where standard defaults do not reflect local market conditions.`,
        whenToUse: [
            "Your local material prices differ significantly from national averages",
            "You are working in a different region with different construction norms",
            "You want to model best-case, worst-case, or budget scenarios",
            "Your project has non-standard specifications or custom mix ratios",
        ],
        howToUse: [
            'Click the "Manual Override Mode" toggle below the calculator inputs.',
            "Enter your own values for material rates, labour costs, wastage, and overhead percentages.",
            "Results update instantly — compare against the default outputs to validate your numbers.",
            'Click "Reset overrides" to return to the standard default assumptions.',
        ],
        benefits: [
            "Gives you full control over every cost and quantity assumption",
            "Enables region-specific and project-specific accuracy",
            "Supports scenario modelling (conservative, realistic, optimistic)",
            "Makes the calculator suitable for any country or local market",
        ],
    };

    return { about, howToUse, whyUse, instructions, manualOverride };
};

export default generatePageContent;
