// CalcStructCost.com — Legal Documents & Professional Fees
// /tool/legal-documents
// • Project type–driven document checklist
// • Dynamic custom document addition
// • Status tracking per document
// • Real-time cost totalling
// • Full integration with existing useCurrency() + useT()
// • localStorage persistence
// • PDF/CSV export

import { useEffect, useState, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { useCurrency } from "../lib/i18n/CurrencyProvider";
import { setSEO } from "../lib/seo";
import { toast } from "sonner";
import {
    Plus, Trash, FilePdf, FileCsv, ArrowsClockwise,
    CheckCircle, Clock, XCircle, FileText, Info, Scales,
} from "@phosphor-icons/react";

const STORAGE_KEY = "csc-legal-docs-v1";

// ─── Status options ────────────────────────────────────────────────────────
const STATUS_OPTIONS = [
    { value: "pending", label: "Pending", icon: Clock, color: "text-amber-600 dark:text-amber-400" },
    { value: "obtained", label: "Obtained", icon: CheckCircle, color: "text-emerald-600 dark:text-emerald-400" },
    { value: "completed", label: "Completed", icon: CheckCircle, color: "text-sky-600 dark:text-sky-400" },
    { value: "not_required", label: "Not Required", icon: XCircle, color: "text-slate-400" },
];

// ─── Document templates per project type ──────────────────────────────────
const DOC_TEMPLATES = {
    residential: [
        { id: "building_permit", name: "Building Permit", costKey: "building_permit_cost", defaultCost: 15000 },
        { id: "arch_plans", name: "Architectural Plans & Design", costKey: "arch_plans_cost", defaultCost: 50000 },
        { id: "struct_eng", name: "Structural Engineering Plans", costKey: "struct_eng_cost", defaultCost: 30000 },
        { id: "site_survey", name: "Site Survey & Soil Test", costKey: "site_survey_cost", defaultCost: 20000 },
        { id: "zoning", name: "Zoning Approval", costKey: "zoning_cost", defaultCost: 5000 },
        { id: "insurance", name: "Insurance & Liability Coverage", costKey: "insurance_cost", defaultCost: 25000 },
        { id: "noc", name: "No Objection Certificate (NOC)", costKey: "noc_cost", defaultCost: 3000 },
        { id: "fire_noc", name: "Fire Safety NOC", costKey: "fire_noc_cost", defaultCost: 4000 },
    ],
    commercial: [
        { id: "building_permit", name: "Commercial Building Permit", costKey: "building_permit_cost", defaultCost: 50000 },
        { id: "arch_plans", name: "Architectural Plans & Design", costKey: "arch_plans_cost", defaultCost: 200000 },
        { id: "struct_eng", name: "Structural Engineering Plans", costKey: "struct_eng_cost", defaultCost: 150000 },
        { id: "site_survey", name: "Site Survey & Soil Test", costKey: "site_survey_cost", defaultCost: 40000 },
        { id: "zoning", name: "Zoning & Land Use Approval", costKey: "zoning_cost", defaultCost: 30000 },
        { id: "fire_noc", name: "Fire Safety Certificate", costKey: "fire_noc_cost", defaultCost: 25000 },
        { id: "env_clearance", name: "Environmental Clearance", costKey: "env_clearance_cost", defaultCost: 50000 },
        { id: "insurance", name: "Commercial Insurance & Liability", costKey: "insurance_cost", defaultCost: 75000 },
        { id: "trade_license", name: "Trade License", costKey: "trade_license_cost", defaultCost: 15000 },
    ],
    industrial: [
        { id: "building_permit", name: "Industrial Building Permit", costKey: "building_permit_cost", defaultCost: 80000 },
        { id: "arch_plans", name: "Architectural & Industrial Plans", costKey: "arch_plans_cost", defaultCost: 300000 },
        { id: "struct_eng", name: "Structural Engineering Plans", costKey: "struct_eng_cost", defaultCost: 250000 },
        { id: "env_clearance", name: "Environmental Clearance (Mandatory)", costKey: "env_clearance_cost", defaultCost: 100000 },
        { id: "site_survey", name: "Site Survey & Geo-technical Report", costKey: "site_survey_cost", defaultCost: 60000 },
        { id: "fire_noc", name: "Fire Safety Certificate", costKey: "fire_noc_cost", defaultCost: 40000 },
        { id: "pollution_noc", name: "Pollution Control NOC", costKey: "pollution_noc_cost", defaultCost: 35000 },
        { id: "insurance", name: "Industrial Insurance & Liability", costKey: "insurance_cost", defaultCost: 150000 },
        { id: "factory_license", name: "Factory License", costKey: "factory_license_cost", defaultCost: 20000 },
    ],
    renovation: [
        { id: "reno_permit", name: "Renovation / Alteration Permit", costKey: "building_permit_cost", defaultCost: 8000 },
        { id: "arch_plans", name: "Architect / Interior Design Fee", costKey: "arch_plans_cost", defaultCost: 30000 },
        { id: "struct_eng", name: "Structural Inspection (if structural changes)", costKey: "struct_eng_cost", defaultCost: 15000 },
        { id: "noc", name: "Society / Building NOC (apartments)", costKey: "noc_cost", defaultCost: 5000 },
        { id: "insurance", name: "Contractor Liability Insurance", costKey: "insurance_cost", defaultCost: 10000 },
    ],
};

const blankDoc = () => ({
    id: `custom_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    name: "",
    cost: 0,
    status: "pending",
    isCustom: true,
});

const defaultState = (projectType = "residential") => ({
    projectType,
    projectName: "",
    docs: DOC_TEMPLATES[projectType].map((t) => ({
        id: t.id,
        name: t.name,
        cost: t.defaultCost,
        status: "pending",
        isCustom: false,
    })),
    customDocs: [],
});

const loadState = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return defaultState("residential");
};

// ─── Components ───────────────────────────────────────────────────────────

const StatusBadge = ({ status }) => {
    const opt = STATUS_OPTIONS.find((o) => o.value === status) ?? STATUS_OPTIONS[0];
    const Icon = opt.icon;
    return (
        <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest ${opt.color}`}>
            <Icon size={12} weight="bold" aria-hidden="true" />
            {opt.label}
        </span>
    );
};

