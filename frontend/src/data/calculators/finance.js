/* eslint-disable no-unused-vars */
import { round, num } from "./_helpers";

// CalcStructCost.com — Construction Finance & Legal calculators (5 NEW, 2026-02)
// Schema-based: 4 standard calcs (EMI, Property Tax, Stamp Duty, Registration Cost)
// Custom-page:  Invoice Generator (links via customPath -> /tool/invoice-generator)

// EMI = P × r × (1+r)^n / ((1+r)^n - 1)  — standard reducing-balance formula.
const computeEmi = (P, annualRatePct, months) => {
    const r = annualRatePct / 12 / 100;
    if (r === 0) return P / months;
    const f = Math.pow(1 + r, months);
    return (P * r * f) / (f - 1);
};

// Build month-by-month outstanding balance for chart visualisation
const buildAmortChart = (P, annualRatePct, months, emi) => {
    const r = annualRatePct / 12 / 100;
    const data = [];
    let balance = P;
    // Sample at year boundaries to keep chart light (one point per year max)
    const sampleMonths = months <= 24 ? 1 : months <= 60 ? 6 : 12;
    for (let m = 1; m <= months; m++) {
        const interest = balance * r;
        const principalPaid = emi - interest;
        balance = Math.max(0, balance - principalPaid);
        if (m === 1 || m % sampleMonths === 0 || m === months) {
            data.push({
                month: m,
                year: round(m / 12, 1),
                balance: Math.round(balance),
                principalPaid: Math.round(P - balance),
            });
        }
    }
    return data;
};

