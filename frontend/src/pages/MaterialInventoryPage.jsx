// CalcStructCost.com — Daily Material Inventory — /tool/material-inventory
// On-site material register: add/edit/delete, search, sort, CSV/XLS export, total summary.
// All data is stored in browser localStorage — no signup, no server upload.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { useCurrency } from "../lib/i18n/CurrencyProvider";
import { setSEO } from "../lib/seo";
import { toast } from "sonner";
import {
    Plus, Trash, Pencil, ArrowLeft, MagnifyingGlass, FileCsv, FileXls,
    Notebook, ArrowsClockwise, Check, X, ArrowDown, ArrowUp,
} from "@phosphor-icons/react";

const STORAGE_KEY = "csc-inventory-v1";

const blank = () => ({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    name: "",
    category: "Cement",
    qty: 0,
    unit: "bags",
    rate: 0,
    supplier: "",
    date: new Date().toISOString().slice(0, 10),
    notes: "",
});

const seedItems = () => [
    { ...blank(), name: "Cement OPC 53 Grade", category: "Cement", qty: 200, unit: "bags", rate: 380, supplier: "UltraTech" },
    { ...blank(), name: "M-Sand Plaster Grade", category: "Sand", qty: 12, unit: "m³", rate: 1800, supplier: "Local Quarry" },
    { ...blank(), name: "TMT Bar 12mm Fe500", category: "Steel", qty: 1500, unit: "kg", rate: 65, supplier: "Tata Tiscon" },
    { ...blank(), name: "Vitrified Tile 600×1200", category: "Tile", qty: 80, unit: "boxes", rate: 1450, supplier: "Kajaria" },
];

const CATEGORIES = ["Cement", "Sand", "Aggregate", "Steel", "Brick", "Block", "Tile", "Paint", "Wood", "Plumbing", "Electrical", "Other"];

