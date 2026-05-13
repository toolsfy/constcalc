// CalcStructCost.com — UnitSwitcher (v2)
// Wraps a numeric input with a unit dropdown for dimension-aware conversion.
// Money inputs (unit starts with "/") show the active currency symbol as a prefix.

import { useMemo } from "react";
import { getDimension, getUnitOptions, convertUnit } from "../lib/unitSystem";
import { useCurrency } from "../lib/i18n/CurrencyProvider";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "./ui/select";

export const UnitSwitcher = ({ input, value, onChange, activeUnits, onUnitChange }) => {
    const { name, label, unit: baseUnit, min, max, step, help } = input;
    const { meta } = useCurrency();

    const dimension = useMemo(() => getDimension(baseUnit), [baseUnit]);
    const unitOptions = useMemo(() => getUnitOptions(dimension), [dimension]);
    const hasAlternateUnits = dimension && unitOptions.length > 1;

    const selectedUnit = (hasAlternateUnits && activeUnits?.[name]) ? activeUnits[name] : baseUnit;

    // Detect money-rate inputs (unit like "/sq ft", "/m²", "/kWh", "/bag", "/kg", "/day" etc.)
    // These get the currency symbol prepended so the user sees "₹ / sq ft"
    const isRateUnit = typeof baseUnit === "string" && baseUnit.startsWith("/");

    const handleUnitChange = (newUnit) => {
        if (!hasAlternateUnits || newUnit === selectedUnit) return;
        const numVal = parseFloat(value);
        if (Number.isFinite(numVal)) {
            const converted = convertUnit(numVal, selectedUnit, newUnit, dimension);
            const decimals = step && step < 1 ? String(step).split(".")[1]?.length ?? 2 : 1;
            onChange(name, Number(converted.toFixed(decimals)));
        }
        onUnitChange?.(name, newUnit);
    };

    // Unit display — money-rate inputs show currency symbol
    const unitDisplay = isRateUnit
        ? `${meta.symbol}${baseUnit}` // e.g. "₹/sq ft"
        : selectedUnit;

    return (
        <div className="block">
            <label htmlFor={`field-${name}`} className="mb-1 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground cursor-default select-none">
                <span>{label}</span>
                {!hasAlternateUnits && baseUnit && (
                    <span className="text-amber-600 dark:text-amber-400">{unitDisplay}</span>
                )}
            </div>
            <div className={`flex gap-0 ${hasAlternateUnits ? "items-stretch" : ""}`}>
                {/* Currency prefix for rate inputs */}
                {isRateUnit && !hasAlternateUnits && (
                    <span className="flex h-11 items-center border border-border border-r-0 bg-secondary/50 px-2.5 font-mono text-sm font-semibold text-amber-700 dark:text-amber-300 rounded-l-sm">
                        {meta.symbol}
                    </span>
                )}
                <input
                    type="number"
                    id={`field-${name}`}
                    inputMode="decimal"
                    value={value}
                    onChange={(e) => onChange(name, e.target.value)}
                    min={min}
                    max={max}
                    step={step}
                    aria-label={label}
                    data-testid={`input-${name}`}
                    className={`h-11 bg-background px-3 font-mono text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500/40 border border-border [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [-moz-appearance:textfield] ${
                        hasAlternateUnits
                            ? "flex-1 min-w-0 rounded-l-sm border-r-0 focus:border-amber-500"
                            : isRateUnit
                            ? "flex-1 min-w-0 border-l-0 rounded-r-sm focus:border-amber-500"
                            : "w-full rounded-sm focus:border-amber-500"
                    }`}
                />
                {hasAlternateUnits && (
                    <Select value={selectedUnit} onValueChange={handleUnitChange}>
                        <SelectTrigger
                            className="h-11 w-24 shrink-0 rounded-r-sm rounded-l-none border border-border border-l-amber-500/30 bg-secondary/60 px-2 font-mono text-xs focus:ring-2 focus:ring-amber-500"
                            data-testid={`unit-select-${name}`}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {unitOptions.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value} className="font-mono text-xs">
                                    {opt.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </label>
            {help && <span id={`help-${name}`} className="mt-1 block text-xs text-muted-foreground">{help}</span>}
        </div>
    );
};

export default UnitSwitcher;
