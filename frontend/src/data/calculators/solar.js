/* eslint-disable no-unused-vars */
import { round, num } from "./_helpers";

// CalcStructCost.com — Solar & Energy NEW calculators (7)
// Note: 3 additional calcs (solar-panel, battery-backup, energy-cost) remain in
// electrical.js but their `category` field is "solar-energy" so they appear here.

export const solarCalculators = [
    {
        id: "solar-battery",
        slug: "solar-battery-calculator",
        title: "Solar Battery Bank Calculator",
        shortTitle: "Solar Battery",
        category: "solar-energy",
        icon: "BatteryHigh",
        iconColor: "text-emerald-600 dark:text-emerald-400",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Size a solar battery bank from daily Wh load + days of autonomy + DOD.",
        longDescription:
            "Plan a battery bank for an off-grid or hybrid solar system. Computes total Ah at the chosen system voltage, accounting for depth-of-discharge, temperature derating and inverter efficiency. Returns the number of standard batteries in series + parallel.",
        inputs: [
            { name: "dailyWh", label: "Daily Energy Use", type: "number", unit: "Wh", default: 5000, min: 100, step: 100 },
            { name: "days", label: "Days of Autonomy", type: "number", unit: "days", default: 1, min: 0.5, max: 5, step: 0.5 },
            { name: "voltage", label: "System Voltage", type: "select", default: "48", options: [
                { value: "12", label: "12 V" },
                { value: "24", label: "24 V" },
                { value: "48", label: "48 V" },
            ] },
            { name: "dod", label: "Depth of Discharge", type: "number", unit: "%", default: 50, min: 30, max: 90, step: 5, help: "Lead-acid 50 %, Li-ion 80–90 %" },
            { name: "temp", label: "Temp Derating", type: "number", unit: "%", default: 90, min: 50, max: 100, step: 5, help: "100 % at 25 °C, ~90 % at 10 °C, 80 % at 0 °C" },
            { name: "invEff", label: "Inverter Efficiency", type: "number", unit: "%", default: 90, min: 70, max: 99, step: 1 },
            { name: "batteryAh", label: "Battery Ah Rating", type: "number", unit: "Ah", default: 200, min: 25, step: 25, help: "Common: 100, 150, 200 Ah at 12 V" },
        ],
        compute: (v) => {
            const Wh = num(v.dailyWh);
            const days = num(v.days, 1);
            const V = num(v.voltage, 12);
            const dod = num(v.dod, 50) / 100;
            const tempK = num(v.temp, 100) / 100;
            const inv = num(v.invEff, 90) / 100;
            // Required Ah at system voltage
            const requiredAh = (Wh * days) / (V * dod * tempK * inv);
            const series = Math.round(V / 12);
            const parallel = Math.ceil(requiredAh / num(v.batteryAh, 200));
            const totalBatteries = series * parallel;
            const totalKWh = (totalBatteries * num(v.batteryAh) * 12 * dod * tempK) / 1000;
            return {
                primary: { label: "Battery Capacity Required", value: round(requiredAh, 0), unit: "Ah" },
                breakdown: [
                    { label: "System Voltage", value: V, unit: "V" },
                    { label: "Batteries in Series", value: series, unit: "pcs" },
                    { label: "Parallel Strings", value: parallel, unit: "strings" },
                    { label: "Total Batteries", value: totalBatteries, unit: "pcs" },
                    { label: "Usable Storage", value: round(totalKWh, 2), unit: "kWh" },
                    { label: "Total Wh Stored (nominal)", value: round(totalBatteries * num(v.batteryAh) * 12, 0), unit: "Wh" },
                ],
                notes: "Lead-acid: keep DOD ≤ 50 % for cycle life. Lithium LFP: 80-90 % DOD safe.",
            };
        },
        formula: {
            equation: "Ah_required = (daily_Wh × days) / (V × DOD × temp_factor × inverter_eff)",
            explanation:
                "Wh divided by system voltage gives Ah. Adjust for depth-of-discharge (only some of the rated capacity is usable), temperature derating, and inverter losses.",
            steps: [
                "Compute total Wh = daily Wh × days of autonomy.",
                "Divide by system voltage to get Ah.",
                "Divide by DOD (e.g. 0.5 lead-acid, 0.85 LFP).",
                "Apply temperature and inverter efficiency factors.",
                "Round up to next available battery configuration.",
            ],
        },
        examples: [
            { title: "5 kWh/day, 1 day, 48 V, 50 % DOD, 90 % temp, 90 % inv", inputs: {}, result: "≈ 257 Ah → 4 × 200 Ah @ 12 V" },
        ],
        faqs: [
            { q: "Lead-acid vs LFP?", a: "LFP costs 2× upfront but 4× cycle life and double usable capacity per Ah due to higher DOD — typically cheaper over 10 years." },
            { q: "Why temperature factor?", a: "Battery capacity drops 10-20 % below 10 °C and damaged above 35 °C. Place batteries in a temperature-controlled enclosure." },
        ],
        relatedIds: ["solar-panel", "battery-backup", "solar-load", "solar-cost"],
        tags: ["battery", "solar", "off-grid", "ah"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "solar-roi",
        slug: "solar-roi-calculator",
        title: "Solar ROI / Payback Calculator",
        shortTitle: "Solar ROI",
        category: "solar-energy",
        icon: "Trophy",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Payback period, lifetime savings and IRR for any rooftop solar PV investment.",
        longDescription:
            "Run a 25-year financial model on a solar installation. Inputs: system cost, expected annual generation, electricity tariff with annual escalation, panel degradation. Outputs: simple payback, lifetime savings, internal rate of return.",
        inputs: [
            { name: "cost", label: "System Cost (turnkey)", type: "number", unit: "", default: 250000, min: 0, step: 1000 },
            { name: "subsidy", label: "Government Subsidy", type: "number", unit: "", default: 30000, min: 0, step: 1000 },
            { name: "annualKWh", label: "Annual Generation", type: "number", unit: "kWh/yr", default: 5500, min: 0, step: 100 },
            { name: "tariff", label: "Electricity Tariff", type: "number", unit: "/kWh", default: 8, min: 0, step: 0.1 },
            { name: "escalation", label: "Tariff Escalation", type: "number", unit: "%/yr", default: 4, min: 0, max: 10, step: 0.5 },
            { name: "degradation", label: "Panel Degradation", type: "number", unit: "%/yr", default: 0.7, min: 0, max: 2, step: 0.1, help: "Tier-1 panels ~0.5-0.7 %/yr" },
            { name: "om", label: "O&M Cost", type: "number", unit: "%/yr", default: 1, min: 0, max: 5, step: 0.1 },
            { name: "lifetime", label: "Project Lifetime", type: "number", unit: "yrs", default: 25, min: 5, max: 30, step: 1 },
        ],
        compute: (v) => {
            const netCost = num(v.cost) - num(v.subsidy);
            const T = num(v.tariff);
            const eRate = num(v.escalation, 0) / 100;
            const dRate = num(v.degradation, 0) / 100;
            const om = num(v.om, 0) / 100;
            const annual0 = num(v.annualKWh);
            const N = num(v.lifetime, 25);
            // Compute year-by-year cumulative savings
            let cumulative = 0;
            let payback = 0;
            let firstYearSaving = 0;
            const cf = []; // cash flow per year (positive)
            for (let y = 1; y <= N; y++) {
                const gen = annual0 * Math.pow(1 - dRate, y - 1);
                const tar = T * Math.pow(1 + eRate, y - 1);
                const saving = gen * tar;
                const omCost = netCost * om;
                const net = saving - omCost;
                if (y === 1) firstYearSaving = net;
                cumulative += net;
                cf.push(net);
                if (payback === 0 && cumulative >= netCost) payback = y;
            }
            // Approximate IRR via Newton's method (simple)
            const irr = (() => {
                let r = 0.1;
                for (let i = 0; i < 50; i++) {
                    let f = -netCost;
                    let df = 0;
                    cf.forEach((c, k) => {
                        const t = k + 1;
                        f += c / Math.pow(1 + r, t);
                        df += -t * c / Math.pow(1 + r, t + 1);
                    });
                    if (Math.abs(f) < 1) break;
                    r = r - f / df;
                    if (r < -0.95) r = -0.95;
                }
                return r * 100;
            })();
            return {
                primary: { label: "Simple Payback", value: payback || ">N", unit: "yrs" },
                breakdown: [
                    { label: "Net Investment", value: round(netCost, 0), unit: "" , money: true },
                    { label: "Year-1 Net Savings", value: round(firstYearSaving, 0), unit: "" , money: true },
                    { label: N + "-Year Cumulative Savings", value: round(cumulative, 0), unit: "" },
                    { label: "Net Profit (savings − cost)", value: round(cumulative - netCost, 0), unit: "" },
                    { label: "Approximate IRR", value: round(irr, 1), unit: "%" },
                    { label: "Avg Annual Savings", value: round(cumulative / N, 0), unit: "/yr" },
                ],
                notes: "Returns are after a one-time subsidy. Actual generation varies by ±10 % year-to-year with weather.",
            };
        },
        formula: {
            equation: "Payback = year when Σ savings ≥ net cost;  saving_y = gen_0·(1−d)^(y−1) × tariff_0·(1+e)^(y−1) − OM",
            explanation:
                "Each year the panels degrade slightly and tariffs rise. Sum yearly savings until the running total exceeds the net investment — that's the payback year. IRR equates NPV to zero.",
        },
        examples: [
            { title: "2.5L cost, 30K subsidy, 5500 kWh, 8/u, 4% escal", inputs: {}, result: "Payback ≈ 5 yr, IRR ≈ 22 %" },
        ],
        faqs: [
            { q: "What's a good IRR?", a: "≥ 12 % is excellent. Indian rooftop solar typically delivers 15-25 % IRR thanks to fast electricity-tariff escalation." },
            { q: "Should I include loan interest?", a: "If financed, subtract loan interest from year-1 savings. Most home solar in India is paid in cash + subsidy." },
        ],
        relatedIds: ["solar-panel", "solar-cost", "energy-savings", "net-metering"],
        tags: ["roi", "payback", "irr", "solar"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "solar-load",
        slug: "solar-load-calculator",
        title: "Solar Load Calculator",
        shortTitle: "Solar Load",
        category: "solar-energy",
        icon: "FilmStrip",
        iconColor: "text-violet-700 dark:text-violet-300",
        iconBg: "bg-violet-100 dark:bg-violet-950/40",
        description: "Daily Wh + peak load from a list of appliances — instant solar system pre-sizing.",
        longDescription:
            "Add up to 6 appliance categories (lights, fans, fridge, AC, computer, washing). Get total daily Wh, peak instantaneous load, and the recommended PV system kWp + inverter rating.",
        inputs: [
            { name: "lightsW", label: "Lights — Power", type: "number", unit: "W", default: 60, min: 0, step: 5 },
            { name: "lightsH", label: "Lights — Hours/Day", type: "number", unit: "h", default: 6, min: 0, max: 24, step: 0.5 },
            { name: "fansW", label: "Fans — Power", type: "number", unit: "W", default: 200, min: 0, step: 5 },
            { name: "fansH", label: "Fans — Hours/Day", type: "number", unit: "h", default: 10, min: 0, max: 24, step: 0.5 },
            { name: "fridgeW", label: "Fridge — Power", type: "number", unit: "W", default: 150, min: 0, step: 10 },
            { name: "fridgeH", label: "Fridge — Hours/Day", type: "number", unit: "h", default: 8, min: 0, max: 24, step: 0.5, help: "Compressor on-time, not 24" },
            { name: "acW", label: "AC — Power", type: "number", unit: "W", default: 1500, min: 0, step: 50 },
            { name: "acH", label: "AC — Hours/Day", type: "number", unit: "h", default: 4, min: 0, max: 24, step: 0.5 },
            { name: "compW", label: "Computer / TV — Power", type: "number", unit: "W", default: 200, min: 0, step: 10 },
            { name: "compH", label: "Computer / TV — Hours/Day", type: "number", unit: "h", default: 5, min: 0, max: 24, step: 0.5 },
            { name: "miscWh", label: "Misc Daily Wh", type: "number", unit: "Wh", default: 500, min: 0, step: 50 },
            { name: "sunHours", label: "Peak Sun Hours", type: "number", unit: "h", default: 5, min: 1, max: 8, step: 0.1 },
            { name: "loss", label: "System Losses", type: "number", unit: "%", default: 25, min: 10, max: 50, step: 1 },
        ],
        compute: (v) => {
            const dailyWh =
                num(v.lightsW) * num(v.lightsH) +
                num(v.fansW) * num(v.fansH) +
                num(v.fridgeW) * num(v.fridgeH) +
                num(v.acW) * num(v.acH) +
                num(v.compW) * num(v.compH) +
                num(v.miscWh);
            const peakLoadW =
                num(v.lightsW) +
                num(v.fansW) +
                num(v.fridgeW) +
                num(v.acW) +
                num(v.compW);
            const sun = num(v.sunHours, 1);
            const eff = 1 - num(v.loss, 0) / 100;
            const kWp = (dailyWh / 1000) / (sun * eff);
            const inverterKW = (peakLoadW / 1000) * 1.25; // 25 % surge headroom
            return {
                primary: { label: "Daily Energy Demand", value: round(dailyWh / 1000, 2), unit: "kWh" },
                breakdown: [
                    { label: "Total Daily Wh", value: round(dailyWh, 0), unit: "Wh" },
                    { label: "Peak Instant Load", value: round(peakLoadW, 0), unit: "W" },
                    { label: "Recommended PV", value: round(kWp, 2), unit: "kWp" },
                    { label: "Recommended Inverter", value: round(inverterKW, 2), unit: "kW" },
                    { label: "Monthly Energy", value: round((dailyWh * 30) / 1000, 1), unit: "kWh" },
                    { label: "Annual Energy", value: round((dailyWh * 365) / 1000, 0), unit: "kWh" },
                ],
            };
        },
        formula: {
            equation: "Daily_Wh = Σ (Wᵢ × hᵢ);  PV_kWp = (Daily_Wh / 1000) / (sun_h × η)",
            explanation:
                "Total daily Wh = sum of (appliance power × hours/day). Divide by peak sun hours and system efficiency to get the PV array size in kWp.",
        },
        examples: [
            { title: "Default appliance list, 5 sun-h, 25 % loss", inputs: {}, result: "≈ 9.6 kWh/day, 2.55 kWp, 2.6 kW inverter" },
        ],
        faqs: [
            { q: "Should I use nameplate W or running W?", a: "Use the *average running* W. Refrigerators cycle (compressor on-time matters). ACs draw 80 % of nameplate steady-state." },
            { q: "Why peak load matters?", a: "It defines inverter and battery C-rate, not panel kWp. Even a small house can spike to 4-5 kW briefly." },
        ],
        relatedIds: ["solar-panel", "solar-battery", "solar-inverter", "energy-cost"],
        tags: ["solar", "load", "appliance", "wh"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "energy-savings",
        slug: "energy-savings-calculator",
        title: "Energy Savings Calculator",
        shortTitle: "Energy Savings",
        category: "solar-energy",
        icon: "Confetti",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Bill reduction and CO₂ avoided from any combo of LED, AC, solar or behaviour changes.",
        longDescription:
            "Estimate monthly and yearly bill savings from energy-efficiency upgrades and / or rooftop solar. Outputs kWh saved, money saved, CO₂ avoided and equivalent trees planted.",
        inputs: [
            { name: "currentKWh", label: "Current Monthly Use", type: "number", unit: "kWh", default: 350, min: 0, step: 10 },
            { name: "tariff", label: "Tariff", type: "number", unit: "/kWh", default: 8, min: 0, step: 0.1 },
            { name: "ledPct", label: "LED Lighting Saving", type: "number", unit: "%", default: 8, min: 0, max: 30, step: 1, help: "Switching incandescent → LED" },
            { name: "acPct", label: "AC / Heater Efficiency", type: "number", unit: "%", default: 20, min: 0, max: 50, step: 1, help: "Inverter AC vs old non-inverter" },
            { name: "solarKWh", label: "Solar Generation", type: "number", unit: "kWh/mo", default: 200, min: 0, step: 5 },
            { name: "behaviourPct", label: "Behaviour Saving", type: "number", unit: "%", default: 5, min: 0, max: 25, step: 1, help: "Off-when-not-in-use, line-dry laundry" },
            { name: "co2Factor", label: "Grid CO₂ Factor", type: "number", unit: "kg/kWh", default: 0.82, min: 0, max: 1.5, step: 0.01 },
        ],
        compute: (v) => {
            const cur = num(v.currentKWh);
            const efficiencyPct = num(v.ledPct, 0) + num(v.acPct, 0) + num(v.behaviourPct, 0);
            const efficiencyKWh = cur * (efficiencyPct / 100);
            const solarKWh = num(v.solarKWh);
            const monthSaved = efficiencyKWh + solarKWh;
            const newBill = Math.max(cur - monthSaved, 0) * num(v.tariff);
            const oldBill = cur * num(v.tariff);
            const monthSave = oldBill - newBill;
            const yearSave = monthSave * 12;
            const co2 = (monthSaved * 12) * num(v.co2Factor);
            const trees = co2 / 22; // 1 tree absorbs ~22 kg CO2/yr
            return {
                primary: { label: "Annual Bill Savings", value: round(yearSave, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Monthly kWh Saved", value: round(monthSaved, 1), unit: "kWh" },
                    { label: "Monthly Bill Saving", value: round(monthSave, 0), unit: "" , money: true },
                    { label: "Old Monthly Bill", value: round(oldBill, 0), unit: "" , money: true },
                    { label: "New Monthly Bill", value: round(newBill, 0), unit: "" , money: true },
                    { label: "CO₂ Avoided / Year", value: round(co2, 1), unit: "kg" },
                    { label: "Equivalent Trees Planted", value: round(trees, 1), unit: "trees" },
                ],
                notes: "1 tree absorbs ~22 kg CO₂/yr. India grid average emissions: 0.82 kg/kWh.",
            };
        },
        formula: {
            equation: "kWh_saved = current × (LED% + AC% + behaviour%) + solar_gen;  ₹ saved = kWh_saved × tariff",
            explanation:
                "Stack all efficiency measures as a percentage of current usage, then add solar generation. Convert to bill savings, then to CO₂ via grid emission factor.",
        },
        examples: [
            { title: "350 kWh/mo, 8+20+5 % efficiency, 200 kWh/mo solar", inputs: {}, result: "≈ 26 928/yr saved, 2.7 t CO₂ avoided" },
        ],
        faqs: [
            { q: "How accurate is grid CO₂ factor?", a: "Indian grid is 0.82 kg/kWh average. France: 0.05, US: 0.43. Coal-heavy mixes are higher." },
            { q: "Stacking effect?", a: "Some measures overlap (e.g. LED + behaviour), so real-world savings are 80-90 % of the stacked %." },
        ],
        relatedIds: ["solar-panel", "energy-cost", "solar-roi", "net-metering"],
        tags: ["savings", "energy", "co2", "efficiency"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "solar-inverter",
        slug: "solar-inverter-calculator",
        title: "Solar Inverter Sizing Calculator",
        shortTitle: "Solar Inverter",
        category: "solar-energy",
        icon: "Notebook",
        iconColor: "text-blue-700 dark:text-blue-300",
        iconBg: "bg-blue-100 dark:bg-blue-950/40",
        description: "Inverter AC kW from PV array size, DC/AC ratio and surge factor.",
        longDescription:
            "Pick the right inverter for your solar array. Considers DC-to-AC ratio (clipping), surge headroom and project type. Returns minimum AC rating, MPPT recommendations and standard size to order.",
        inputs: [
            { name: "kWp", label: "PV Array Size", type: "number", unit: "kWp", default: 5, min: 0.5, step: 0.1 },
            { name: "ratio", label: "DC / AC Ratio", type: "number", unit: "", default: 1.2, min: 1.0, max: 1.4, step: 0.05, help: "1.0 = no clipping, 1.2-1.3 grid-tie typical" },
            { name: "type", label: "System Type", type: "select", default: "gridtie", options: [
                { value: "gridtie", label: "Grid-Tie (no battery)" },
                { value: "hybrid", label: "Hybrid (battery + grid)" },
                { value: "offgrid", label: "Off-Grid (battery only)" },
            ] },
            { name: "surge", label: "Surge Headroom", type: "number", unit: "%", default: 25, min: 0, max: 50, step: 5, help: "For motor / pump start-up loads" },
        ],
        compute: (v) => {
            const kWp = num(v.kWp);
            const r = num(v.ratio, 1.2);
            const surge = 1 + num(v.surge, 0) / 100;
            const acRated = kWp / r;
            const sizedKW = acRated * surge;
            // Round up to next standard size
            const std = [1, 1.5, 2, 3, 3.6, 4, 5, 6, 7.6, 8, 10, 12.5, 15, 20, 25, 30, 50];
            const stdKW = std.find((s) => s >= sizedKW) || Math.ceil(sizedKW);
            const mpptInputs = Math.max(1, Math.ceil(kWp / 5));
            return {
                primary: { label: "Recommended Inverter", value: stdKW, unit: "kW (AC)" },
                breakdown: [
                    { label: "Minimum AC Rating", value: round(acRated, 2), unit: "kW" },
                    { label: "After Surge Margin", value: round(sizedKW, 2), unit: "kW" },
                    { label: "Recommended MPPTs", value: mpptInputs, unit: "inputs" },
                    { label: "DC / AC Ratio Used", value: r, unit: "" },
                    { label: "Inverter Type", value: v.type === "gridtie" ? "On-grid String" : v.type === "hybrid" ? "Hybrid" : "Off-grid Sine-Wave", unit: "" },
                ],
                notes: "Higher DC/AC ratio (1.2-1.3) clips peak hours but lifts year-round yield 5-8 %. Don't exceed 1.35.",
            };
        },
        formula: {
            equation: "AC_rated = kWp / DC-AC ratio;  Sized = AC_rated × (1 + surge %)",
            explanation:
                "DC-AC oversizing lets you generate full inverter power for more hours of the day. Surge margin ensures motors and pumps start without tripping the inverter.",
        },
        examples: [
            { title: "5 kWp grid-tie, 1.2 ratio, 25 % surge", inputs: {}, result: "≈ 5.21 kW → 6 kW inverter" },
        ],
        faqs: [
            { q: "What's clipping?", a: "When PV peak (>kWp × ratio) exceeds inverter AC rating, surplus is wasted. Typical 1.2-1.3 ratio clips < 2 % annual yield." },
            { q: "Need MPPTs?", a: "1 per orientation / shaded string. East+West roof = 2 MPPTs. Multi-storey shading = even more." },
        ],
        relatedIds: ["solar-panel", "solar-battery", "solar-cost", "solar-load"],
        tags: ["inverter", "solar", "mppt", "sizing"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
    {
        id: "solar-cost",
        slug: "solar-cost-calculator",
        title: "Solar Cost Calculator",
        shortTitle: "Solar Cost",
        category: "solar-energy",
        icon: "Coin",
        iconColor: "text-orange-700 dark:text-orange-300",
        iconBg: "bg-orange-100 dark:bg-orange-950/40",
        description: "Total turnkey solar installation cost — panels, inverter, BOS, structure, labour, taxes.",
        longDescription:
            "Build a transparent solar bill of materials: panels (per Wp), inverter, balance-of-system (DC cables, fuses, surge protection), structure, labour, taxes and contingency. Returns /Wp benchmark.",
        inputs: [
            { name: "kWp", label: "System Size", type: "number", unit: "kWp", default: 5, min: 0.5, step: 0.1 },
            { name: "panelCost", label: "Panel Cost", type: "number", unit: "/Wp", default: 22, min: 0, step: 0.5 },
            { name: "inverterCost", label: "Inverter Cost", type: "number", unit: "/kW", default: 8000, min: 0, step: 500 },
            { name: "bosCost", label: "BOS (cables / SPDs)", type: "number", unit: "/Wp", default: 3, min: 0, step: 0.25 },
            { name: "structureCost", label: "Mounting Structure", type: "number", unit: "/Wp", default: 4, min: 0, step: 0.25 },
            { name: "labour", label: "Installation Labour", type: "number", unit: "/Wp", default: 5, min: 0, step: 0.25 },
            { name: "taxesPct", label: "GST / Taxes", type: "number", unit: "%", default: 12, min: 0, max: 30, step: 1 },
            { name: "contingencyPct", label: "Contingency", type: "number", unit: "%", default: 5, min: 0, max: 15, step: 1 },
            { name: "subsidy", label: "Subsidy", type: "number", unit: "", default: 30000, min: 0, step: 500 },
        ],
        compute: (v) => {
            const W = num(v.kWp) * 1000;
            const panel = W * num(v.panelCost);
            const inverter = num(v.kWp) * num(v.inverterCost);
            const bos = W * num(v.bosCost);
            const structure = W * num(v.structureCost);
            const labour = W * num(v.labour);
            const sub = panel + inverter + bos + structure + labour;
            const taxes = sub * (num(v.taxesPct, 0) / 100);
            const contingency = sub * (num(v.contingencyPct, 0) / 100);
            const gross = sub + taxes + contingency;
            const net = gross - num(v.subsidy);
            return {
                primary: { label: "Net Investment (after subsidy)", value: round(net, 0), unit: "" , money: true },
                breakdown: [
                    { label: "Panels", value: round(panel, 0), unit: "" , money: true },
                    { label: "Inverter", value: round(inverter, 0), unit: "" },
                    { label: "BOS", value: round(bos, 0), unit: "" },
                    { label: "Structure", value: round(structure, 0), unit: "" , money: true },
                    { label: "Labour", value: round(labour, 0), unit: "" , money: true },
                    { label: "Taxes", value: round(taxes, 0), unit: "" , money: true },
                    { label: "Contingency", value: round(contingency, 0), unit: "" },
                    { label: "Gross Total", value: round(gross, 0), unit: "" , money: true },
                    { label: "Cost per Wp", value: round(net / W, 2), unit: "/Wp" , money: true },
                ],
            };
        },
        formula: {
            equation: "Gross = panels + inverter + BOS + structure + labour + taxes + contingency;  Net = Gross − subsidy",
            explanation:
                "Each line item is rated per-Wp or per-kW. Sum, add taxes and contingency, subtract subsidy. Per-Wp benchmark is the most useful comparison metric.",
        },
        examples: [
            { title: "5 kWp · 22/Wp panel · 8K/kW inv · 12% tax · 30K subsidy", inputs: {}, result: "≈ 1.84 L net (37/Wp)" },
        ],
        faqs: [
            { q: "What's a fair ₹/Wp in India?", a: "Tier-1 mono panels turnkey: ₹40-55/Wp residential, ₹35-45/Wp commercial (2026 prices). MNRE subsidy can drop to ₹30/Wp net." },
            { q: "Why include contingency?", a: "Reroof issues, structural reinforcement, last-mile material — typically 3-7 % of total." },
        ],
        relatedIds: ["solar-panel", "solar-roi", "solar-inverter", "solar-battery"],
        tags: ["cost", "solar", "estimate", "rooftop"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "net-metering",
        slug: "net-metering-calculator",
        title: "Net Metering Calculator",
        shortTitle: "Net Metering",
        category: "solar-energy",
        icon: "ArrowsLeftRight",
        iconColor: "text-cyan-700 dark:text-cyan-300",
        iconBg: "bg-cyan-100 dark:bg-cyan-950/40",
        description: "Net export / import units and resulting bill or credit under net-metering tariffs.",
        longDescription:
            "When your solar generates more than you consume, the surplus is exported to the grid. Net metering credits this against import. This tool models both directions and returns the final bill.",
        inputs: [
            { name: "genKWh", label: "Monthly Solar Generation", type: "number", unit: "kWh", default: 600, min: 0, step: 5 },
            { name: "consKWh", label: "Monthly Consumption", type: "number", unit: "kWh", default: 450, min: 0, step: 5 },
            { name: "importRate", label: "Import (Buy) Rate", type: "number", unit: "/kWh", default: 8, min: 0, step: 0.1 },
            { name: "exportRate", label: "Export (Sell) Rate", type: "number", unit: "/kWh", default: 4.5, min: 0, step: 0.1, help: "Often APPC ≈ 50–70 % of import rate" },
            { name: "fixedCharges", label: "Fixed Monthly Charges", type: "number", unit: "", default: 100, min: 0, step: 10 },
            { name: "policy", label: "Metering Policy", type: "select", default: "gross", options: [
                { value: "net", label: "Net (export = credit at import rate)" },
                { value: "gross", label: "Gross (export & import billed separately)" },
            ] },
        ],
        compute: (v) => {
            const gen = num(v.genKWh);
            const cons = num(v.consKWh);
            const ir = num(v.importRate);
            const er = num(v.exportRate);
            const fixed = num(v.fixedCharges, 0);
            const net = cons - gen;
            let bill;
            if (v.policy === "net") {
                bill = (net > 0 ? net * ir : net * ir) + fixed; // net negative = credit at import rate
            } else {
                // Gross: import at ir, export at er
                const imp = Math.max(net, 0) > 0 ? cons * ir : cons * ir; // simplified — assumes self-cons + import
                const exp = gen > cons ? (gen - cons) * er : 0;
                const useImport = Math.max(cons - gen, 0); // import = consumption above generation
                bill = useImport * ir + fixed - exp;
            }
            const annualSaving = (cons * ir + fixed - bill) * 12;
            return {
                primary: { label: bill < 0 ? "Monthly Credit" : "Monthly Bill", value: round(Math.abs(bill), 0), unit: "" },
                breakdown: [
                    { label: "Generation", value: gen, unit: "kWh" },
                    { label: "Consumption", value: cons, unit: "kWh" },
                    { label: "Net Energy (cons − gen)", value: round(net, 1), unit: "kWh" },
                    { label: "Without Solar Bill", value: round(cons * ir + fixed, 0), unit: "" , money: true },
                    { label: "Annual Savings", value: round(annualSaving, 0), unit: "" , money: true },
                    { label: "Payback Helper", value: round((cons * ir + fixed) - bill, 0), unit: "/mo" },
                ],
                notes: "Net metering is best when import = export rate. Many states use 'gross' or 'net feed-in' at lower export rates.",
            };
        },
        formula: {
            equation: "Net policy: bill = (cons − gen) × rate + fixed.  Gross policy: bill = max(cons−gen,0) × buy − max(gen−cons,0) × sell + fixed.",
            explanation:
                "Under true net metering, units cancel one-to-one. Under gross / feed-in tariffs, exports earn a different (usually lower) rate than imports. Check your local policy carefully.",
        },
        examples: [
            { title: "600 kWh gen, 450 kWh cons, rate=8/4.5, gross metering", inputs: {}, result: "Bill ≈ 100 (only fixed), credit ≈ 675" },
        ],
        faqs: [
            { q: "Banking surplus?", a: "Many DISCOMs let you 'bank' surplus units for the next billing cycle. Annual settlement at year-end at APPC rate." },
            { q: "Why net rate < import rate?", a: "DISCOMs argue they cover transmission cost — typical export rate is 50-70 % of import rate (Average Power Purchase Cost)." },
        ],
        relatedIds: ["solar-panel", "solar-roi", "energy-savings", "solar-cost"],
        tags: ["net-metering", "solar", "grid", "tariff"],
        flags: { trending: true, popular: true, featured: false, newAdded: true },
    },
];
