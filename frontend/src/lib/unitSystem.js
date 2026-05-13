// CalcStructCost.com — Global Unit Conversion System (v2)
// All conversions go through a SI base unit per dimension.
// safe(x) guards NaN/Infinity. Every unit is immutable and tested.

const safe = (x) => (Number.isFinite(x) ? x : 0);

// ─── Conversion tables ────────────────────────────────────────────────────────
// Format: { label, toBase(x), fromBase(x) }
// "base" is the canonical SI unit for that dimension.

export const UNIT_DEFS = {
    // LENGTH — base: metre
    length: {
        m:    { label: "m",    toBase: (x) => safe(x),                 fromBase: (x) => safe(x)                },
        cm:   { label: "cm",   toBase: (x) => safe(x) / 100,           fromBase: (x) => safe(x) * 100          },
        mm:   { label: "mm",   toBase: (x) => safe(x) / 1000,          fromBase: (x) => safe(x) * 1000         },
        km:   { label: "km",   toBase: (x) => safe(x) * 1000,          fromBase: (x) => safe(x) / 1000         },
        in:   { label: "in",   toBase: (x) => safe(x) * 0.0254,        fromBase: (x) => safe(x) / 0.0254       },
        ft:   { label: "ft",   toBase: (x) => safe(x) * 0.3048,        fromBase: (x) => safe(x) / 0.3048       },
        yd:   { label: "yd",   toBase: (x) => safe(x) * 0.9144,        fromBase: (x) => safe(x) / 0.9144       },
        mi:   { label: "mile", toBase: (x) => safe(x) * 1609.344,      fromBase: (x) => safe(x) / 1609.344     },
    },

    // AREA — base: m²
    area: {
        "m²":      { label: "m²",      toBase: (x) => safe(x),             fromBase: (x) => safe(x)            },
        "cm²":     { label: "cm²",     toBase: (x) => safe(x) * 1e-4,      fromBase: (x) => safe(x) * 1e4      },
        "mm²":     { label: "mm²",     toBase: (x) => safe(x) * 1e-6,      fromBase: (x) => safe(x) * 1e6      },
        "ft²":     { label: "sq ft",   toBase: (x) => safe(x) * 0.092903,  fromBase: (x) => safe(x) / 0.092903 },
        sqft:      { label: "sq ft",   toBase: (x) => safe(x) * 0.092903,  fromBase: (x) => safe(x) / 0.092903 },
        "yd²":     { label: "sq yd",   toBase: (x) => safe(x) * 0.836127,  fromBase: (x) => safe(x) / 0.836127 },
        "in²":     { label: "sq in",   toBase: (x) => safe(x) * 6.4516e-4, fromBase: (x) => safe(x) / 6.4516e-4},
        acre:      { label: "acre",    toBase: (x) => safe(x) * 4046.856,  fromBase: (x) => safe(x) / 4046.856 },
        hectare:   { label: "ha",      toBase: (x) => safe(x) * 10000,     fromBase: (x) => safe(x) / 10000    },
    },

    // VOLUME — base: m³
    volume: {
        "m³":  { label: "m³",      toBase: (x) => safe(x),                  fromBase: (x) => safe(x)                  },
        L:     { label: "L",       toBase: (x) => safe(x) / 1000,           fromBase: (x) => safe(x) * 1000           },
        mL:    { label: "mL",      toBase: (x) => safe(x) / 1e6,            fromBase: (x) => safe(x) * 1e6            },
        "ft³": { label: "ft³",     toBase: (x) => safe(x) * 0.0283168,      fromBase: (x) => safe(x) / 0.0283168      },
        "yd³": { label: "yd³",     toBase: (x) => safe(x) * 0.764555,       fromBase: (x) => safe(x) / 0.764555       },
        "in³": { label: "in³",     toBase: (x) => safe(x) * 1.6387e-5,      fromBase: (x) => safe(x) / 1.6387e-5      },
        "gal": { label: "gal (US)",toBase: (x) => safe(x) * 0.00378541,     fromBase: (x) => safe(x) / 0.00378541     },
        "galUK":{ label: "gal (UK)",toBase:(x) => safe(x) * 0.00454609,     fromBase: (x) => safe(x) / 0.00454609     },
    },

    // WEIGHT / MASS — base: kg
    weight: {
        kg:  { label: "kg",   toBase: (x) => safe(x),             fromBase: (x) => safe(x)             },
        g:   { label: "g",    toBase: (x) => safe(x) / 1000,      fromBase: (x) => safe(x) * 1000      },
        mg:  { label: "mg",   toBase: (x) => safe(x) / 1e6,       fromBase: (x) => safe(x) * 1e6       },
        t:   { label: "t (metric)", toBase: (x) => safe(x) * 1000, fromBase: (x) => safe(x) / 1000     },
        lb:  { label: "lb",   toBase: (x) => safe(x) * 0.453592,  fromBase: (x) => safe(x) / 0.453592  },
        oz:  { label: "oz",   toBase: (x) => safe(x) * 0.0283495, fromBase: (x) => safe(x) / 0.0283495 },
        ton: { label: "ton (US)", toBase: (x) => safe(x) * 907.185, fromBase: (x) => safe(x) / 907.185 },
        "tonUK": { label: "ton (UK)", toBase: (x) => safe(x) * 1016.047, fromBase: (x) => safe(x) / 1016.047 },
    },

    // PRESSURE — base: Pa
    pressure: {
        Pa:  { label: "Pa",   toBase: (x) => safe(x),                 fromBase: (x) => safe(x)                 },
        kPa: { label: "kPa",  toBase: (x) => safe(x) * 1000,          fromBase: (x) => safe(x) / 1000          },
        MPa: { label: "MPa",  toBase: (x) => safe(x) * 1e6,           fromBase: (x) => safe(x) / 1e6           },
        GPa: { label: "GPa",  toBase: (x) => safe(x) * 1e9,           fromBase: (x) => safe(x) / 1e9           },
        bar: { label: "bar",  toBase: (x) => safe(x) * 100000,        fromBase: (x) => safe(x) / 100000        },
        psi: { label: "psi",  toBase: (x) => safe(x) * 6894.757,      fromBase: (x) => safe(x) / 6894.757      },
        atm: { label: "atm",  toBase: (x) => safe(x) * 101325,        fromBase: (x) => safe(x) / 101325        },
    },

    // POWER — base: W
    power: {
        W:   { label: "W",     toBase: (x) => safe(x),           fromBase: (x) => safe(x)           },
        kW:  { label: "kW",    toBase: (x) => safe(x) * 1000,    fromBase: (x) => safe(x) / 1000    },
        MW:  { label: "MW",    toBase: (x) => safe(x) * 1e6,     fromBase: (x) => safe(x) / 1e6     },
        GW:  { label: "GW",    toBase: (x) => safe(x) * 1e9,     fromBase: (x) => safe(x) / 1e9     },
        HP:  { label: "HP",    toBase: (x) => safe(x) * 745.7,   fromBase: (x) => safe(x) / 745.7   },
        "BTU/h": { label: "BTU/h", toBase: (x) => safe(x) * 0.29307, fromBase: (x) => safe(x) / 0.29307 },
    },

    // FLOW RATE — base: m³/s
    flow: {
        "m³/s": { label: "m³/s",   toBase: (x) => safe(x),               fromBase: (x) => safe(x)               },
        "m³/h": { label: "m³/h",   toBase: (x) => safe(x) / 3600,        fromBase: (x) => safe(x) * 3600        },
        "L/s":  { label: "L/s",    toBase: (x) => safe(x) / 1000,        fromBase: (x) => safe(x) * 1000        },
        "L/min":{ label: "L/min",  toBase: (x) => safe(x) / 60000,       fromBase: (x) => safe(x) * 60000       },
        LPM:    { label: "LPM",    toBase: (x) => safe(x) / 60000,       fromBase: (x) => safe(x) * 60000       },
        GPM:    { label: "GPM (US)",toBase: (x) => safe(x) * 6.30902e-5, fromBase: (x) => safe(x) / 6.30902e-5  },
        "GPM_UK":{ label: "GPM (UK)",toBase: (x) => safe(x) * 7.57682e-5, fromBase: (x) => safe(x) / 7.57682e-5 },
    },

    // TEMPERATURE — base: °C (special: not ratio-convertible, needs offset)
    temperature: {
        C: { label: "°C", toBase: (x) => safe(x),              fromBase: (x) => safe(x)              },
        F: { label: "°F", toBase: (x) => (safe(x) - 32) * 5/9, fromBase: (x) => safe(x) * 9/5 + 32  },
        K: { label: "K",  toBase: (x) => safe(x) - 273.15,     fromBase: (x) => safe(x) + 273.15     },
    },

    // ENERGY — base: kWh
    energy: {
        kWh: { label: "kWh", toBase: (x) => safe(x),           fromBase: (x) => safe(x)           },
        Wh:  { label: "Wh",  toBase: (x) => safe(x) / 1000,    fromBase: (x) => safe(x) * 1000    },
        MWh: { label: "MWh", toBase: (x) => safe(x) * 1000,    fromBase: (x) => safe(x) / 1000    },
        GWh: { label: "GWh", toBase: (x) => safe(x) * 1e6,     fromBase: (x) => safe(x) / 1e6     },
        MJ:  { label: "MJ",  toBase: (x) => safe(x) / 3.6,     fromBase: (x) => safe(x) * 3.6     },
        GJ:  { label: "GJ",  toBase: (x) => safe(x) / 0.0036,  fromBase: (x) => safe(x) * 0.0036  },
        BTU: { label: "BTU", toBase: (x) => safe(x) / 3412.142,fromBase: (x) => safe(x) * 3412.142},
    },

    // DENSITY — base: kg/m³
    density: {
        "kg/m³": { label: "kg/m³", toBase: (x) => safe(x),            fromBase: (x) => safe(x)            },
        "g/cm³": { label: "g/cm³", toBase: (x) => safe(x) * 1000,     fromBase: (x) => safe(x) / 1000     },
        "lb/ft³":{ label: "lb/ft³",toBase: (x) => safe(x) * 16.0185,  fromBase: (x) => safe(x) / 16.0185  },
        "t/m³":  { label: "t/m³",  toBase: (x) => safe(x) * 1000,     fromBase: (x) => safe(x) / 1000     },
        "lb/in³":{ label: "lb/in³",toBase: (x) => safe(x) * 27679.9,  fromBase: (x) => safe(x) / 27679.9  },
    },

    // SPEED — base: m/s
    speed: {
        "m/s":  { label: "m/s",  toBase: (x) => safe(x),              fromBase: (x) => safe(x)              },
        "km/h": { label: "km/h", toBase: (x) => safe(x) / 3.6,        fromBase: (x) => safe(x) * 3.6        },
        mph:    { label: "mph",  toBase: (x) => safe(x) * 0.44704,    fromBase: (x) => safe(x) / 0.44704    },
        knot:   { label: "knot", toBase: (x) => safe(x) * 0.514444,   fromBase: (x) => safe(x) / 0.514444   },
        "ft/s": { label: "ft/s", toBase: (x) => safe(x) * 0.3048,     fromBase: (x) => safe(x) / 0.3048     },
    },

    // ANGLE — base: degrees
    angle: {
        deg:  { label: "°",   toBase: (x) => safe(x),                   fromBase: (x) => safe(x)                    },
        rad:  { label: "rad", toBase: (x) => safe(x) * (180 / Math.PI), fromBase: (x) => safe(x) * (Math.PI / 180)  },
        grad: { label: "grad",toBase: (x) => safe(x) * 0.9,             fromBase: (x) => safe(x) / 0.9              },
    },
};

