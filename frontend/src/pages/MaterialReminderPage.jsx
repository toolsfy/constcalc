// CalcStructCost.com — Material Recorder Reminder — /tool/material-reminders
// Schedule reorder reminders + threshold alerts. Browser notifications + localStorage.

import { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { setSEO } from "../lib/seo";
import { toast } from "sonner";
import {
    Plus, Trash, ArrowLeft, Bell, Check, Clock,
    ArrowsClockwise, WarningOctagon, FileCsv,
} from "@phosphor-icons/react";

const STORAGE_KEY = "csc-reminders-v1";
const FIRED_KEY = "csc-reminders-fired-v1";

const blank = () => ({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    material: "",
    currentStock: 0,
    threshold: 0,
    unit: "bags",
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    notes: "",
    completed: false,
    createdAt: new Date().toISOString(),
});

const seed = () => [
    { ...blank(), material: "Cement OPC 53", currentStock: 35, threshold: 50, unit: "bags", dueDate: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10), notes: "Order from UltraTech, 2-day lead time" },
    { ...blank(), material: "TMT 12mm", currentStock: 800, threshold: 500, unit: "kg", dueDate: new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10), notes: "Watch market rates" },
];

export const MaterialReminderPage = () => {
    const [items, setItems] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const p = JSON.parse(raw);
                if (Array.isArray(p)) return p;
            }
        } catch { /* ignore */ }
        return seed();
    });
    const [draft, setDraft] = useState(blank());
    const [permission, setPermission] = useState(typeof Notification !== "undefined" ? Notification.permission : "unsupported");

    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* ignore */ }
    }, [items]);

    useEffect(() => {
        setSEO({
            title: "Material Reorder Reminders — Free Stock Alert Tool",
            description: "Set reorder reminders for site materials with quantity-threshold alerts and due-date browser notifications. Free, no signup, works offline.",
            canonical: "https://calcstructcost.com/tool/material-reminders",
        });
    }, []);

    // Daily check: fire notifications for due / threshold-breached reminders
    const fireDueNotifications = useCallback(() => {
        if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
        let fired = {};
        try { fired = JSON.parse(localStorage.getItem(FIRED_KEY) || "{}"); } catch { /* ignore */ }
        const today = new Date().toISOString().slice(0, 10);

        items.forEach((it) => {
            if (it.completed) return;
            const isDue = it.dueDate && it.dueDate <= today;
            const lowStock = Number(it.currentStock) <= Number(it.threshold);
            if (!isDue && !lowStock) return;
            const key = `${it.id}-${today}`;
            if (fired[key]) return;
            try {
                new Notification(`Reorder reminder: ${it.material}`, {
                    body: `${lowStock ? `Stock ${it.currentStock} ${it.unit} ≤ threshold ${it.threshold}. ` : ""}${isDue ? `Due ${it.dueDate}.` : ""}`,
                    icon: "/favicon.svg",
                    tag: it.id,
                });
                fired[key] = true;
            } catch { /* ignore */ }
        });
        try { localStorage.setItem(FIRED_KEY, JSON.stringify(fired)); } catch { /* ignore */ }
    }, [items]);

    useEffect(() => {
        // Run once on load + every 60 minutes while page is open
        fireDueNotifications();
        const id = setInterval(fireDueNotifications, 60 * 60 * 1000);
        return () => clearInterval(id);
    }, [fireDueNotifications]);

    const requestPermission = async () => {
        if (typeof Notification === "undefined") {
            toast.error("Browser does not support notifications");
            return;
        }
        try {
            const result = await Notification.requestPermission();
            setPermission(result);
            if (result === "granted") {
                toast.success("Notifications enabled");
                fireDueNotifications();
            } else {
                toast.message("Notifications declined — reminders will still appear in this tab");
            }
        } catch {
            toast.error("Could not request permission");
        }
    };

    const addReminder = () => {
        if (!draft.material.trim()) { toast.error("Material name is required"); return; }
        setItems((arr) => [draft, ...arr]);
        setDraft(blank());
        toast.success("Reminder added");
    };

    const toggleComplete = (id) => {
        setItems((arr) => arr.map((it) => it.id === id ? { ...it, completed: !it.completed } : it));
    };

    const removeItem = (id) => {
        if (window.confirm("Delete this reminder?")) {
            setItems((arr) => arr.filter((it) => it.id !== id));
            toast.message("Reminder deleted");
        }
    };

    const resetAll = () => {
        if (window.confirm("Clear all reminders?")) {
            setItems([]);
            try { localStorage.removeItem(FIRED_KEY); } catch { /* ignore */ }
            toast.message("Reminders cleared");
        }
    };

    const exportCsv = () => {
        const rows = [["Material", "Current Stock", "Threshold", "Unit", "Due Date", "Status", "Notes"]];
        items.forEach((it) => rows.push([
            it.material, it.currentStock, it.threshold, it.unit, it.dueDate,
            it.completed ? "Done" : "Active", it.notes,
        ]));
        const escape = (v) => {
            const s = String(v ?? "");
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const csv = "\uFEFF" + rows.map((r) => r.map(escape).join(",")).join("\r\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `reminders-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success("Reminders exported");
    };

    const { active, completed } = useMemo(() => {
        const sorted = [...items].sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || ""));
        return {
            active: sorted.filter((i) => !i.completed),
            completed: sorted.filter((i) => i.completed),
        };
    }, [items]);

    const today = new Date().toISOString().slice(0, 10);
    const statusFor = (it) => {
        const overdue = it.dueDate && it.dueDate < today;
        const dueToday = it.dueDate === today;
        const lowStock = Number(it.currentStock) <= Number(it.threshold);
        if (overdue) return { label: "OVERDUE", cls: "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300" };
        if (dueToday) return { label: "DUE TODAY", cls: "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300" };
        if (lowStock) return { label: "LOW STOCK", cls: "border-orange-500 bg-orange-500/10 text-orange-700 dark:text-orange-300" };
        return { label: "ON TRACK", cls: "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" };
    };

    return (
        <Layout>
            <div className="overflow-x-hidden">
            <Breadcrumb items={[{ name: "Material & Finishing", to: "/category/material" }, { name: "Material Reorder Reminders" }]} />

            {/* HERO */}
            <section className="border-b border-border bg-gradient-to-br from-rose-50/60 to-background dark:from-rose-950/20">
                <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                    <Link to="/category/material" data-testid="back-btn" className="mb-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-amber-600">
                        <ArrowLeft size={12} weight="bold" /> Back
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center border border-rose-300 bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40">
                            <Bell size={32} weight="bold" className="text-rose-700 dark:text-rose-300" />
                        </div>
                        <div>
                            <h1 className="font-display text-3xl font-black leading-tight tracking-tighter sm:text-4xl lg:text-5xl" data-testid="reminder-title">Material Reorder Reminders</h1>
                            <p className="mt-2 text-base text-muted-foreground sm:text-lg">
                                Threshold alerts + due-date browser notifications for your on-site materials.
                            </p>
                        </div>
                    </div>

                    {/* Permission CTA */}
                    {permission !== "granted" && permission !== "unsupported" && (
                        <div className="mt-6 flex flex-wrap items-center gap-3 border border-amber-500/40 bg-amber-500/10 p-4">
                            <WarningOctagon size={18} weight="bold" className="text-amber-700 dark:text-amber-300" />
                            <p className="flex-1 text-sm">
                                <strong>Enable browser notifications</strong> to get system alerts when stock dips below threshold or reminders come due.
                            </p>
                            <button onClick={requestPermission} data-testid="reminder-permission-btn" className="inline-flex h-9 items-center gap-2 rounded-sm bg-amber-500 px-4 font-mono text-xs font-bold uppercase tracking-widest text-slate-900 hover:bg-amber-400">
                                Enable Alerts
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* CREATE REMINDER */}
            <section className="border-b border-border bg-secondary/30">
                <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8">
                    <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Create Reminder</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7" data-testid="reminder-creator">
                        <input value={draft.material} onChange={(e) => setDraft((d) => ({ ...d, material: e.target.value }))} placeholder="Material name *" data-testid="reminder-material" className="h-10 border border-border bg-background px-3 font-mono text-xs focus:border-amber-500 focus:outline-none lg:col-span-2" />
                        <input type="number" value={draft.currentStock} onChange={(e) => setDraft((d) => ({ ...d, currentStock: Number(e.target.value) }))} placeholder="Current stock" data-testid="reminder-current" className="h-10 border border-border bg-background px-3 text-right font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input type="number" value={draft.threshold} onChange={(e) => setDraft((d) => ({ ...d, threshold: Number(e.target.value) }))} placeholder="Threshold" data-testid="reminder-threshold" className="h-10 border border-border bg-background px-3 text-right font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input value={draft.unit} onChange={(e) => setDraft((d) => ({ ...d, unit: e.target.value }))} placeholder="Unit" data-testid="reminder-unit" className="h-10 border border-border bg-background px-3 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <input type="date" value={draft.dueDate} onChange={(e) => setDraft((d) => ({ ...d, dueDate: e.target.value }))} data-testid="reminder-due" className="h-10 border border-border bg-background px-3 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        <button onClick={addReminder} data-testid="reminder-add-btn" className="inline-flex h-10 items-center justify-center gap-2 rounded-sm bg-amber-500 px-4 font-mono text-xs font-bold uppercase tracking-widest text-slate-900 hover:bg-amber-400">
                            <Plus size={14} weight="bold" /> Add
                        </button>
                        <textarea value={draft.notes} onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))} placeholder="Optional notes — supplier, lead time, contact…" data-testid="reminder-notes" rows={2} className="border border-border bg-background px-3 py-2 font-mono text-xs focus:border-amber-500 focus:outline-none lg:col-span-7" />
                    </div>
                </div>
            </section>

            {/* TOOLBAR */}
            <section className="border-b border-border">
                <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-4 py-3 md:px-6">
                    <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                        {active.length} active · {completed.length} done
                    </span>
                    <span className="ml-auto" />
                    <button onClick={exportCsv} disabled={items.length === 0} data-testid="reminder-csv-btn" className="inline-flex h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 disabled:opacity-40">
                        <FileCsv size={13} weight="bold" /> Export CSV
                    </button>
                    <button onClick={resetAll} disabled={items.length === 0} data-testid="reminder-reset-btn" className="inline-flex h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-rose-400 hover:text-rose-600 disabled:opacity-40">
                        <ArrowsClockwise size={13} weight="bold" /> Clear All
                    </button>
                </div>
            </section>

            {/* ACTIVE LIST */}
            <section className="mx-auto w-full max-w-7xl px-4 py-8 md:px-6 md:py-10">
                <h2 className="mb-4 font-display text-xl font-black tracking-tight">Active Reminders</h2>
                {active.length === 0 ? (
                    <div className="border border-dashed border-border bg-secondary/30 p-12 text-center">
                        <Clock size={32} weight="bold" className="mx-auto text-muted-foreground" />
                        <p className="mt-3 font-display text-lg font-bold">No active reminders</p>
                        <p className="mt-1 text-sm text-muted-foreground">Add one above to get notified when stock dips or due-date arrives.</p>
                    </div>
                ) : (
                    <div className="grid gap-3 lg:grid-cols-2" data-testid="reminder-active-list">
                        {active.map((it) => {
                            const status = statusFor(it);
                            return (
                                <div key={it.id} className="flex items-start gap-4 border border-border bg-card p-4" data-testid={`reminder-card-${it.id}`}>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className={`inline-flex border px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest ${status.cls}`}>{status.label}</span>
                                            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Due {it.dueDate}</span>
                                        </div>
                                        <h3 className="mt-2 font-display text-base font-bold tracking-tight">{it.material}</h3>
                                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                                            Stock <span className="font-semibold text-foreground tabular-nums">{Number(it.currentStock).toLocaleString("en-IN")} {it.unit}</span> · threshold <span className="font-semibold text-foreground tabular-nums">{Number(it.threshold).toLocaleString("en-IN")} {it.unit}</span>
                                        </p>
                                        {it.notes && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{it.notes}</p>}
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <button onClick={() => toggleComplete(it.id)} aria-label="Mark done" data-testid={`reminder-complete-${it.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500 hover:text-slate-900 dark:text-emerald-300">
                                            <Check size={14} weight="bold" />
                                        </button>
                                        <button onClick={() => removeItem(it.id)} aria-label="Delete" data-testid={`reminder-delete-${it.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border hover:border-rose-400 hover:text-rose-600">
                                            <Trash size={14} weight="bold" />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* COMPLETED */}
                {completed.length > 0 && (
                    <>
                        <h2 className="mb-4 mt-12 font-display text-xl font-black tracking-tight text-muted-foreground">Completed</h2>
                        <div className="grid gap-3 lg:grid-cols-2" data-testid="reminder-completed-list">
                            {completed.map((it) => (
                                <div key={it.id} className="flex items-start gap-4 border border-border bg-secondary/30 p-4 opacity-80" data-testid={`reminder-completed-${it.id}`}>
                                    <div className="flex-1 min-w-0">
                                        <span className="inline-flex border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-emerald-700 dark:text-emerald-300">DONE</span>
                                        <h3 className="mt-2 font-display text-base font-bold tracking-tight line-through">{it.material}</h3>
                                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                                            {Number(it.currentStock)} {it.unit} · was due {it.dueDate}
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-2">
                                        <button onClick={() => toggleComplete(it.id)} aria-label="Reopen" className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border hover:border-amber-500 hover:text-amber-600">
                                            <ArrowsClockwise size={14} weight="bold" />
                                        </button>
                                        <button onClick={() => removeItem(it.id)} aria-label="Delete" className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-border hover:border-rose-400 hover:text-rose-600">
                                            <Trash size={14} weight="bold" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </section>

            {/* SEO content */}
            <section className="border-t border-border bg-secondary/30">
                <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-12 md:grid-cols-2 md:px-6 md:py-16">
                    <div>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">How it works</p>
                        <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Threshold + due-date alerts in your browser</h2>
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                            Add a material with its current stock and the threshold below which you want to reorder. Add a due date for the reorder. Once browser notifications are enabled, you'll get a system alert when the threshold is breached or the due date arrives — even if this tab is in the background.
                        </p>
                    </div>
                    <div>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">FAQ</p>
                        <div className="mt-4 space-y-3">
                            {[
                                ["Are reminders saved across reloads?", "Yes — they're saved in your browser's localStorage. Closing the tab keeps them; clearing browser data removes them."],
                                ["Do I get notifications when the tab is closed?", "Only while the tab is open. For background notifications, install our (coming-soon) PWA app."],
                                ["Can I share reminders with my team?", "Export to CSV and share via email or WhatsApp. Cloud sync is on the roadmap."],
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

export default MaterialReminderPage;