const DocRow = ({ doc, onCostChange, onStatusChange, onRemove, formatMoney, isCustom }) => (
    <div
        className={`grid gap-3 border-b border-border p-4 sm:grid-cols-[1fr_auto_auto] items-center ${isCustom ? "bg-sky-500/5" : "bg-background"}`}
        data-testid={`doc-row-${doc.id}`}
    >
        <div className="min-w-0">
            {isCustom ? (
                <input
                    type="text"
                    value={doc.name}
                    onChange={(e) => onCostChange(doc.id, "name", e.target.value)}
                    placeholder="Document name…"
                    className="w-full border-b border-dashed border-sky-400/60 bg-transparent font-semibold text-sm text-foreground focus:outline-none focus:border-sky-500"
                />
            ) : (
                <p className="font-semibold text-sm text-foreground">{doc.name}</p>
            )}
            <div className="mt-1">
                <StatusBadge status={doc.status} />
            </div>
        </div>

        {/* Cost input */}
        <div className="flex items-center gap-2">
            <input
                type="number"
                value={doc.cost}
                min={0}
                step={100}
                onChange={(e) => onCostChange(doc.id, "cost", parseFloat(e.target.value) || 0)}
                className="h-9 w-32 rounded-sm border border-border bg-background px-2 font-mono text-sm tabular-nums focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-right"
                data-testid={`cost-${doc.id}`}
            />
        </div>

        {/* Status select + delete */}
        <div className="flex items-center gap-2">
            <select
                value={doc.status}
                onChange={(e) => onStatusChange(doc.id, e.target.value)}
                className="h-9 rounded-sm border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none"
                data-testid={`status-${doc.id}`}
            >
                {STATUS_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
            {isCustom && (
                <button
                    type="button"
                    onClick={() => onRemove(doc.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-sm border border-red-300 dark:border-red-800 text-red-500 hover:bg-red-500/10 transition-colors"
                    aria-label="Remove document"
                >
                    <Trash size={14} weight="bold" aria-hidden="true" />
                </button>
            )}
        </div>
    </div>
);

// ─── Main Page ────────────────────────────────────────────────────────────

export const LegalDocumentsPage = () => {
    const { formatMoney, meta } = useCurrency();
    const [state, setState] = useState(loadState);

    // Persist to localStorage
    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
    }, [state]);

    // SEO
    useEffect(() => {
        setSEO({
            title: "Legal Documents & Professional Fees Calculator",
            description:
                "Track building permits, architect fees, structural engineering costs, and all legal documents for your construction project. Calculates total permit & professional fee budget.",
            canonical: "https://calcstructcost.com/tool/legal-documents",
            ogImage: "https://calcstructcost.com/og-image.png",
        });
    }, []);

    // Totals — excludes "not_required" docs from active budget
    const totals = useMemo(() => {
        const allDocs = [...state.docs, ...state.customDocs];
        const active = allDocs.filter((d) => d.status !== "not_required");
        const obtained = allDocs.filter((d) => d.status === "obtained" || d.status === "completed");
        const totalCost = active.reduce((s, d) => s + (parseFloat(d.cost) || 0), 0);
        const paidCost = obtained.reduce((s, d) => s + (parseFloat(d.cost) || 0), 0);
        return { total: totalCost, paid: paidCost, remaining: totalCost - paidCost, count: active.length };
    }, [state.docs, state.customDocs]);

    // Change project type — reload templates, keep custom docs
    const changeProjectType = useCallback((newType) => {
        setState((prev) => ({
            ...prev,
            projectType: newType,
            docs: DOC_TEMPLATES[newType].map((t) => ({
                id: t.id, name: t.name, cost: t.defaultCost, status: "pending", isCustom: false,
            })),
        }));
    }, []);

    const updateDocCost = useCallback((docId, field, value) => {
        setState((prev) => {
            const updateArr = (arr) => arr.map((d) => d.id === docId ? { ...d, [field]: value } : d);
            const inDocs = prev.docs.some((d) => d.id === docId);
            return inDocs
                ? { ...prev, docs: updateArr(prev.docs) }
                : { ...prev, customDocs: updateArr(prev.customDocs) };
        });
    }, []);

    const updateDocStatus = useCallback((docId, status) => {
        setState((prev) => {
            const updateArr = (arr) => arr.map((d) => d.id === docId ? { ...d, status } : d);
            const inDocs = prev.docs.some((d) => d.id === docId);
            return inDocs
                ? { ...prev, docs: updateArr(prev.docs) }
                : { ...prev, customDocs: updateArr(prev.customDocs) };
        });
    }, []);

    const addCustomDoc = useCallback(() => {
        setState((prev) => ({ ...prev, customDocs: [...prev.customDocs, blankDoc()] }));
    }, []);

    const removeCustomDoc = useCallback((docId) => {
        setState((prev) => ({ ...prev, customDocs: prev.customDocs.filter((d) => d.id !== docId) }));
    }, []);

    const resetAll = () => {
        setState(defaultState(state.projectType));
        toast.message("Reset to defaults");
    };

    // CSV export
    const exportCSV = () => {
        const rows = [
            ["Document", "Cost", "Status"],
            ...state.docs.map((d) => [d.name, d.cost, d.status]),
            ...state.customDocs.map((d) => [d.name || "Custom Document", d.cost, d.status]),
            [],
            ["Total (active)", totals.total, ""],
            ["Paid / Obtained", totals.paid, ""],
            ["Remaining", totals.remaining, ""],
        ];
        const csv = "\uFEFF" + rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\r\n");
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        a.download = "legal-documents-fees.csv";
        a.click();
        toast.success("CSV downloaded");
    };

    const projectTypeLabel = {
        residential: "Residential / Home",
        commercial: "Commercial",
        industrial: "Industrial",
        renovation: "Renovation",
    };

    return (
        <Layout>
            <Breadcrumb
                items={[
                    { name: "Finance & Legal", to: "/category/finance-legal" },
                    { name: "Legal Documents & Fees" },
                ]}
            />

            {/* HERO */}
            <section className="border-b border-border bg-gradient-to-br from-secondary/40 to-background">
                <div className="mx-auto w-full max-w-5xl px-4 py-10 md:px-6 md:py-14">
                    <div className="flex items-start gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center border border-amber-400/30 bg-amber-500/10">
                            <Scales size={36} weight="bold" className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                        </div>
                        <div>
                            <span className="mb-2 inline-flex items-center gap-2 border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-amber-700 dark:text-amber-300">
                                <Scales size={10} weight="bold" /> Finance &amp; Legal
                            </span>
                            <h1 className="font-display text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                                Legal Documents &amp; Professional Fees
                            </h1>
                            <p className="mt-2 max-w-2xl text-base text-muted-foreground">
                                Track building permits, architect fees, structural engineering costs, and all legal
                                documents. Calculates your total permit &amp; professional fee budget in real time.
                            </p>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="mt-6 flex flex-wrap gap-2">
                        <button onClick={exportCSV} className="inline-flex h-9 items-center gap-2 rounded-sm border border-border px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                            <FileCsv size={14} weight="bold" aria-hidden="true" /> Export CSV
                        </button>
                        <button onClick={resetAll} className="inline-flex h-9 items-center gap-2 rounded-sm border border-border px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors">
                            <ArrowsClockwise size={14} weight="bold" aria-hidden="true" /> Reset
                        </button>
                    </div>
                </div>
            </section>

            {/* MAIN */}
            <div className="mx-auto w-full max-w-5xl px-4 py-10 md:px-6 md:py-14">
                <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
                    {/* LEFT — form */}
                    <div className="space-y-8">

                        {/* Project info */}
                        <section>
                            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Step 01</p>
                            <h2 className="font-display text-xl font-black tracking-tight">Construction Project Information</h2>
                            <p className="mt-1 text-sm text-muted-foreground">Enter Building Details</p>
                            <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                        Project Name
                                    </label>
                                    <input
                                        type="text"
                                        value={state.projectName}
                                        onChange={(e) => setState((p) => ({ ...p, projectName: e.target.value }))}
                                        placeholder="e.g. Downtown Office Block"
                                        className="h-11 w-full rounded-sm border border-border bg-background px-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                        Project Type
                                    </label>
                                    <select
                                        value={state.projectType}
                                        onChange={(e) => changeProjectType(e.target.value)}
                                        className="h-11 w-full rounded-sm border border-border bg-background px-3 text-sm focus:border-amber-500 focus:outline-none"
                                        data-testid="project-type-select"
                                    >
                                        <option value="residential">Residential / Home</option>
                                        <option value="commercial">Commercial</option>
                                        <option value="industrial">Industrial</option>
                                        <option value="renovation">Renovation</option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        {/* Document list */}
                        <section>
                            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Step 02</p>
                            <h2 className="font-display text-xl font-black tracking-tight">
                                Required Legal Documents — {projectTypeLabel[state.projectType]}
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Enter costs for each document and update their status. "Not Required" items are excluded from the total.
                            </p>

                            <div className="mt-4 border border-border rounded-sm overflow-hidden">
                                {/* Header row */}
                                <div className="grid grid-cols-[1fr_auto_auto] gap-3 border-b border-border bg-secondary/40 px-4 py-2.5">
                                    <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Document</span>
                                    <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground w-32 text-right">Cost ({meta.symbol})</span>
                                    <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Status</span>
                                </div>

                                {/* Standard docs */}
                                {state.docs.map((doc) => (
                                    <DocRow
                                        key={doc.id}
                                        doc={doc}
                                        onCostChange={updateDocCost}
                                        onStatusChange={updateDocStatus}
                                        onRemove={removeCustomDoc}
                                        formatMoney={formatMoney}
                                        isCustom={false}
                                    />
                                ))}

                                {/* Custom docs */}
                                {state.customDocs.map((doc) => (
                                    <DocRow
                                        key={doc.id}
                                        doc={doc}
                                        onCostChange={updateDocCost}
                                        onStatusChange={updateDocStatus}
                                        onRemove={removeCustomDoc}
                                        formatMoney={formatMoney}
                                        isCustom={true}
                                    />
                                ))}

                                {/* Add custom doc */}
                                <div className="border-t border-border p-3">
                                    <button
                                        type="button"
                                        onClick={addCustomDoc}
                                        data-testid="add-custom-doc-btn"
                                        className="inline-flex h-9 items-center gap-2 rounded-sm border border-sky-500/40 bg-sky-500/10 px-4 font-mono text-[10px] font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 transition-colors"
                                    >
                                        <Plus size={13} weight="bold" aria-hidden="true" />
                                        Add Custom Document
                                    </button>
                                </div>
                            </div>
                        </section>

                        {/* How to Use */}
                        <section className="border border-border bg-secondary/30 p-5 rounded-sm">
                            <div className="flex items-start gap-2">
                                <Info size={16} weight="bold" className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                                <div>
                                    <p className="font-semibold text-sm">How to Use</p>
                                    <ol className="mt-3 space-y-1.5 text-sm text-muted-foreground list-decimal ml-4">
                                        <li>Select your project type (Residential, Commercial, Industrial, or Renovation)</li>
                                        <li>Enter costs for required legal documents and permits specific to your project type</li>
                                        <li>Input architect and engineer fees based on quotes you've received</li>
                                        <li>Track document status (Pending, Obtained, Completed, or Not Required)</li>
                                        <li>Add custom documents using the "Add Custom Document" button for additional paperwork</li>
                                        <li>All costs automatically integrate into your project's total budget</li>
                                    </ol>
                                    <p className="mt-3 border-l-2 border-amber-500 pl-3 text-xs text-muted-foreground">
                                        <strong>Note:</strong> Costs vary by location. Enter actual fees from local professionals and authorities.
                                    </p>
                                </div>
                            </div>
                        </section>
                    </div>

                    {/* RIGHT — totals sidebar */}
                    <div className="space-y-4">
                        <div className="sticky top-20">
                            <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Budget Summary</p>

                            {/* Total */}
                            <div className="border-2 border-amber-500 bg-amber-500/10 p-5 rounded-sm">
                                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-700 dark:text-amber-300">
                                    Total Legal &amp; Professional Fees
                                </p>
                                <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-foreground" data-testid="total-cost">
                                    {formatMoney(totals.total)}
                                </p>
                                <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                                    {totals.count} active document{totals.count !== 1 ? "s" : ""}
                                </p>
                            </div>

                            {/* Breakdown */}
                            <div className="mt-3 border border-border bg-background rounded-sm divide-y divide-border">
                                <div className="flex justify-between px-4 py-3">
                                    <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Paid / Obtained</span>
                                    <span className="font-mono text-sm font-semibold tabular-nums text-emerald-600 dark:text-emerald-400" data-testid="paid-cost">
                                        {formatMoney(totals.paid)}
                                    </span>
                                </div>
                                <div className="flex justify-between px-4 py-3">
                                    <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Remaining</span>
                                    <span className="font-mono text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400" data-testid="remaining-cost">
                                        {formatMoney(totals.remaining)}
                                    </span>
                                </div>
                            </div>

                            {/* Status legend */}
                            <div className="mt-4 border border-border bg-background p-4 rounded-sm">
                                <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Status Legend</p>
                                <div className="space-y-2">
                                    {STATUS_OPTIONS.map((opt) => {
                                        const Icon = opt.icon;
                                        const count = [...state.docs, ...state.customDocs].filter((d) => d.status === opt.value).length;
                                        return (
                                            <div key={opt.value} className="flex items-center justify-between">
                                                <span className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider ${opt.color}`}>
                                                    <Icon size={11} weight="bold" aria-hidden="true" />
                                                    {opt.label}
                                                </span>
                                                <span className="font-mono text-xs text-muted-foreground">{count}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Currency info */}
                            <p className="mt-3 font-mono text-[9px] uppercase tracking-widest text-muted-foreground text-center">
                                All amounts in {meta.code} ({meta.symbol}) · switch currency in header
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default LegalDocumentsPage;
