// CalcStructCost.com — Manual Override eligibility registry
// Only calculators where the compute() function uses HIDDEN auto-rates
// (driven by select inputs like quality/houseType/structureType) should
// show the Manual Override panel. Pure formula calcs (user enters all values
// directly) do NOT need it.

// These IDs drive auto-rate lookups the user cannot directly edit:
const ESTIMATION_CALC_IDS = new Set([
    // Construction — quality/type multipliers drive hidden rates
    "construction-cost",       // materialPct/laborPct/overheadPct presets
    "renovation-cost",         // scope + quality grade → auto rate
    "cost-per-sqft",           // quality + region → auto rate
    "material-cost",           // type selector → auto rate
    "labor-cost",              // trade type → auto rate
    "house-budget-planner",    // phased % presets → total
    "construction-loan",       // loan type → interest rate assumptions
    "contractor-profit",       // trade + region → markup %

    // Engineering — single select drives entire cost lookup table
    "building-cost",           // Quick Build Cost — quality + use → rate/m²

    // Solar — system type + panel type → hidden $/W rates
    "solar-cost",
    "solar-roi",
    "energy-savings",
    "net-metering",

    // Roofing — material type → hidden rate/m²
    "roof-cost",
    "roofing-material",

    // Finance — rate assumptions, registration %
    "property-tax-estimator",
    "stamp-duty",
    "registration-cost",

    // Material — finish type → hidden cost/m²
    "stone-cladding",
    "paint-cost",
    "false-ceiling",

    // Plumbing — pipe grade + material → hidden rate
    "plumbing-cost",
]);

/**
 * Returns true if this calculator genuinely uses auto-generated assumptions
 * that the user cannot directly override via the standard inputs.
 */
export const isManualOverrideEligible = (calc) => {
    if (!calc) return false;
    return ESTIMATION_CALC_IDS.has(calc.id);
};
