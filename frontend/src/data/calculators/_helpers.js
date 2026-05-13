// CalcStructCost.com — Shared math helpers for all calculator definitions.

/** Round a number to d decimal places. Returns 0 for null / NaN. */
export const round = (n, d = 2) => {
    if (n === null || n === undefined || Number.isNaN(n) || !Number.isFinite(n)) return 0;
    const f = Math.pow(10, d);
    return Math.round(n * f) / f;
};

/** Parse a value as a finite number. Returns fallback d if unparseable. */
export const num = (v, d = 0) => {
    const x = parseFloat(v);
    return Number.isFinite(x) ? x : d;
};

/**
 * Safe division — returns 0 if denominator is 0 or non-finite.
 * Use instead of `a / num(v.X)` when X might be 0.
 *   safeDiv(a, num(v.A))   →  a / num(v.A)  but 0 instead of Infinity
 */
export const safeDiv = (numerator, denominator, fallback = 0) => {
    if (!Number.isFinite(denominator) || denominator === 0) return fallback;
    const result = numerator / denominator;
    return Number.isFinite(result) ? result : fallback;
};

/**
 * clamp(value, min, max) — keeps value within a safe numeric range.
 * Useful for percentage outputs that should stay 0–100.
 */
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/**
 * formatNum(n, decimals) — formats a finite number to a fixed decimal string.
 * Returns "0" for NaN/Infinity/null. Used in worked-example static result strings.
 */
export const formatNum = (n, d = 2) => {
    if (!Number.isFinite(Number(n))) return "0";
    return Number(n).toLocaleString("en-US", {
        minimumFractionDigits: 0,
        maximumFractionDigits: d,
    });
};
