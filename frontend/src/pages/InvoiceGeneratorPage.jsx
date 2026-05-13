// CalcStructCost.com — Invoice Generator (SaaS-grade) — /tool/invoice-generator
// • Dynamic line items with qty × rate auto-totalling
// • Logo upload (data-URL, persisted)
// • Company + client details
// • Tax/GST + discount support
// • Auto-generated invoice number
// • Currency switcher driven by global CurrencyProvider (?currency= URL works)
// • Branded PDF export (jsPDF + autotable), CSV, XLS (Excel-compatible CSV), print
// • Auto-saved to localStorage so reload preserves work

import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
// jsPDF is dynamically imported inside exportPdf() — not in this file's static imports
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { useCurrency } from "../lib/i18n/CurrencyProvider";
import { setSEO } from "../lib/seo";
import { toast } from "sonner";
import {
    Plus, Trash, ArrowLeft, Printer, FilePdf, FileCsv,
    FileXls, ArrowsClockwise, Receipt, ImageSquare, X,
} from "@phosphor-icons/react";

const STORAGE_KEY = "csc-invoice-v1";

const newInvoiceNumber = () => {
    const d = new Date();
    const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
    const rnd = Math.floor(Math.random() * 9000 + 1000);
    return `INV-${ymd}-${rnd}`;
};

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
};

const blankItem = () => ({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    description: "",
    qty: 1,
    unit: "nos",
    rate: 0,
});

const defaultState = () => ({
    logo: null,
    invoiceNumber: newInvoiceNumber(),
    issueDate: today(),
    dueDate: addDays(15),
    company: { name: "Your Company Name", address: "Address line 1\nAddress line 2", gstin: "", phone: "", email: "" },
    client: { name: "Client Name", address: "Client Address", gstin: "" },
    items: [
        { ...blankItem(), description: "Construction supervision (June 2026)", qty: 30, unit: "days", rate: 2500 },
        { ...blankItem(), description: "Material — cement OPC 53", qty: 50, unit: "bags", rate: 380 },
    ],
    taxPct: 18,
    discountPct: 0,
    notes: "Thank you for your business. Payment due within 15 days of invoice date.",
});

const useInvoiceState = () => {
    const [state, setState] = useState(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) return { ...defaultState(), ...JSON.parse(raw) };
        } catch { /* ignore */ }
        return defaultState();
    });

    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
    }, [state]);

    return [state, setState];
};

const fmt = (v) => Number.isFinite(v) ? v.toLocaleString("en-IN", { maximumFractionDigits: 2 }) : "0";