export const MaterialInventoryPage = () => {
    const { formatMoney, currency } = useCurrency();
    const [items, setItems] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) return parsed;
            }
        } catch { /* ignore */ }
        return seedItems();
    });
    const [search, setSearch] = useState("");
    const [filterCat, setFilterCat] = useState("all");
    const [sortBy, setSortBy] = useState({ key: "date", dir: "desc" });
    const [editingId, setEditingId] = useState(null);
    const [draft, setDraft] = useState(null);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
    }, [items]);

    useEffect(() => {
        setSEO({
            title: "Daily Material Inventory — Site Material Register",
            description: "Track on-site construction materials — add, edit, search and export. Saved to your browser, free, no signup required.",
            canonical: "https://calcstructcost.com/tool/material-inventory",
        });
    }, []);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        let out = items.filter((it) => {
            if (filterCat !== "all" && it.category !== filterCat) return false;
            if (!q) return true;
            return [it.name, it.supplier, it.notes, it.unit, it.category].some((f) => String(f || "").toLowerCase().includes(q));
        });
        out = [...out].sort((a, b) => {
            const av = a[sortBy.key] ?? "";
            const bv = b[sortBy.key] ?? "";
            const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
            return sortBy.dir === "asc" ? cmp : -cmp;
        });
        return out;
    }, [items, search, filterCat, sortBy]);

    const summary = useMemo(() => {
        const totalValue = items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
        return {
            totalItems: items.length,
            totalQty: items.reduce((s, it) => s + (Number(it.qty) || 0), 0),
            totalValue,
            uniqueCategories: new Set(items.map((i) => i.category)).size,
            uniqueSuppliers: new Set(items.map((i) => i.supplier).filter(Boolean)).size,
        };
    }, [items]);

    const startAdd = () => { setDraft(blank()); setAdding(true); setEditingId(null); };
    const startEdit = (it) => { setDraft({ ...it }); setEditingId(it.id); setAdding(false); };
    const cancelEdit = () => { setDraft(null); setEditingId(null); setAdding(false); };

    const saveDraft = () => {
        if (!draft) return;
        if (!draft.name.trim()) { toast.error("Material name is required"); return; }
        if (adding) {
            setItems((arr) => [draft, ...arr]);
            toast.success("Material added");
        } else {
            setItems((arr) => arr.map((it) => (it.id === draft.id ? draft : it)));
            toast.success("Material updated");
        }
        cancelEdit();
    };

    const removeItem = (id) => {
        if (window.confirm("Delete this entry?")) {
            setItems((arr) => arr.filter((it) => it.id !== id));
            toast.message("Deleted");
        }
    };

    const resetAll = () => {
        if (window.confirm("Clear all inventory items? This cannot be undone.")) {
            setItems([]);
            toast.message("Inventory cleared");
        }
    };

    const exportCsv = (filename, mime) => {
        const rows = [];
        rows.push(["#", "Material", "Category", "Qty", "Unit", "Rate", "Total", "Supplier", "Date", "Notes"]);
        filtered.forEach((it, i) => rows.push([
            i + 1, it.name, it.category, it.qty, it.unit, it.rate,
            (Number(it.qty) || 0) * (Number(it.rate) || 0),
            it.supplier, it.date, it.notes,
        ]));
        rows.push([]);
        rows.push(["Total Items", summary.totalItems, "", "", "", "", summary.totalValue.toFixed(2)]);
        const escape = (v) => {
            const s = String(v ?? "");
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const csv = "\uFEFF" + rows.map((r) => r.map(escape).join(",")).join("\r\n");
        const blob = new Blob([csv], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        toast.success(`Exported ${filename}`);
    };

    const onSort = (key) => {
        setSortBy((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }));
    };

    const SortHeader = ({ k, label, className = "" }) => (
        <th className={`px-3 py-2 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground ${className}`}>
            <button onClick={() => onSort(k)} className="inline-flex items-center gap-1 hover:text-amber-600">
                {label}
                {sortBy.key === k && (sortBy.dir === "asc" ? <ArrowUp size={10} weight="bold" /> : <ArrowDown size={10} weight="bold" />)}
            </button>
        </th>
    );

    return (
        <Layout>
            <div className="overflow-x-hidden">
            <Breadcrumb items={[{ name: "Material & Finishing", to: "/category/material" }, { name: "Daily Material Inventory" }]} />

            {/* HERO */}
            <section className="border-b border-border bg-gradient-to-br from-rose-50/60 to-background dark:from-rose-950/20">
                <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                    <Link to="/category/material" data-testid="back-btn" className="mb-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-amber-600">
                        <ArrowLeft size={12} weight="bold" /> Back
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center border border-rose-300 bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40">
                            <Notebook size={32} weight="bold" className="text-rose-700 dark:text-rose-300" />
                        </div>
                        <div>
                            <h1 className="font-display text-3xl font-black leading-tight tracking-tighter sm:text-4xl lg:text-5xl" data-testid="inventory-title">Daily Material Inventory</h1>
                            <p className="mt-2 text-base text-muted-foreground sm:text-lg">
                                On-site material register — add, edit, search & export. Saved locally, no signup.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* SUMMARY */}
            <section className="border-b border-border bg-background">
                <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-3 px-4 py-6 sm:grid-cols-4 md:px-6" data-testid="inventory-summary">
                    {[
                        { label: "Total Items", value: summary.totalItems, unit: "" },
                        { label: "Total Quantity", value: summary.totalQty.toLocaleString("en-IN", { maximumFractionDigits: 2 }), unit: "" },
                        { label: "Total Value", value: formatMoney(summary.totalValue), unit: "" },
                        { label: "Suppliers Tracked", value: summary.uniqueSuppliers, unit: "" },
                    ].map((s, i) => (
                        <div key={i} className="border border-border bg-card p-4" data-testid={`summary-card-${i}`}>
                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{s.label}</p>
                            <p className="mt-1 font-display text-xl font-black tracking-tight tabular-nums">{s.value}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* TOOLBAR */}
            <section className="border-b border-border bg-secondary/30">
                <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-4 py-3 md:px-6">
                    <div className="relative flex-1 min-w-[200px] max-w-md">
                        <MagnifyingGlass size={14} weight="bold" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search material, supplier, notes…" data-testid="inventory-search" className="h-10 w-full border border-border bg-background pl-9 pr-3 font-mono text-xs focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                    </div>
                    <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} data-testid="inventory-filter-category" className="h-10 border border-border bg-background px-3 font-mono text-xs focus:border-amber-500 focus:outline-none">
                        <option value="all">All categories</option>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button onClick={startAdd} data-testid="inventory-add-btn" className="inline-flex h-10 items-center gap-2 rounded-sm bg-amber-500 px-4 font-mono text-xs font-bold uppercase tracking-widest text-slate-900 hover:bg-amber-400">
                        <Plus size={14} weight="bold" /> Add Material
                    </button>
                    <button onClick={() => exportCsv(`inventory-${new Date().toISOString().slice(0, 10)}.csv`, "text/csv;charset=utf-8")} data-testid="inventory-csv-btn" className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600">
                        <FileCsv size={14} weight="bold" /> .csv
                    </button>
                    <button onClick={() => exportCsv(`inventory-${new Date().toISOString().slice(0, 10)}.xls`, "application/vnd.ms-excel;charset=utf-8")} data-testid="inventory-xls-btn" className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600">
                        <FileXls size={14} weight="bold" /> .xls
                    </button>
                    <button onClick={resetAll} disabled={items.length === 0} data-testid="inventory-reset-btn" className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-rose-400 hover:text-rose-600 disabled:opacity-40">
                        <ArrowsClockwise size={14} weight="bold" /> Reset
                    </button>
                </div>
            </section>

            {/* DRAFT EDITOR */}
            {draft && (
                <section className="border-b border-amber-500/40 bg-amber-500/5">
                    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-2 md:grid-cols-4 md:px-6 lg:grid-cols-6" data-testid="inventory-editor">
                        <input value={draft.name} onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))} placeholder="Material name *" data-testid="editor-name" className="h-9 border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none lg:col-span-2" />
                        <select value={draft.category} onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value }))} data-testid="editor-category" className="h-9 border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none">
                            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <input type="number" value={draft.qty} onChange={(e) = inputMode="decimal"> setDraft((d) => ({ ...d, qty: Number(e.target.value) }))} placeholder="Qty" data-testid="editor-qty" className="h-9 border border-border bg-background px-2 text-right font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input value={draft.unit} onChange={(e) => setDraft((d) => ({ ...d, unit: e.target.value }))} placeholder="Unit" data-testid="editor-unit" className="h-9 border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input type="number" value={draft.rate} onChange={(e) = inputMode="decimal"> setDraft((d) => ({ ...d, rate: Number(e.target.value) }))} placeholder="Rate" data-testid="editor-rate" className="h-9 border border-border bg-background px-2 text-right font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input value={draft.supplier} onChange={(e) => setDraft((d) => ({ ...d, supplier: e.target.value }))} placeholder="Supplier" data-testid="editor-supplier" className="h-9 border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input type="date" value={draft.date} onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value }))} data-testid="editor-date" className="h-9 border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} placeholder="Notes (optional)" data-testid="editor-notes" className="h-9 border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none lg:col-span-2" />
                        <div className="flex gap-2">
                            <button onClick={saveDraft} data-testid="editor-save" className="inline-flex h-9 items-center gap-1 rounded-sm bg-emerald-500 px-3 font-mono text-xs font-bold uppercase tracking-widest text-slate-900 hover:bg-emerald-400">
                                <Check size={12} weight="bold" /> {adding ? "Add" : "Save"}
                            </button>
                            <button onClick={cancelEdit} data-testid="editor-cancel" className="inline-flex h-9 items-center gap-1 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-rose-400 hover:text-rose-600">
                                <X size={12} weight="bold" /> Cancel
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* TABLE */}
            <section className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-10" data-testid="inventory-table-wrap">
                {filtered.length === 0 ? (
                    <div className="border border-dashed border-border bg-secondary/30 p-12 text-center">
                        <Notebook size={32} weight="bold" className="mx-auto text-muted-foreground" />
                        <p className="mt-3 font-display text-lg font-bold">No materials yet</p>
                        <p className="mt-1 text-sm text-muted-foreground">Click <strong>Add Material</strong> to start tracking your site inventory.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto border border-border bg-card">
                        <table className="w-full border-collapse" data-testid="inventory-table">
                            <thead className="border-b border-border bg-secondary/40">
                                <tr>
                                    <th className="w-10 px-3 py-2 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">#</th>
                                    <SortHeader k="name" label="Material" />
                                    <SortHeader k="category" label="Category" />
                                    <SortHeader k="qty" label="Qty" className="text-right" />
                                    <th className="px-3 py-2 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Unit</th>
                                    <SortHeader k="rate" label="Rate" className="text-right" />
                                    <th className="px-3 py-2 text-right font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Total ({currency})</th>
                                    <SortHeader k="supplier" label="Supplier" />
                                    <SortHeader k="date" label="Date" />
                                    <th className="w-20 px-3 py-2" />
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((it, i) => {
                                    const total = (Number(it.qty) || 0) * (Number(it.rate) || 0);
                                    return (
                                        <tr key={it.id} className="border-b border-border hover:bg-secondary/30" data-testid={`inventory-row-${it.id}`}>
                                            <td className="px-3 py-2 text-center font-mono text-xs text-muted-foreground">{i + 1}</td>
                                            <td className="px-3 py-2">
                                                <p className="font-semibold">{it.name}</p>
                                                {it.notes && <p className="mt-0.5 text-xs text-muted-foreground">{it.notes}</p>}
                                            </td>
                                            <td className="px-3 py-2"><span className="inline-flex border border-border bg-secondary/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest">{it.category}</span></td>
                                            <td className="px-3 py-2 text-right font-mono text-sm tabular-nums">{Number(it.qty).toLocaleString("en-IN")}</td>
                                            <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{it.unit}</td>
                                            <td className="px-3 py-2 text-right font-mono text-sm tabular-nums">{formatMoney(it.rate)}</td>
                                            <td className="px-3 py-2 text-right font-mono text-sm font-semibold tabular-nums">{formatMoney(total)}</td>
                                            <td className="px-3 py-2 text-xs text-muted-foreground">{it.supplier}</td>
                                            <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{it.date}</td>
                                            <td className="px-3 py-2 text-right">
                                                <div className="flex justify-end gap-1">
                                                    <button onClick={() => startEdit(it)} aria-label="Edit" data-testid={`row-edit-${it.id}`} className="inline-flex h-7 w-7 items-center justify-center rounded-sm hover:bg-amber-500/20 hover:text-amber-600">
                                                        <Pencil size={13} weight="bold" />
                                                    </button>
                                                    <button onClick={() => removeItem(it.id)} aria-label="Delete" data-testid={`row-delete-${it.id}`} className="inline-flex h-7 w-7 items-center justify-center rounded-sm hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30">
                                                        <Trash size={13} weight="bold" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* SEO content */}
            <section className="border-t border-border bg-secondary/30">
                <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-12 md:grid-cols-2 md:px-6 md:py-16">
                    <div>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Why use it</p>
                        <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">A site material register that fits in your pocket</h2>
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                            Most site engineers track materials on paper or in WhatsApp groups — and lose data the moment a supervisor changes. CalcStructCost Daily Material Inventory is a free, offline-first register: add a row, search live, sort columns, export to CSV/Excel, and export a copy to your client at the end of every week.
                        </p>
                    </div>
                    <div>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">FAQ</p>
                        <div className="mt-4 space-y-3">
                            {[
                                ["Where is my data stored?", "Locally in your browser — never uploaded. Bookmark this page on your site phone and revisit any time."],
                                ["Will I lose data if I switch devices?", "Yes — localStorage is per-device. Export to CSV regularly and keep a copy in cloud storage."],
                                ["Can I track outgoing material too?", "Yes — use the Notes field to mark 'Issued to: <work>' or add a negative-quantity row for issuances."],
                            ].map(([q, a], i) => (
                                <details key={i} className="border border-border bg-background p-4">
                                    <summary className="cursor-pointer font-display text-sm font-bold tracking-tight">{q}</summary>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a}</p>
                                </details>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
            </div>
        </Layout>
    );
};

export default MaterialInventoryPage;