// ─── Core conversion function ─────────────────────────────────────────────────
export const convertUnit = (value, fromUnit, toUnit, dimension) => {
    if (!dimension || fromUnit === toUnit) return value;
    const dim = UNIT_DEFS[dimension];
    if (!dim) return value;
    const from = dim[fromUnit];
    const to   = dim[toUnit];
    if (!from || !to) return value;
    const base = from.toBase(safe(value));
    return to.fromBase(base);
};

// ─── Dimension auto-detection from a unit string ──────────────────────────────
const UNIT_TO_DIM = {
    // length
    m: "length", cm: "length", mm: "length", km: "length",
    ft: "length", in: "length", yd: "length", mi: "length",
    // area
    "m²": "area", "cm²": "area", "mm²": "area", "ft²": "area",
    sqft: "area", "yd²": "area", "in²": "area", acre: "area", hectare: "area",
    // volume
    "m³": "volume", L: "volume", mL: "volume", "ft³": "volume",
    "yd³": "volume", "in³": "volume", gal: "volume", galUK: "volume",
    // weight
    kg: "weight", g: "weight", mg: "weight", t: "weight",
    lb: "weight", oz: "weight", ton: "weight", tonUK: "weight",
    // pressure
    Pa: "pressure", kPa: "pressure", MPa: "pressure", GPa: "pressure",
    bar: "pressure", psi: "pressure", atm: "pressure",
    // power
    W: "power", kW: "power", MW: "power", GW: "power", HP: "power",
    // flow
    "m³/s": "flow", "m³/h": "flow", "L/s": "flow", "L/min": "flow",
    LPM: "flow", GPM: "flow",
    // temperature
    C: "temperature", F: "temperature", K: "temperature",
    "°C": "temperature", "°F": "temperature",
    // energy
    kWh: "energy", Wh: "energy", MWh: "energy", GWh: "energy",
    MJ: "energy", GJ: "energy", BTU: "energy",
    // density
    "kg/m³": "density", "g/cm³": "density", "lb/ft³": "density",
    "t/m³": "density", "lb/in³": "density",
    // speed
    "m/s": "speed", "km/h": "speed", mph: "speed", knot: "speed", "ft/s": "speed",
    // angle
    deg: "angle", rad: "angle", grad: "angle",
};