export const InvoiceGeneratorPage = () => {
    const [inv, setInv] = useInvoiceState();
    const { currency, formatMoney, meta } = useCurrency();
    const fileRef = useRef(null);

    useEffect(() => {
        setSEO({
            title: "Invoice Generator — Free SaaS Invoicing",
            description: "Create, customize and download branded invoices with logo, GST, multi-currency and PDF/Excel export. Saved to browser. No signup.",
            canonical: "https://calcstructcost.com/tool/invoice-generator",
        });
    }, []);

    const totals = useMemo(() => {
        const sub = inv.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.rate) || 0), 0);
        const disc = sub * ((Number(inv.discountPct) || 0) / 100);
        const taxable = sub - disc;
        const tax = taxable * ((Number(inv.taxPct) || 0) / 100);
        const grand = taxable + tax;
        return { sub, disc, taxable, tax, grand };
    }, [inv.items, inv.discountPct, inv.taxPct]);

    const updateItem = (idx, field, val) => {
        setInv((s) => {
            const items = s.items.slice();
            items[idx] = { ...items[idx], [field]: field === "qty" || field === "rate" ? Number(val) : val };
            return { ...s, items };
        });
    };

    const addItem = () => setInv((s) => ({ ...s, items: [...s.items, blankItem()] }));
    const removeItem = (idx) => setInv((s) => ({ ...s, items: s.items.filter((_, i) => i !== idx) }));

    const reset = () => {
        if (window.confirm("Reset all fields? Current invoice will be cleared.")) {
            setInv(defaultState());
            toast.success("Reset to a fresh invoice");
        }
    };

    const handleLogoUpload = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (file.size > 1024 * 1024) {
            toast.error("Logo too large — keep under 1 MB");
            return;
        }
        const reader = new FileReader();
        reader.onload = () => setInv((s) => ({ ...s, logo: reader.result }));
        reader.readAsDataURL(file);
    };

    const removeLogo = () => setInv((s) => ({ ...s, logo: null }));

    // ---------- Exports ---------- //
    const buildCsv = () => {
        const rows = [];
        rows.push(["INVOICE", inv.invoiceNumber]);
        rows.push(["Issue Date", inv.issueDate]);
        rows.push(["Due Date", inv.dueDate]);
        rows.push([]);
        rows.push(["From", inv.company.name]);
        rows.push(["", inv.company.address.replace(/\n/g, " · ")]);
        if (inv.company.gstin) rows.push(["GSTIN", inv.company.gstin]);
        rows.push([]);
        rows.push(["To", inv.client.name]);
        rows.push(["", inv.client.address]);
        if (inv.client.gstin) rows.push(["GSTIN", inv.client.gstin]);
        rows.push([]);
        rows.push(["#", "Description", "Qty", "Unit", `Rate (${currency})`, `Amount (${currency})`]);
        inv.items.forEach((it, i) => rows.push([i + 1, it.description, it.qty, it.unit, it.rate, (Number(it.qty) || 0) * (Number(it.rate) || 0)]));
        rows.push([]);
        rows.push(["Subtotal", "", "", "", "", totals.sub.toFixed(2)]);
        if (totals.disc > 0) rows.push(["Discount", `${inv.discountPct}%`, "", "", "", -totals.disc.toFixed(2)]);
        if (totals.tax > 0) rows.push(["Tax / GST", `${inv.taxPct}%`, "", "", "", totals.tax.toFixed(2)]);
        rows.push(["Grand Total", "", "", "", "", totals.grand.toFixed(2)]);

        const escape = (v) => {
            const s = String(v ?? "");
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        return "\uFEFF" + rows.map((r) => r.map(escape).join(",")).join("\r\n");
    };

    const downloadFile = (blob, filename) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    };

    const exportCsv = () => {
        downloadFile(new Blob([buildCsv()], { type: "text/csv;charset=utf-8" }), `${inv.invoiceNumber}.csv`);
        toast.success("Invoice CSV downloaded");
    };

    const exportXls = () => {
        // Excel reads CSV with .xls extension and ms-excel mime natively
        downloadFile(new Blob([buildCsv()], { type: "application/vnd.ms-excel;charset=utf-8" }), `${inv.invoiceNumber}.xls`);
        toast.success("Excel file downloaded");
    };

    const exportPdf = async () => {
        try {
            // Dynamic import — only fetches 325KB jsPDF when user clicks PDF button
            const [{ jsPDF }, { default: autoTable }] = await Promise.all([
                import("jspdf"),
                import("jspdf-autotable"),
            ]);
            const doc = new jsPDF({ unit: "mm", format: "a4" });
            const w = doc.internal.pageSize.getWidth();
            const left = 14, right = 14;

            // Top amber bar
            doc.setFillColor(245, 158, 11);
            doc.rect(0, 0, w, 4, "F");

            // Logo
            if (inv.logo) {
                try { doc.addImage(inv.logo, "PNG", left, 10, 22, 22); }
                catch { /* invalid image — skip */ }
            } else {
                doc.setFillColor(245, 158, 11);
                doc.rect(left, 12, 14, 14, "F");
                doc.setFont("helvetica", "bold");
                doc.setTextColor(15, 23, 42);
                doc.setFontSize(11);
                doc.text("CC", left + 7, 21, { align: "center" });
            }

            doc.setFont("helvetica", "bold");
            doc.setFontSize(22);
            doc.setTextColor(15, 23, 42);
            doc.text("INVOICE", w - right, 18, { align: "right" });

            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(71, 85, 105);
            doc.text(`#${inv.invoiceNumber}`, w - right, 24, { align: "right" });
            doc.text(`Issued: ${inv.issueDate}`, w - right, 28, { align: "right" });
            doc.text(`Due: ${inv.dueDate}`, w - right, 32, { align: "right" });

            // From / To
            let y = 42;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(8);
            doc.setTextColor(148, 163, 184);
            doc.text("FROM", left, y);
            doc.text("BILL TO", w / 2 + 4, y);
            y += 5;
            doc.setFont("helvetica", "bold");
            doc.setFontSize(11);
            doc.setTextColor(15, 23, 42);
            doc.text(inv.company.name, left, y);
            doc.text(inv.client.name, w / 2 + 4, y);
            y += 5;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(71, 85, 105);
            const fromLines = doc.splitTextToSize(inv.company.address || "", w / 2 - left - 4);
            const toLines = doc.splitTextToSize(inv.client.address || "", w / 2 - right - 4);
            doc.text(fromLines, left, y);
            doc.text(toLines, w / 2 + 4, y);
            const blockH = Math.max(fromLines.length, toLines.length) * 4 + 4;
            y += blockH;
            if (inv.company.gstin) doc.text(`GSTIN: ${inv.company.gstin}`, left, y);
            if (inv.client.gstin) doc.text(`GSTIN: ${inv.client.gstin}`, w / 2 + 4, y);
            y += 8;

            // Items table
            const moneyFmt = (n) => formatMoney(n);
            autoTable(doc, {
                startY: y,
                head: [["#", "Description", "Qty", "Unit", "Rate", "Amount"]],
                body: inv.items.map((it, i) => [
                    i + 1,
                    it.description,
                    it.qty,
                    it.unit,
                    moneyFmt(Number(it.rate) || 0),
                    moneyFmt((Number(it.qty) || 0) * (Number(it.rate) || 0)),
                ]),
                styles: { font: "helvetica", fontSize: 9, cellPadding: 2.5, lineColor: [226, 232, 240], lineWidth: 0.2 },
                headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: "bold", fontSize: 8.5 },
                alternateRowStyles: { fillColor: [248, 250, 252] },
                margin: { left, right },
                columnStyles: {
                    0: { halign: "center", cellWidth: 8 },
                    2: { halign: "right" },
                    4: { halign: "right" },
                    5: { halign: "right", fontStyle: "bold" },
                },
            });
            y = doc.lastAutoTable.finalY + 4;

            // Totals box (right-aligned)
            const totalsX = w - right - 70;
            const drawTotalRow = (label, value, bold = false) => {
                doc.setFont("helvetica", bold ? "bold" : "normal");
                doc.setFontSize(bold ? 11 : 9);
                doc.setTextColor(bold ? 15 : 71, bold ? 23 : 85, bold ? 42 : 105);
                doc.text(label, totalsX, y);
                doc.text(value, w - right, y, { align: "right" });
                y += bold ? 7 : 5;
            };
            drawTotalRow("Subtotal", moneyFmt(totals.sub));
            if (totals.disc > 0) drawTotalRow(`Discount (${inv.discountPct}%)`, "-" + moneyFmt(totals.disc));
            if (totals.tax > 0) drawTotalRow(`Tax / GST (${inv.taxPct}%)`, moneyFmt(totals.tax));
            // Highlight grand total
            doc.setFillColor(254, 243, 199);
            doc.rect(totalsX - 2, y - 4, w - right - totalsX + 2, 9, "F");
            drawTotalRow("Grand Total", moneyFmt(totals.grand), true);

            // Notes
            if (inv.notes) {
                y += 6;
                doc.setFont("helvetica", "bold");
                doc.setFontSize(9);
                doc.setTextColor(15, 23, 42);
                doc.text("Notes", left, y);
                y += 4;
                doc.setFont("helvetica", "normal");
                doc.setFontSize(9);
                doc.setTextColor(71, 85, 105);
                const notes = doc.splitTextToSize(inv.notes, w - left - right);
                doc.text(notes, left, y);
            }

            // Footer
            const h = doc.internal.pageSize.getHeight();
            doc.setDrawColor(226, 232, 240);
            doc.line(left, h - 14, w - right, h - 14);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(7.5);
            doc.setTextColor(148, 163, 184);
            doc.text("Generated with calcstructcost.com — free invoice generator", left, h - 8);
            doc.text(new Date().toLocaleString(), w - right, h - 8, { align: "right" });

            doc.save(`${inv.invoiceNumber}.pdf`);
            toast.success("PDF downloaded");
        } catch (e) {
            console.error(e);
            toast.error("Could not generate PDF");
        }
    };

    return (
        <Layout>
            <div className="overflow-x-hidden">
            <Breadcrumb items={[{ name: "Construction Finance & Legal", to: "/category/finance-legal" }, { name: "Invoice Generator" }]} />

            {/* HERO */}
            <section className="border-b border-border bg-gradient-to-br from-emerald-50/60 to-background dark:from-emerald-950/20">
                <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                    <Link to="/category/finance-legal" data-testid="back-btn" className="mb-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400">
                        <ArrowLeft size={12} weight="bold" /> Back
                    </Link>
                    <div className="flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center border border-emerald-300 bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/40">
                            <Receipt size={32} weight="bold" className="text-emerald-700 dark:text-emerald-300" />
                        </div>
                        <div>
                            <h1 className="font-display text-3xl font-black leading-tight tracking-tighter sm:text-4xl lg:text-5xl" data-testid="invoice-title">
                                Free Invoice Generator
                            </h1>
                            <p className="mt-2 text-base text-muted-foreground sm:text-lg">
                                SaaS-grade invoicing — logo, GST, multi-currency, PDF & Excel export. Saved to your browser.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* TOOLBAR */}
            <section className="sticky top-16 z-40 border-b border-border bg-background/95 backdrop-blur">
                <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-2 px-4 py-3 md:px-6">
                    <button onClick={() => window.print()} data-testid="invoice-print-btn" className="inline-flex h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 transition-colors">
                        <Printer size={13} weight="bold" /> Print
                    </button>
                    <button onClick={exportPdf} data-testid="invoice-pdf-btn" className="inline-flex h-9 items-center gap-2 rounded-sm bg-amber-500 px-4 font-mono text-xs font-bold uppercase tracking-widest text-slate-900 hover:bg-amber-400 transition-colors">
                        <FilePdf size={13} weight="bold" /> Download PDF
                    </button>
                    <button onClick={exportCsv} data-testid="invoice-csv-btn" className="inline-flex h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 transition-colors">
                        <FileCsv size={13} weight="bold" /> .csv
                    </button>
                    <button onClick={exportXls} data-testid="invoice-xls-btn" className="inline-flex h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 transition-colors">
                        <FileXls size={13} weight="bold" /> .xls
                    </button>
                    <button onClick={reset} data-testid="invoice-reset-btn" className="inline-flex h-9 items-center gap-2 rounded-sm border border-border bg-background px-3 font-mono text-xs font-semibold uppercase tracking-widest hover:border-rose-400 hover:text-rose-600 transition-colors">
                        <ArrowsClockwise size={13} weight="bold" /> Reset
                    </button>
                    <span className="ml-auto font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
                        Currency: <span className="text-emerald-600 dark:text-emerald-400">{currency}</span> · Symbol {meta.symbol}
                    </span>
                </div>
            </section>

            {/* INVOICE CANVAS */}
            <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-12">
                <div className="grid gap-0 border border-border bg-card shadow-sm" data-testid="invoice-canvas">
                    {/* Header — logo + invoice meta */}
                    <div className="grid gap-6 border-b border-border p-6 md:grid-cols-[auto_1fr_auto] md:items-start md:p-8">
                        <div className="flex items-center gap-3">
                            {inv.logo ? (
                                <div className="relative">
                                    <img src={inv.logo} alt="logo" className="h-20 w-20 object-contain border border-border bg-white p-1" data-testid="invoice-logo-preview" />
                                    <button onClick={removeLogo} aria-label="Remove logo" className="absolute -right-2 -top-2 inline-flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-rose-600 hover:bg-rose-50">
                                        <X size={12} weight="bold" />
                                    </button>
                                </div>
                            ) : (
                                <button onClick={() => fileRef.current?.click()} data-testid="invoice-logo-upload" className="flex h-20 w-20 flex-col items-center justify-center border border-dashed border-border bg-secondary/40 text-muted-foreground transition-colors hover:border-amber-500 hover:text-amber-600">
                                    <ImageSquare size={20} weight="bold" />
                                    <span className="mt-1 text-[9px] font-mono uppercase tracking-widest">Logo</span>
                                </button>
                            )}
                            <input ref={fileRef} type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" data-testid="invoice-logo-input" />
                        </div>
                        <div className="hidden md:block" />
                        <div className="text-right">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Invoice</p>
                            <input
                                value={inv.invoiceNumber}
                                onChange={(e) => setInv((s) => ({ ...s, invoiceNumber: e.target.value }))}
                                data-testid="invoice-number"
                                className="mt-1 w-full max-w-[220px] border border-border bg-background px-2 py-1 text-right font-display text-xl font-bold tracking-tight focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                            />
                            <div className="mt-3 grid grid-cols-2 gap-2 text-left">
                                <label className="block">
                                    <span className="block font-mono text-[9px] uppercase tracking-widest text-muted-foreground">Issue Date</span>
                                    <input type="date" value={inv.issueDate} onChange={(e) => setInv((s) => ({ ...s, issueDate: e.target.value }))} data-testid="invoice-issue-date" className="h-8 w-full border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                                </label>
                                <label className="block">
                                    <span className="block font-mono text-[9px] uppercase tracking-widest text-muted-foreground">Due Date</span>
                                    <input type="date" value={inv.dueDate} onChange={(e) => setInv((s) => ({ ...s, dueDate: e.target.value }))} data-testid="invoice-due-date" className="h-8 w-full border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Company / Client cards */}
                    <div className="grid gap-6 border-b border-border p-6 md:grid-cols-2 md:p-8">
                        <div data-testid="invoice-company">
                            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-emerald-700 dark:text-emerald-400">From</p>
                            <input value={inv.company.name} onChange={(e) => setInv((s) => ({ ...s, company: { ...s.company, name: e.target.value } }))} data-testid="invoice-company-name" placeholder="Company Name" className="mb-2 w-full border border-border bg-background px-3 py-2 font-display text-base font-bold tracking-tight focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                            <textarea value={inv.company.address} onChange={(e) => setInv((s) => ({ ...s, company: { ...s.company, address: e.target.value } }))} data-testid="invoice-company-address" placeholder="Street address, city, ZIP" rows={3} className="mb-2 w-full border border-border bg-background px-3 py-2 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                            <div className="grid grid-cols-2 gap-2">
                                <input value={inv.company.gstin} onChange={(e) => setInv((s) => ({ ...s, company: { ...s.company, gstin: e.target.value } }))} data-testid="invoice-company-gstin" placeholder="GSTIN / Tax ID" className="border border-border bg-background px-3 py-1.5 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                                <input value={inv.company.phone} onChange={(e) => setInv((s) => ({ ...s, company: { ...s.company, phone: e.target.value } }))} placeholder="Phone" className="border border-border bg-background px-3 py-1.5 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                            </div>
                        </div>
                        <div data-testid="invoice-client">
                            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-700 dark:text-amber-400">Bill To</p>
                            <input value={inv.client.name} onChange={(e) => setInv((s) => ({ ...s, client: { ...s.client, name: e.target.value } }))} data-testid="invoice-client-name" placeholder="Client Name" className="mb-2 w-full border border-border bg-background px-3 py-2 font-display text-base font-bold tracking-tight focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                            <textarea value={inv.client.address} onChange={(e) => setInv((s) => ({ ...s, client: { ...s.client, address: e.target.value } }))} data-testid="invoice-client-address" placeholder="Client address" rows={3} className="mb-2 w-full border border-border bg-background px-3 py-2 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                            <input value={inv.client.gstin} onChange={(e) => setInv((s) => ({ ...s, client: { ...s.client, gstin: e.target.value } }))} data-testid="invoice-client-gstin" placeholder="Client GSTIN / Tax ID" className="w-full border border-border bg-background px-3 py-1.5 font-mono text-xs focus:border-amber-500 focus:outline-none" />
                        </div>
                    </div>

                    {/* Line items */}
                    <div className="border-b border-border p-6 md:p-8">
                        <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Line Items</p>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse" data-testid="invoice-items-table">
                                <thead>
                                    <tr className="border-b border-border bg-secondary/40 text-left font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                        <th className="w-8 px-2 py-2">#</th>
                                        <th className="px-2 py-2">Description</th>
                                        <th className="w-20 px-2 py-2 text-right">Qty</th>
                                        <th className="w-20 px-2 py-2">Unit</th>
                                        <th className="w-28 px-2 py-2 text-right">Rate</th>
                                        <th className="w-32 px-2 py-2 text-right">Amount</th>
                                        <th className="w-10 px-2 py-2" />
                                    </tr>
                                </thead>
                                <tbody>
                                    {inv.items.map((it, i) => {
                                        const amt = (Number(it.qty) || 0) * (Number(it.rate) || 0);
                                        return (
                                            <tr key={it.id} className="border-b border-border hover:bg-secondary/30" data-testid={`invoice-item-row-${i}`}>
                                                <td className="px-2 py-2 text-center font-mono text-xs text-muted-foreground">{i + 1}</td>
                                                <td className="px-2 py-2"><input value={it.description} onChange={(e) => updateItem(i, "description", e.target.value)} data-testid={`item-description-${i}`} placeholder="Item / service description" className="w-full border border-transparent bg-transparent px-2 py-1 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40" /></td>
                                                <td className="px-2 py-2"><input type="number" inputMode="decimal" value={it.qty} onChange={(e) => updateItem(i, "qty", e.target.value)} data-testid={`item-qty-${i}`} min="0" step="any" className="w-full border border-transparent bg-transparent px-2 py-1 text-right font-mono text-sm tabular-nums focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40" /></td>
                                                <td className="px-2 py-2"><input value={it.unit} onChange={(e) => updateItem(i, "unit", e.target.value)} data-testid={`item-unit-${i}`} className="w-full border border-transparent bg-transparent px-2 py-1 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40" /></td>
                                                <td className="px-2 py-2"><input type="number" inputMode="decimal" value={it.rate} onChange={(e) => updateItem(i, "rate", e.target.value)} data-testid={`item-rate-${i}`} min="0" step="any" className="w-full border border-transparent bg-transparent px-2 py-1 text-right font-mono text-sm tabular-nums focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/40" /></td>
                                                <td className="px-2 py-2 text-right font-mono text-sm font-semibold tabular-nums" data-testid={`item-amount-${i}`}>{formatMoney(amt)}</td>
                                                <td className="px-2 py-2 text-center">
                                                    <button onClick={() => removeItem(i)} disabled={inv.items.length <= 1} aria-label="Remove item" data-testid={`item-remove-${i}`} className="inline-flex h-7 w-7 items-center justify-center rounded-sm text-muted-foreground hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:hover:bg-rose-950/30">
                                                        <Trash size={14} weight="bold" />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                        <button onClick={addItem} data-testid="invoice-add-item" className="mt-4 inline-flex h-10 items-center gap-2 rounded-sm border border-dashed border-emerald-500/60 bg-emerald-500/5 px-4 font-mono text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500 hover:text-slate-900 transition-colors">
                            <Plus size={14} weight="bold" /> Add Item
                        </button>
                    </div>

                    {/* Totals + notes */}
                    <div className="grid gap-6 p-6 md:grid-cols-[1fr_auto] md:p-8">
                        <div>
                            <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Notes</p>
                            <textarea value={inv.notes} onChange={(e) => setInv((s) => ({ ...s, notes: e.target.value }))} rows={4} data-testid="invoice-notes" placeholder="Payment terms, bank details…" className="w-full border border-border bg-background px-3 py-2 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                        </div>
                        <div className="md:w-80" data-testid="invoice-totals">
                            <div className="space-y-2 rounded-sm border border-border bg-secondary/30 p-4">
                                <div className="flex items-center justify-between font-mono text-sm">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span className="font-semibold tabular-nums" data-testid="invoice-subtotal">{formatMoney(totals.sub)}</span>
                                </div>
                                <div className="flex items-center justify-between font-mono text-sm">
                                    <span className="text-muted-foreground">Discount</span>
                                    <div className="flex items-center gap-2">
                                        <input type="number" value={inv.discountPct} onChange={(e) => setInv((s) => ({ ...s, discountPct: Number(e.target.value) }))} data-testid="invoice-discount-pct" min="0" max="100" step="0.5" className="h-7 w-16 border border-border bg-background px-2 text-right font-mono text-xs focus:border-amber-500 focus:outline-none" />
                                        <span>%</span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between font-mono text-sm">
                                    <span className="text-muted-foreground">Tax / GST</span>
                                    <div className="flex items-center gap-2">
                                        <select value={inv.taxPct} onChange={(e) => setInv((s) => ({ ...s, taxPct: Number(e.target.value) }))} data-testid="invoice-tax-pct" className="h-7 border border-border bg-background px-2 font-mono text-xs focus:border-amber-500 focus:outline-none">
                                            {[0, 5, 12, 18, 28].map((p) => <option key={p} value={p}>{p}%</option>)}
                                        </select>
                                    </div>
                                </div>
                                {totals.disc > 0 && (
                                    <div className="flex items-center justify-between font-mono text-xs text-rose-600">
                                        <span>− Discount</span>
                                        <span className="tabular-nums">−{formatMoney(totals.disc)}</span>
                                    </div>
                                )}
                                {totals.tax > 0 && (
                                    <div className="flex items-center justify-between font-mono text-xs text-muted-foreground">
                                        <span>+ Tax</span>
                                        <span className="tabular-nums">+{formatMoney(totals.tax)}</span>
                                    </div>
                                )}
                                <div className="my-2 border-t border-border" />
                                <div className="flex items-center justify-between rounded-sm bg-amber-500/15 p-3 font-display text-lg font-black tracking-tight">
                                    <span>Grand Total</span>
                                    <span className="tabular-nums" data-testid="invoice-grand-total">{formatMoney(totals.grand)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SEO content + FAQ */}
            <section className="border-t border-border bg-secondary/30">
                <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 py-12 md:grid-cols-2 md:px-6 md:py-16">
                    <div>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Why use it</p>
                        <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Free invoicing built for site engineers, contractors & freelancers</h2>
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                            Stop paying for invoicing software when you only send 2-3 invoices a quarter. CalcStructCost Invoice Generator is fully client-side: your data never leaves your browser, GST and multi-currency are first-class, and exports are SaaS-grade.
                        </p>
                        <ul className="mt-5 space-y-2 text-sm">
                            {[
                                "Logo upload (PNG / JPG up to 1 MB)",
                                "Dynamic line items — add as many as you need",
                                "GST 0 / 5 / 12 / 18 / 28 % presets + custom discount %",
                                "20-currency support — switch with the global pill",
                                "Branded PDF, CSV and Excel-compatible (.xls) export",
                                "Auto-saved to localStorage — no signup, no upload",
                            ].map((f, i) => <li key={i} className="flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-500" />{f}</li>)}
                        </ul>
                    </div>
                    <div>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">FAQ</p>
                        <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Frequently asked questions</h2>
                        <div className="mt-6 space-y-3">
                            {[
                                ["Is my invoice data uploaded anywhere?", "No. Everything is stored in your browser's localStorage. Closing the tab keeps the data; clearing browser data deletes it."],
                                ["Can I email the invoice directly?", "Use the PDF export, then attach to your email client. We may add direct-send via Resend in a later release."],
                                ["Does it support GST and IGST?", "Yes — pick 0 / 5 / 12 / 18 / 28 % presets or set custom. Use the GSTIN field for buyer + seller registration numbers."],
                                ["Will it work on mobile?", "Yes — full responsive layout. The PDF export works on iOS and Android Chrome."],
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

export default InvoiceGeneratorPage;