export const financeCalculators = [
    {
        id: "emi-home-loan",
        slug: "emi-home-loan-calculator",
        title: "EMI Calculator for Home Loan",
        shortTitle: "Home Loan EMI",
        category: "finance-legal",
        icon: "PiggyBank",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Compute home-loan EMI, total interest and full amortization with a year-by-year balance chart.",
        longDescription:
            "Reducing-balance home-loan EMI calculator using the standard EMI = P × r × (1+r)^n / ((1+r)^n − 1) formula. Returns monthly EMI, total interest, total payable amount, principal-to-interest ratio and an interactive amortization curve so borrowers can see how the outstanding balance falls over the loan tenure.",
        inputs: [
            { name: "principal", label: "Loan Amount", type: "number", unit: "", default: 5000000, min: 10000, step: 50000 },
            { name: "rate", label: "Interest Rate (Annual)", type: "number", unit: "%", default: 8.5, min: 0.1, max: 30, step: 0.05 },
            { name: "tenureYears", label: "Loan Tenure", type: "number", unit: "yrs", default: 20, min: 1, max: 40, step: 1 },
            { name: "extraEmi", label: "Extra EMI / Year", type: "number", unit: "EMI", default: 0, min: 0, max: 6, step: 1, help: "Optional pre-payment — additional EMIs paid each year" },
        ],
        compute: (v) => {
            const P = num(v.principal, 0);
            const annualPct = num(v.rate, 0);
            const months = Math.round(num(v.tenureYears, 0) * 12);
            const emi = computeEmi(P, annualPct, months);
            const totalPay = emi * months;
            const interest = totalPay - P;
            const ratio = P > 0 ? round(interest / P, 2) : 0;
            const chart = buildAmortChart(P, annualPct, months, emi);

            // Effective tenure if extra EMIs are paid annually (rough estimate — saved months)
            const extra = num(v.extraEmi, 0);
            const savedMonths = extra > 0 ? Math.round(extra * (interest / totalPay) * num(v.tenureYears, 0)) : 0;

            return {
                primary: { label: "Monthly EMI", value: round(emi, 0), unit: "", money: true },
                breakdown: [
                    { label: "Loan Amount (Principal)", value: round(P, 0), unit: "", money: true },
                    { label: "Total Interest Payable", value: round(interest, 0), unit: "", money: true },
                    { label: "Total Amount Payable", value: round(totalPay, 0), unit: "", money: true },
                    { label: "Tenure", value: months, unit: "months" },
                    { label: "Interest-to-Principal Ratio", value: ratio, unit: ":1" },
                    { label: "Number of EMIs", value: months, unit: "" },
                    ...(extra > 0
                        ? [{ label: "Tenure Saved (~" + extra + " extra EMI/yr)", value: savedMonths, unit: "months" }]
                        : []),
                ],
                notes: extra > 0
                    ? `Pre-paying ${extra} extra EMI(s) per year typically saves ~${savedMonths} months and significant interest. Confirm with your bank — some lenders charge pre-payment penalties on fixed-rate loans.`
                    : "Reducing-balance method. The interest portion is highest in the early EMIs and falls each month as the principal is paid down.",
                chart: {
                    id: "emi-amort",
                    type: "line",
                    title: "Outstanding Balance Over Time",
                    subtitle: "Year-by-year amortisation",
                    data: chart,
                    xKey: "year",
                    yKey: "balance",
                    yKey2: "principalPaid",
                    yKeyLabel: "Outstanding",
                    yKey2Label: "Principal Paid",
                    xLabel: "Year",
                    yLabel: "Amount",
                    note: "Your monthly EMI stays constant, but the split between interest and principal shifts over time.",
                },
            };
        },
        formula: {
            equation: "EMI = P × r × (1+r)^n ÷ ((1+r)^n − 1)",
            explanation:
                "P = principal, r = monthly interest rate (annual / 12 / 100), n = total number of EMIs (years × 12). The formula assumes a fixed reducing-balance schedule, the most common Indian home-loan structure.",
            steps: [
                "Convert annual % to monthly rate: r = annual_rate / 12 / 100.",
                "Compute factor f = (1 + r)^n where n = months.",
                "EMI = P × r × f ÷ (f − 1).",
                "Total Payable = EMI × n; Total Interest = Total Payable − P.",
            ],
        },
        examples: [
            { title: "50L at 8.5% for 20 yrs", inputs: { principal: 5000000, rate: 8.5, tenureYears: 20 }, result: "EMI ≈ 43 391 · Total Interest ≈ 54.13 L · Total Pay ≈ 1.04 Cr" },
            { title: "30L at 9% for 15 yrs", inputs: { principal: 3000000, rate: 9.0, tenureYears: 15 }, result: "EMI ≈ 30 428 · Total Pay ≈ 54.77 L" },
        ],
        faqs: [
            { q: "Is this for floating or fixed rate?", a: "It computes a fixed reducing-balance EMI. Floating-rate loans recalculate EMI when the bank revises the rate — use this as a snapshot at the current rate." },
            { q: "How does pre-payment help?", a: "Each pre-payment goes against principal, shrinking the outstanding balance and the interest charged on it the very next month. Even one extra EMI per year can save 2-4 years of tenure." },
            { q: "Does it include processing fees?", a: "No. Add 0.25-1 % of loan amount for processing, plus stamp duty on the loan agreement (varies by state). Use the Stamp Duty calculator for the property side." },
        ],
        relatedIds: ["stamp-duty", "registration-cost", "property-tax", "construction-cost"],
        tags: ["emi", "home loan", "mortgage", "amortization", "interest"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "property-tax-estimator",
        slug: "property-tax-estimator",
        title: "Property Tax Estimator",
        shortTitle: "Property Tax",
        category: "finance-legal",
        icon: "Receipt",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Annual property tax estimate based on built-up area, ARV, age factor and municipal tax rate.",
        longDescription:
            "Property-tax estimator using the Annual-Rental-Value (ARV) method common to Indian municipal bodies and the Capital-Value method used in Mumbai / many international jurisdictions. Multiplies built-up area × per-sqft rental rate × age factor × tax %, then applies usage-type multiplier (residential / commercial / industrial / vacant).",
        inputs: [
            { name: "method", label: "Calculation Method", type: "select", default: "arv", options: [
                { value: "arv", label: "Annual Rental Value (ARV)" },
                { value: "capital", label: "Capital Value (% of property value)" },
            ] },
            { name: "area", label: "Built-up Area", type: "number", unit: "sq ft", default: 1200, min: 50, step: 10 },
            { name: "rate", label: "Per sq ft Rental Rate", type: "number", unit: "/sqft/mo", default: 18, min: 1, step: 0.5, help: "Used for ARV method" },
            { name: "value", label: "Capital / Market Value", type: "number", unit: "", default: 8000000, min: 100000, step: 50000, help: "Used for Capital-Value method" },
            { name: "usage", label: "Property Usage", type: "select", default: "residential", options: [
                { value: "residential", label: "Residential (1.0×)" },
                { value: "commercial", label: "Commercial (2.0×)" },
                { value: "industrial", label: "Industrial (1.5×)" },
                { value: "vacant", label: "Vacant Land (0.6×)" },
            ] },
            { name: "ageYears", label: "Property Age", type: "number", unit: "yrs", default: 5, min: 0, max: 100, step: 1 },
            { name: "taxRate", label: "Municipal Tax Rate", type: "number", unit: "%", default: 0.5, min: 0.05, max: 5, step: 0.05, help: "ARV: 8-30% · Capital: 0.2-1%" },
        ],
        compute: (v) => {
            const usageMult = { residential: 1.0, commercial: 2.0, industrial: 1.5, vacant: 0.6 }[v.usage] || 1.0;
            // Age factor: 0-5y = 1.0, 6-15y = 0.85, 16-30y = 0.7, 30+y = 0.55
            const age = num(v.ageYears, 0);
            const ageFactor = age <= 5 ? 1.0 : age <= 15 ? 0.85 : age <= 30 ? 0.7 : 0.55;
            const area = num(v.area, 0);
            const rate = num(v.rate, 0);
            const value = num(v.value, 0);
            const taxPct = num(v.taxRate, 0);

            let baseValue;
            let tax;
            if (v.method === "capital") {
                baseValue = value * usageMult * ageFactor;
                tax = baseValue * (taxPct / 100);
            } else {
                // ARV method: monthly rent × 12 × usage × age × tax%
                const annualRent = area * rate * 12;
                baseValue = annualRent * usageMult * ageFactor;
                // ARV tax rates are higher (8-30 % typically). User picks rate.
                tax = baseValue * (taxPct / 100);
            }

            return {
                primary: { label: "Estimated Annual Property Tax", value: round(tax, 0), unit: "", money: true },
                breakdown: [
                    { label: "Monthly Tax (≈)", value: round(tax / 12, 0), unit: "", money: true },
                    { label: "Quarterly Tax", value: round(tax / 4, 0), unit: "", money: true },
                    { label: "Half-Yearly Tax", value: round(tax / 2, 0), unit: "", money: true },
                    { label: "Taxable Base Value", value: round(baseValue, 0), unit: "", money: true },
                    { label: "Usage Multiplier", value: usageMult, unit: "×" },
                    { label: "Age Factor", value: ageFactor, unit: "×" },
                    { label: "Tax Rate Used", value: taxPct, unit: "%" },
                    { label: "Built-up Area", value: area, unit: "sq ft" },
                ],
                notes: "Estimate only. Final demand depends on your municipal corporation's exact unit-area or capital-value formula, ward zone, amenities (lift, parking, garden) and rebates (early-pay, senior-citizen, disability).",
            };
        },
        formula: {
            equation: "ARV: Tax = Area × Rate × 12 × Usage × Age × Tax% \nCapital: Tax = Value × Usage × Age × Tax%",
            explanation:
                "Property tax in India is computed via Annual Rental Value (ARV) by most municipal bodies, or Capital Value (BMC/Mumbai). ARV multiplies notional monthly rent by 12 and applies a percentage. Capital Value applies a smaller percentage to the market value directly. Age factor reduces the base for older buildings, usage factor increases it for commercial/industrial.",
            steps: [
                "Pick method based on your city (most use ARV; Mumbai uses Capital Value).",
                "Compute base value (annual notional rent or market value).",
                "Apply usage multiplier (residential 1.0×, commercial 2.0×, etc).",
                "Apply age factor (newer = higher base).",
                "Multiply by the local tax rate %.",
            ],
        },
        examples: [
            { title: "1200 sqft residential, 5 yrs old, 18/sqft/mo, 12% tax", inputs: { area: 1200, rate: 18, usage: "residential", ageYears: 5, taxRate: 12, method: "arv" }, result: "≈ 31 104 / yr (≈ 2 592/mo)" },
            { title: "80L commercial, 3 yrs old, 0.6% capital tax", inputs: { value: 8000000, usage: "commercial", ageYears: 3, taxRate: 0.6, method: "capital" }, result: "≈ 96 000 / yr" },
        ],
        faqs: [
            { q: "Is this the actual property tax I'll pay?", a: "It's a close estimate. The exact figure comes from your municipal corporation's online calculator using ward + zone + amenities. Use this to budget within ±15 %." },
            { q: "Why does usage matter so much?", a: "Commercial properties carry 1.5-2× the residential rate because they generate income and use more civic infrastructure. Vacant land is taxed lower to discourage hoarding." },
            { q: "Are rebates included?", a: "No. Add 5-10 % discount for early payment, plus senior citizen / women / disability rebates if applicable in your city." },
        ],
        relatedIds: ["stamp-duty", "registration-cost", "emi-home-loan", "construction-cost"],
        tags: ["property tax", "municipal", "annual tax", "real estate"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "stamp-duty",
        slug: "stamp-duty-calculator",
        title: "Stamp Duty Calculator",
        shortTitle: "Stamp Duty",
        category: "finance-legal",
        icon: "Stamp",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Stamp duty + registration fee on property purchase. Indian state rates 4-8 % with women rebates.",
        longDescription:
            "Stamp-duty estimator covering state-by-state Indian rates (Maharashtra 6 %, Karnataka 5 %, Delhi 6 %, Tamil Nadu 7 % etc.), women-buyer rebates, and the standard 1 % registration fee. Returns total registration cost and effective % of property value paid.",
        inputs: [
            { name: "value", label: "Property Value (Sale Consideration)", type: "number", unit: "", default: 5000000, min: 10000, step: 50000 },
            { name: "stampDutyPct", label: "Stamp Duty Rate", type: "number", unit: "%", default: 6, min: 0, max: 15, step: 0.1, help: "MH 6%, KA 5%, DL 6%, TN 7%, GJ 4.9%, UP 7%" },
            { name: "registrationPct", label: "Registration Fee Rate", type: "number", unit: "%", default: 1, min: 0, max: 5, step: 0.1, help: "Typically 1% across most Indian states" },
            { name: "buyerType", label: "Buyer Type", type: "select", default: "male", options: [
                { value: "male", label: "Male / Male+Male joint (full rate)" },
                { value: "female", label: "Female (1% rebate in DL/HR/PB/RJ)" },
                { value: "joint-mf", label: "Joint Male+Female (0.5% rebate)" },
                { value: "senior", label: "Senior Citizen (variable)" },
            ] },
            { name: "applyRebate", label: "Apply Buyer-Type Rebate", type: "select", default: "yes", options: [
                { value: "yes", label: "Yes — apply rebate (state-specific)" },
                { value: "no", label: "No — full rate" },
            ] },
        ],
        compute: (v) => {
            const value = num(v.value, 0);
            let dutyPct = num(v.stampDutyPct, 0);
            const regPct = num(v.registrationPct, 0);
            // Apply rebate
            const apply = v.applyRebate === "yes";
            let rebate = 0;
            if (apply) {
                if (v.buyerType === "female") rebate = 1.0;
                else if (v.buyerType === "joint-mf") rebate = 0.5;
                else if (v.buyerType === "senior") rebate = 0.5;
            }
            const effectivePct = Math.max(0, dutyPct - rebate);
            const stampDuty = value * (effectivePct / 100);
            const regFee = value * (regPct / 100);
            const total = stampDuty + regFee;
            const totalPct = value > 0 ? (total / value) * 100 : 0;

            return {
                primary: { label: "Total Registration Cost", value: round(total, 0), unit: "", money: true },
                breakdown: [
                    { label: "Stamp Duty", value: round(stampDuty, 0), unit: "", money: true },
                    { label: "Registration Fee", value: round(regFee, 0), unit: "", money: true },
                    { label: "Effective Stamp Duty %", value: round(effectivePct, 2), unit: "%" },
                    { label: "Buyer Rebate Applied", value: rebate, unit: "%" },
                    { label: "Property Value", value: round(value, 0), unit: "", money: true },
                    { label: "Total as % of Value", value: round(totalPct, 2), unit: "%" },
                ],
                notes: "Stamp duty rates vary by state, buyer gender and property type (apartment vs land vs gift). Confirm the exact rate on your state's IGR portal before signing the agreement.",
            };
        },
        formula: {
            equation: "Stamp Duty = Property Value × (Rate − Rebate) ÷ 100\nRegistration = Property Value × Reg% ÷ 100\nTotal = Stamp Duty + Registration",
            explanation:
                "Stamp duty is a state-level transaction tax on the registered sale value (or circle/ready-reckoner rate, whichever is higher). Female buyers get a 1 % rebate in Delhi, Haryana, Punjab and Rajasthan. Add the standard 1 % registration fee for the sub-registrar.",
            steps: [
                "Pick your state's stamp duty rate (e.g. Maharashtra 6 %).",
                "Apply any buyer-type rebate (female 1 %, joint M+F 0.5 %).",
                "Multiply by the higher of agreement value or circle rate.",
                "Add the 1 % registration fee.",
            ],
        },
        examples: [
            { title: "50L Maharashtra, female buyer", inputs: { value: 5000000, stampDutyPct: 6, registrationPct: 1, buyerType: "female", applyRebate: "yes" }, result: "≈ 3 00 000 (Stamp 2.5 L + Reg 50 000 = 6%)" },
            { title: "80L Karnataka, male buyer", inputs: { value: 8000000, stampDutyPct: 5, registrationPct: 1, buyerType: "male", applyRebate: "no" }, result: "≈ 4 80 000 (Stamp 4 L + Reg 80 000)" },
        ],
        faqs: [
            { q: "Stamp duty on the agreement value or circle rate?", a: "Whichever is HIGHER. The sub-registrar will not register below the state's circle/ready-reckoner rate even if you've negotiated a lower price." },
            { q: "Do I pay stamp duty on under-construction flats?", a: "Yes — on the full agreement value (including GST in some states). For ready-to-move-in flats, no GST applies but stamp duty does." },
            { q: "Can I claim stamp duty for tax deduction?", a: "Yes, under Section 80C up to ₹1.5 L per year (combined with PPF, ELSS, principal repayment etc). Only in the year of purchase." },
        ],
        relatedIds: ["registration-cost", "emi-home-loan", "property-tax", "construction-cost"],
        tags: ["stamp duty", "registration", "property", "legal"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "registration-cost",
        slug: "registration-cost-estimator",
        title: "Registration Cost Estimator",
        shortTitle: "Registration Cost",
        category: "finance-legal",
        icon: "Scroll",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Total property registration cost — stamp duty, sub-registrar fee, legal, processing & misc charges.",
        longDescription:
            "All-in property registration cost calculator. Aggregates stamp duty, sub-registrar registration fee, legal-vetting fees, document drafting, society NOC, GST on services and miscellaneous processing charges so buyers know exactly how much cash they need at the registration window.",
        inputs: [
            { name: "value", label: "Property Value", type: "number", unit: "", default: 5000000, min: 10000, step: 50000 },
            { name: "stampDutyPct", label: "Stamp Duty %", type: "number", unit: "%", default: 6, min: 0, max: 15, step: 0.1 },
            { name: "registrationPct", label: "Registration Fee %", type: "number", unit: "%", default: 1, min: 0, max: 5, step: 0.1 },
            { name: "legalFee", label: "Legal / Title Search Fee", type: "number", unit: "", default: 15000, min: 0, step: 500 },
            { name: "draftingFee", label: "Document Drafting", type: "number", unit: "", default: 5000, min: 0, step: 500 },
            { name: "societyNoc", label: "Society NOC / Transfer Fee", type: "number", unit: "", default: 25000, min: 0, step: 500 },
            { name: "miscPct", label: "Misc / Notary / Affidavits", type: "number", unit: "%", default: 0.2, min: 0, max: 5, step: 0.05, help: "Of property value" },
            { name: "gstOnServices", label: "GST on Service Fees", type: "number", unit: "%", default: 18, min: 0, max: 28, step: 1, help: "Applied to legal+drafting only" },
        ],
        compute: (v) => {
            const value = num(v.value, 0);
            const stampDuty = value * num(v.stampDutyPct, 0) / 100;
            const regFee = value * num(v.registrationPct, 0) / 100;
            const legal = num(v.legalFee, 0);
            const drafting = num(v.draftingFee, 0);
            const society = num(v.societyNoc, 0);
            const misc = value * num(v.miscPct, 0) / 100;
            const gstBase = legal + drafting;
            const gst = gstBase * num(v.gstOnServices, 0) / 100;
            const total = stampDuty + regFee + legal + drafting + society + misc + gst;
            const totalPct = value > 0 ? (total / value) * 100 : 0;

            return {
                primary: { label: "Total Registration Outlay", value: round(total, 0), unit: "", money: true },
                breakdown: [
                    { label: "Stamp Duty", value: round(stampDuty, 0), unit: "", money: true },
                    { label: "Registration Fee", value: round(regFee, 0), unit: "", money: true },
                    { label: "Legal / Title Search", value: round(legal, 0), unit: "", money: true },
                    { label: "Document Drafting", value: round(drafting, 0), unit: "", money: true },
                    { label: "Society NOC / Transfer", value: round(society, 0), unit: "", money: true },
                    { label: "Misc (Notary, Affidavits)", value: round(misc, 0), unit: "", money: true },
                    { label: "GST on Service Fees", value: round(gst, 0), unit: "", money: true },
                    { label: "Total as % of Property Value", value: round(totalPct, 2), unit: "%" },
                ],
                notes: "Bank also charges a processing fee on the loan side (~0.5-1 % of loan, plus GST). Ask for a no-objection certificate from the existing builder before final registration.",
            };
        },
        formula: {
            equation: "Total = Stamp Duty + Registration + Legal + Drafting + NOC + Misc + GST(services)",
            explanation:
                "Real-world registration goes well beyond just stamp duty. Smart buyers budget another 0.5-1 % over and above stamp duty for legal, drafting, society and misc charges so the deal closes without any cash crunch on the registration day.",
            steps: [
                "Compute stamp duty (state %) + registration fee (~1%).",
                "Add legal-search fee (lawyer scrutinises 30-yr title chain).",
                "Add drafting fee (sale-deed preparation).",
                "Add society / builder NOC fee for resale or under-construction.",
                "Apply 18 % GST on services (legal + drafting).",
            ],
        },
        examples: [
            { title: "50L Maharashtra, full extras", inputs: {}, result: "Stamp 3 L + Reg 50 K + Legal 15 K + Drafting 5 K + NOC 25 K + Misc 10 K + GST 3.6 K ≈ 4.08 L (≈ 8.16 % of value)" },
        ],
        faqs: [
            { q: "Are these charges negotiable?", a: "Stamp duty and registration are non-negotiable (statutory). Legal, drafting and NOC fees vary widely — get 2-3 quotes. Society NOC is fixed by the housing society's bye-laws." },
            { q: "Can I pay registration online?", a: "Most states (MH, KA, TN, DL) accept e-stamping and online challan. The sub-registrar visit is still required for biometric verification of buyer + seller + 2 witnesses." },
            { q: "What about loan processing fees?", a: "Separate. The bank charges 0.5-1 % of loan amount + 18 % GST. CIBIL report ₹500-1000. Add to your registration-day cash float." },
        ],
        relatedIds: ["stamp-duty", "emi-home-loan", "property-tax", "construction-cost"],
        tags: ["registration", "legal", "stamp duty", "property"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "invoice-generator",
        slug: "invoice-generator",
        // Custom-page tool — uses bespoke React page instead of generic CalculatorPage schema renderer.
        customPath: "/tool/invoice-generator",
        title: "Invoice Generator",
        shortTitle: "Invoice Generator",
        category: "finance-legal",
        icon: "Receipt",
        iconColor: "text-emerald-700 dark:text-emerald-300",
        iconBg: "bg-emerald-100 dark:bg-emerald-950/40",
        description: "Free SaaS-grade invoice generator — logo upload, dynamic line items, GST, PDF + CSV export, print.",
        longDescription:
            "Build professional invoices in seconds: upload your logo, add dynamic rows, set tax/GST, switch currency, then export to branded PDF or CSV — or print directly. Auto-numbered invoices saved to your browser's localStorage so you can edit and re-issue without losing data.",
        // Stub schema fields keep the data shape consistent with other calcs for search/listing.
        inputs: [],
        compute: () => ({ primary: { label: "Invoice Total", value: 0, unit: "" } }),
        formula: { equation: "Total = Σ(qty × rate) + Tax − Discount", explanation: "Sum line items, apply tax + discount." },
        examples: [],
        faqs: [
            { q: "Are my invoices saved?", a: "Yes — they're saved locally in your browser (no server upload). Perfect for freelancers and small contractors." },
            { q: "Can I export PDF?", a: "Yes, one-click branded PDF export. CSV export and print are also supported." },
        ],
        relatedIds: ["emi-home-loan", "stamp-duty", "registration-cost", "material-inventory"],
        tags: ["invoice", "billing", "gst", "saas", "pdf"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
    {
        id: "legal-documents",
        slug: "legal-documents-professional-fees",
        customPath: "/tool/legal-documents",
        title: "Legal Documents & Professional Fees",
        shortTitle: "Legal Docs & Fees",
        category: "finance-legal",
        icon: "Scales",
        iconColor: "text-amber-700 dark:text-amber-300",
        iconBg: "bg-amber-100 dark:bg-amber-950/40",
        description: "Track building permits, architect fees, structural engineering plans, and all legal documents for residential, commercial, industrial and renovation projects.",
        longDescription: "Building Permits & Architect Costs — track every legal document your project needs, enter actual costs from local professionals, monitor completion status, and calculate your total permit & professional fee budget in real time.",
        inputs: [],
        compute: () => ({ primary: { label: "Total Legal Fees", value: 0, unit: "" } }),
        formula: { equation: "Total = Σ(active document costs)", explanation: "Sum all active (non-excluded) document and professional fee costs." },
        examples: [],
        faqs: [
            { q: "Which documents are required for a residential project?", a: "Typically: Building Permit, Architectural Plans, Structural Engineering Plans, Site Survey & Soil Test, Zoning Approval, and Insurance. Requirements vary by location." },
            { q: "Can I add custom documents?", a: "Yes — use the 'Add Custom Document' button to add unlimited additional documents, each with their own cost and status tracking." },
            { q: "Are costs saved automatically?", a: "Yes — all entered costs and statuses are saved to your browser's localStorage so your data persists between sessions." },
        ],
        relatedIds: ["stamp-duty", "registration-cost", "emi-home-loan", "invoice-generator"],
        tags: ["legal", "permits", "architect", "professional fees", "building permit"],
        flags: { trending: true, popular: true, featured: true, newAdded: true },
    },
];