export const getDimension = (unit) => {
    if (!unit) return null;
    const clean = unit.trim().replace(/\s+/g, "");
    return UNIT_TO_DIM[clean] ?? null;
};

// ─── Unit options for <select> dropdowns ─────────────────────────────────────
export const getUnitOptions = (dimension) => {
    const dim = UNIT_DEFS[dimension];
    if (!dim) return [];
    return Object.entries(dim).map(([key, def]) => ({ value: key, label: def.label }));
};

// ─── Unit Presets (for the global unit system switcher) ───────────────────────
export const UNIT_PRESETS = {
    metric: {
        label: "Metric (SI)",
        units: {
            length: "m", area: "m²", volume: "m³", weight: "kg",
            pressure: "kPa", power: "kW", flow: "L/s",
            temperature: "C", energy: "kWh", density: "kg/m³", speed: "m/s",
        },
    },
    imperial: {
        label: "Imperial",
        units: {
            length: "ft", area: "ft²", volume: "ft³", weight: "lb",
            pressure: "psi", power: "HP", flow: "GPM",
            temperature: "F", energy: "BTU", density: "lb/ft³", speed: "mph",
        },
    },
    mixed: {
        label: "Mixed",
        units: {
            length: "m", area: "ft²", volume: "m³", weight: "kg",
            pressure: "bar", power: "kW", flow: "LPM",
            temperature: "C", energy: "kWh", density: "kg/m³", speed: "km/h",
        },
    },
};

