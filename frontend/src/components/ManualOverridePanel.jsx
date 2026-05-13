// CalcStructCost.com — Manual Override Panel (v2)
// ─────────────────────────────────────────────────────────────────────────────
// FIX: Previous version stored overrides as "_manualXxx" which compute() never read.
// This version inspects calc.inputs and renders override controls for every input
// that represents a RATE, COST, PERCENTAGE, or PRICE.
// The overridden values are written directly into the SAME keys that compute() reads
// (e.g. "rate", "laborPct", "wastage") so compute() picks them up immediately.
// Manual mode is a direct VALUE OVERRIDE — nothing automatic, no hidden multipliers.

import { useState, useMemo } from "react";
import { SlidersHorizontal, X, Info, Wrench } from "@phosphor-icons/react";
import { useCurrency } from "../lib/i18n/CurrencyProvider";

// Input types that are candidates for manual override
const RATE_KEYWORDS = [
    "rate", "cost", "price", "tariff", "wage", "salary", "fee",
    "overhead", "labour", "labor", "material", "pct", "percent",
    "markup", "margin", "wastage", "waste", "contingency",
];
const RATE_EXCLUDE = ["area", "volume", "length", "width", "height", "depth", "floor"];

const isRateInput = (inp) => {
    if (inp.type === "select" || inp.type === "text") return false;
    const n = inp.name.toLowerCase();
    const l = (inp.label || "").toLowerCase();
    const excluded = RATE_EXCLUDE.some((k) => n === k || l === k);
    if (excluded) return false;
    return RATE_KEYWORDS.some((k) => n.includes(k) || l.includes(k));
};

// Single override field — writes directly to the calc's own input name
const OverrideField = ({ input, value, onChange, currencySymbol }) => {
    const { name, label, unit, min, max, step } = input;
    // Rate units start with "/" (e.g. "/sq ft", "/day") or are empty — both indicate monetary inputs
    const isMoneyUnit = unit && (unit.startsWith("/") || unit === "");
    const displayUnit = isMoneyUnit && unit.startsWith("/") ? `${currencySymbol}${unit}` : unit;

    return (
        <label className="block">
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                <span className="truncate max-w-[140px]">{label}</span>
                {displayUnit && (
                    <span className="text-sky-500 dark:text-sky-400 ml-1 shrink-0">{displayUnit}</span>
                )}
            </div>
            <input
                type="number"
                value={value ?? ""}
                onChange={(e) => onChange(name, e.target.value)}
                min={min}
                max={max}
                step={step ?? 1}
                data-testid={`override-${name}`}
                className="h-10 w-full rounded-sm border border-sky-400/40 bg-background px-3 font-mono text-sm tabular-nums focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
        </label>
    );
};

export const ManualOverridePanel = ({ calc, values, onChange }) => {
    const [open, setOpen] = useState(false);
    const { meta } = useCurrency();
    const currencySymbol = meta?.symbol ?? "$"; // neutral ASCII fallback if context unavailable

    // Identify which of THIS CALC's inputs should be shown as overridable
    const overrideFields = useMemo(() => {
        if (!calc?.inputs) return [];
        return calc.inputs.filter(isRateInput);
    }, [calc]);

    // If no overridable fields, show a generic note
    const hasOverridable = overrideFields.length > 0;

    const handleToggle = () => setOpen((s) => !s);

    const handleReset = () => {
        if (!calc?.inputs) return;
        calc.inputs.forEach((inp) => {
            if (isRateInput(inp)) {
                onChange(inp.name, inp.default);
            }
        });
    };

    return (
        <div
            className="mt-6 border border-sky-500/30 bg-sky-500/5 rounded-sm"
            data-testid="manual-override-panel"
        >
            {/* Toggle header */}
            <button
                type="button"
                onClick={handleToggle}
                data-testid="manual-mode-toggle"
                className="flex w-full items-center justify-between px-4 py-3 text-left focus:outline-none focus:ring-2 focus:ring-inset focus:ring-sky-500"
                aria-expanded={open}
            >
                <span className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                    <Wrench size={14} weight="bold" aria-hidden="true" />
                    Manual Override Mode
                    <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] transition-colors ${
                            open
                                ? "border-sky-400 bg-sky-500 text-white"
                                : "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-400"
                        }`}
                    >
                        {open ? "ON" : "OFF"}
                    </span>
                </span>
                <SlidersHorizontal
                    size={16}
                    weight="bold"
                    className={`text-sky-500 transition-transform duration-200 ${open ? "rotate-90" : ""}`}
                    aria-hidden="true"
                />
            </button>

            {open && (
                <div className="border-t border-sky-500/20 px-4 pb-5 pt-4">
                    {/* Info banner */}
                    <div className="mb-4 flex items-start gap-2 border-l-2 border-sky-500 bg-sky-500/5 p-3 text-xs text-sky-700 dark:text-sky-300">
                        <Info size={14} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                        <p>
                            Enter your own rates, costs, and percentages below.{" "}
                            <strong>These replace the default values directly</strong> — calculations
                            run on exactly what you enter, with no hidden assumptions or background multipliers.
                        </p>
                    </div>

                    {hasOverridable ? (
                        <div className="grid gap-4 sm:grid-cols-2">
                            {overrideFields.map((inp) => (
                                <OverrideField
                                    key={inp.name}
                                    input={inp}
                                    value={values[inp.name]}
                                    onChange={onChange}
                                    currencySymbol={currencySymbol}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            This calculator uses fixed physical formulas — all inputs are already
                            directly controllable in the main form above.
                        </p>
                    )}

                    {hasOverridable && (
                        <div className="mt-4 flex items-center justify-between border-t border-sky-500/20 pt-3">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                Overriding {overrideFields.length} field{overrideFields.length !== 1 ? "s" : ""}
                            </p>
                            <button
                                type="button"
                                onClick={handleReset}
                                data-testid="manual-reset-btn"
                                className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-sky-500/40 px-3 font-mono text-[10px] uppercase tracking-widest text-sky-600 dark:text-sky-400 hover:bg-sky-500/10 transition-colors"
                            >
                                <X size={11} weight="bold" aria-hidden="true" /> Reset to defaults
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ManualOverridePanel;