// ─── Manual override groups ───────────────────────────────────────────────────
// Category-specific rate inputs injected when Manual Override Mode is on.
export const MANUAL_OVERRIDE_GROUPS = {
    "construction-cost": {
        label: "Construction Cost Overrides",
        fields: [
            { name: "_manualRate",     label: "Custom Rate per sq ft", type: "number", unit: "/sq ft", default: 150, min: 0, step: 1, help: "Override default construction rate" },
            { name: "_manualLabor",    label: "Labor Rate %",          type: "number", unit: "%",      default: 25,  min: 0, max: 100, step: 1 },
            { name: "_manualMaterial", label: "Material Rate %",       type: "number", unit: "%",      default: 60,  min: 0, max: 100, step: 1 },
            { name: "_manualOverhead", label: "Overhead / Contingency",type: "number", unit: "%",      default: 10,  min: 0, max: 50,  step: 1 },
        ],
    },
    "concrete": {
        label: "Concrete Rate Overrides",
        fields: [
            { name: "_manualConcCost",   label: "Ready-mix Rate",       type: "number", unit: "/m³",       default: 5500, min: 0, step: 100, help: "Your local ready-mix concrete rate per m³" },
            { name: "_manualCementCost", label: "Cement Bag Price",     type: "number", unit: "/bag (50kg)",default: 420,  min: 0, step: 10  },
            { name: "_manualWastage",    label: "Wastage %",            type: "number", unit: "%",          default: 5,    min: 0, max: 25, step: 0.5 },
        ],
    },
    "steel": {
        label: "Steel Price Overrides",
        fields: [
            { name: "_manualSteelPrice", label: "TMT Bar Rate",        type: "number", unit: "/kg",     default: 65,   min: 0, step: 1,   help: "Your local TMT/rebar rate per kg" },
            { name: "_manualFabCost",    label: "Fabrication Cost",    type: "number", unit: "/tonne",  default: 8000, min: 0, step: 100  },
            { name: "_manualWastage",    label: "Wastage %",           type: "number", unit: "%",       default: 3,    min: 0, max: 15, step: 0.5 },
        ],
    },
    "electrical": {
        label: "Electrical Rate Overrides",
        fields: [
            { name: "_manualTariff",      label: "Electricity Tariff",   type: "number", unit: "/kWh",    default: 8,  min: 0, step: 0.5, help: "Your utility rate per kWh" },
            { name: "_manualDemandCharge",label: "Fixed Demand Charge",  type: "number", unit: "/month",  default: 0,  min: 0, step: 50  },
            { name: "_manualPF",          label: "Power Factor",         type: "number", unit: "",        default: 0.9,min: 0.1, max: 1, step: 0.01 },
        ],
    },
    "solar": {
        label: "Solar Rate Overrides",
        fields: [
            { name: "_manualSolarTariff", label: "Electricity Tariff",  type: "number", unit: "/kWh",  default: 8,     min: 0, step: 0.5  },
            { name: "_manualPanelCost",   label: "Panel Cost",          type: "number", unit: "/Wp",   default: 30,    min: 0, step: 1    },
            { name: "_manualInstallCost", label: "Installation Cost",   type: "number", unit: "/kWp",  default: 25000, min: 0, step: 500  },
            { name: "_manualBatteryCost", label: "Battery Cost",        type: "number", unit: "/kWh",  default: 15000, min: 0, step: 500  },
        ],
    },
    "plumbing": {
        label: "Plumbing Rate Overrides",
        fields: [
            { name: "_manualPipeCost",    label: "Pipe Cost",           type: "number", unit: "/m",    default: 280, min: 0, step: 10   },
            { name: "_manualFittingCost", label: "Fitting Cost",        type: "number", unit: "/unit", default: 150, min: 0, step: 10   },
            { name: "_manualPlumberRate", label: "Plumber Labor Rate",  type: "number", unit: "/hr",   default: 600, min: 0, step: 50   },
        ],
    },
    "roofing": {
        label: "Roofing Rate Overrides",
        fields: [
            { name: "_manualRoofRate",  label: "Roofing Material Rate", type: "number", unit: "/m²", default: 650, min: 0, step: 50  },
            { name: "_manualRoofLabor", label: "Labor Rate",            type: "number", unit: "/m²", default: 200, min: 0, step: 25  },
            { name: "_manualWastage",   label: "Wastage %",             type: "number", unit: "%",   default: 10,  min: 0, max: 30, step: 1 },
        ],
    },
    "material": {
        label: "Material Rate Overrides",
        fields: [
            { name: "_manualMatRate",   label: "Material Rate",   type: "number", unit: "/m²",    default: 550, min: 0, step: 25, help: "Your local rate for this material per m²" },
            { name: "_manualLaborRate", label: "Labor Rate",      type: "number", unit: "/m²",    default: 80,  min: 0, step: 10  },
            { name: "_manualWastage",   label: "Wastage %",       type: "number", unit: "%",      default: 10,  min: 0, max: 30, step: 1 },
        ],
    },
    "finance": {
        label: "Finance Rate Overrides",
        fields: [
            { name: "_manualInterest",    label: "Interest Rate",      type: "number", unit: "% p.a.", default: 8.5, min: 0, step: 0.05, help: "Your actual bank/lender rate" },
            { name: "_manualTenure",      label: "Loan Tenure",        type: "number", unit: "years",  default: 20,  min: 1, max: 30, step: 1 },
            { name: "_manualProcessingFee",label: "Processing Fee %",  type: "number", unit: "%",      default: 0.5, min: 0, max: 5,  step: 0.1 },
        ],
    },
};

// ─── Category → override group mapping ───────────────────────────────────────
export const CATEGORY_TO_OVERRIDE_GROUP = {
    construction:       "construction-cost",
    "concrete-cement":  "concrete",
    structural:         "steel",
    electrical:         "electrical",
    "solar-energy":     "solar",
    plumbing:           "plumbing",
    roofing:            "roofing",
    material:           "material",
    "finance-legal":    "finance",
};

export default {
    UNIT_DEFS, convertUnit, getDimension, getUnitOptions,
    UNIT_PRESETS, MANUAL_OVERRIDE_GROUPS, CATEGORY_TO_OVERRIDE_GROUP,
};
