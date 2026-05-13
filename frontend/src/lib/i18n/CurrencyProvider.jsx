// CalcStructCost.com — Currency Provider (v4 — zero-double-conversion)
// ─────────────────────────────────────────────────────────────────────────────
//
// ARCHITECTURE (SINGLE SOURCE OF TRUTH):
//   • The user selects a currency (e.g. INR).
//   • They enter values IN that currency (e.g. ₹150/sqft).
//   • calc.compute(values) returns a raw number in that same currency (₹225,000).
//   • formatMoney(rawValue) formats it with the selected currency symbol only.
//   • NO fx-rate multiplication happens on calc output values.
//   • This prevents the "₹225,000 → ₹1.9 crore" double-conversion bug.
//
// CONVERSION (toCurrency / fromCurrency):
//   • toCurrency(amount, fromCode) — converts an EXTERNAL amount (e.g. live API price
//     quoted in USD) into the user's selected currency for display.
//   • This is NOT used for calc result formatting.
//
// DEBUG:
//   • Set window.__CSC_DEBUG_CURRENCY = true in browser console to log conversions.

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CURRENCIES, FX_RATES, FX_RATES_DATE, LOCALE_TO_CURRENCY } from "./currencies";

const STORAGE_KEY  = "csc-currency";
const RATES_KEY    = "csc-fx-rates";
const RATES_TTL_MS = 24 * 60 * 60 * 1000; // 24 h

// ── Helpers ────────────────────────────────────────────────────────────────

// isValidRates: cached rate object must have >= 39 entries (40-1) and all positive numbers
const isValidRates = (obj) => {
    if (!obj || typeof obj !== "object") return false;
    const keys = Object.keys(obj);
    if (keys.length < Object.keys(FX_RATES).length - 1) return false;
    // Verify at least USD and a few key currencies are present and valid
    const required = ["USD", "EUR", "INR", "GBP"];
    return required.every((k) => typeof obj[k] === "number" && obj[k] > 0);
};

const detectInitialCurrency = () => {
    if (typeof window === "undefined") return "INR"; // SSR default
    try {
        const urlCcy = new URLSearchParams(window.location.search).get("currency");
        if (urlCcy && FX_RATES[urlCcy.toUpperCase()]) return urlCcy.toUpperCase();
    } catch { /* ignore */ }
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && FX_RATES[saved]) return saved;
    } catch { /* ignore */ }
    try {
        const nav = navigator.language || "en-IN";
        return LOCALE_TO_CURRENCY[nav] || LOCALE_TO_CURRENCY[nav.split("-")[0]] || "INR";
    } catch { return "INR"; }
};

const loadCachedRates = () => {
    try {
        const raw = localStorage.getItem(RATES_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!isValidRates(parsed?.rates)) return null;
        if (parsed.ts && Date.now() - parsed.ts > RATES_TTL_MS) return null;
        return parsed;
    } catch { return null; }
};

// ── Context ────────────────────────────────────────────────────────────────

const CurrencyContext = createContext({
    currency: "INR",
    rates: FX_RATES,
    ratesDate: FX_RATES_DATE,
    setCurrency: () => {},
    refresh: () => {},
    formatMoney: (v) => String(v),
    toCurrency: (v) => v,
    currencies: CURRENCIES,
    meta: CURRENCIES.find((c) => c.code === "INR"),
});

// ── Provider ───────────────────────────────────────────────────────────────

export const CurrencyProvider = ({ children }) => {
    const [currency, setCurrencyState] = useState(detectInitialCurrency);
    const [rates, setRates]         = useState(() => loadCachedRates()?.rates   ?? FX_RATES);
    const [ratesDate, setRatesDate] = useState(() => loadCachedRates()?.date    ?? FX_RATES_DATE);

    // Persist selection
    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, currency); } catch { /* ignore */ }
    }, [currency]);

    // ── Live FX rate refresh (open.er-api.com — no API key) ───────────────
    // Prevents duplicate in-flight requests (React StrictMode / rapid re-renders)
    const fetchingRef = React.useRef(false);

    const refresh = useCallback(async (signal) => {
        if (fetchingRef.current) return;
        fetchingRef.current = true;
        try {
            const res = await fetch("https://open.er-api.com/v6/latest/USD", { 
                cache: "no-cache",
                signal, // AbortController signal for cleanup
            });
            if (!res.ok) return;
            const json = await res.json();
            if (json.result !== "success" || !json.rates) return;
            const filtered = {};
            Object.keys(FX_RATES).forEach((k) => {
                if (json.rates[k] != null && json.rates[k] > 0) filtered[k] = json.rates[k];
            });
            if (!isValidRates(filtered)) return;
            const date = new Date().toISOString().slice(0, 10);
            setRates(filtered);
            setRatesDate(date);
            try { localStorage.setItem(RATES_KEY, JSON.stringify({ rates: filtered, date, ts: Date.now() })); }
            catch { /* ignore */ }
        } catch { /* silent — stay on static rates */ }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        if (!loadCachedRates()) refresh(controller.signal);
        return () => controller.abort(); // cleanup on unmount
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // ── setCurrency ────────────────────────────────────────────────────────
    const setCurrency = useCallback((code) => {
        const upper = (code || "").toUpperCase();
        if (upper && (rates[upper] != null || FX_RATES[upper] != null)) {
            setCurrencyState(upper);
        }
    }, [rates]);

    // ── Currency metadata ──────────────────────────────────────────────────
    const meta = useMemo(
        () => CURRENCIES.find((c) => c.code === currency) ?? CURRENCIES[0],
        [currency]
    );

    // ── toCurrency ─────────────────────────────────────────────────────────
    // Converts an EXTERNAL value quoted in fromCode (e.g. a live API price in USD)
    // into the user's selected currency.
    // NOT used for calc result formatting — only for external data display.
    const toCurrency = useCallback((value, fromCode = "USD") => {
        if (typeof value !== "number" || !Number.isFinite(value)) return value ?? 0;
        const src = fromCode.toUpperCase();
        const tgt = currency;
        if (src === tgt) return value;
        const srcRate = rates[src] ?? FX_RATES[src] ?? 1;
        const tgtRate = rates[tgt] ?? FX_RATES[tgt] ?? 1;
        if (!srcRate || srcRate === 0) return value;
        const result = (value / srcRate) * tgtRate;
        if (typeof window !== "undefined" && window.__CSC_DEBUG_CURRENCY) {
            // eslint-disable-next-line no-console
            console.log("[CSC Currency] toCurrency:", value, fromCode, "→", tgt, "=", result);
        }
        return result;
    }, [rates, currency]);

    // ── formatMoney ────────────────────────────────────────────────────────
    // Formats a raw number as the user's selected currency. Zero conversion applied.
    // Uses "en" locale for ALL currencies to ensure Latin numerals on all pages.
    // Currencies with ambiguous "$" symbol use explicit symbol prefix.
    const formatMoney = useCallback((value, _opts = {}) => {
        const raw = typeof value === "number" ? value : parseFloat(value);
        if (!Number.isFinite(raw)) return "—";
        const absV = Math.abs(raw);

        // Zero-decimal currencies
        const ZERO_DECIMAL = new Set(["JPY", "KRW", "IDR", "VND", "HUF", "CLP", "COP"]);
        // These currencies show ambiguous "$" via Intl — use explicit symbol prefix
        // Currencies where Intl.NumberFormat("en") shows code instead of symbol (IDR→IDR, HUF→HUF, etc.)
        // or shows ambiguous "$" — we manually prefix using our CURRENCIES metadata
        const USE_SYMBOL_PREFIX = new Set([
            // Ambiguous $ — Intl shows "$" (same as USD)
            "MXN", "CAD", "AUD", "NZD", "HKD", "SGD", "COP", "CLP",
            // Arabic/special script symbols — Intl may render incorrectly in LTR context
            "AED", "SAR", "EGP",
            // Intl.NumberFormat("en") shows currency CODE, not symbol, for these
            "IDR",  // IDR → shows "IDR", meta has "Rp"
            "HUF",  // HUF → shows "HUF", meta has "Ft"
            "TRY",  // TRY → shows "TRY", meta has "₺"
            "RUB",  // RUB → shows "RUB", meta has "₽"
            "UAH",  // UAH → shows "UAH", meta has "₴"
            "PKR",  // PKR → shows "PKR", meta has "₨"
            "BDT",  // BDT → shows "BDT", meta has "৳"
            "NGN",  // NGN → shows "NGN", meta has "₦"
            "ZAR",  // ZAR → shows "ZAR", meta has "R"
            "THB",  // THB → shows "THB", meta has "฿"
            "MYR",  // MYR → shows "MYR", meta has "RM"
            "SEK",  // SEK → shows "SEK", meta has "kr"
            "NOK",  // NOK → shows "NOK", meta has "kr"
            "DKK",  // DKK → shows "DKK", meta has "kr"
            "PLN",  // PLN → shows "PLN", meta has "zł"
            "CZK",  // CZK → shows "CZK", meta has "Kč"
            "RON",  // RON → shows "RON", meta has "lei"
        ]);

        const maxFrac = ZERO_DECIMAL.has(currency) ? 0 : absV >= 1 ? 0 : 2;

        if (typeof window !== "undefined" && window.__CSC_DEBUG_CURRENCY) {
            // eslint-disable-next-line no-console
            console.log(`[CSC Currency] formatMoney(${raw}) → ${currency}`);
        }

        try {
            if (USE_SYMBOL_PREFIX.has(currency)) {
                const numStr = raw.toLocaleString("en-US", {
                    maximumFractionDigits: maxFrac,
                    minimumFractionDigits: 0,
                });
                return `${meta.symbol}\u202F${numStr}`;
            }
            // Use "en" locale: Latin numerals, correct ISO symbol (₹, €, £, ¥, ₽, ₩, ₺, etc.)
            return new Intl.NumberFormat("en", {
                style: "currency",
                currency,
                currencyDisplay: "symbol",
                maximumFractionDigits: maxFrac,
                minimumFractionDigits: 0,
            }).format(raw);
        } catch {
            const numStr = raw.toLocaleString("en-US", {
                maximumFractionDigits: maxFrac,
                minimumFractionDigits: 0,
            });
            return `${meta.symbol}\u202F${numStr}`;
        }
    }, [meta, currency]);

    const value = useMemo(() => ({
        currency, rates, ratesDate,
        setCurrency, refresh,
        formatMoney, toCurrency,
        currencies: CURRENCIES, meta,
    }), [currency, rates, ratesDate, setCurrency, refresh, formatMoney, toCurrency, meta]);

    return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export const useCurrency = () => useContext(CurrencyContext);

// ── isMoneyRow ─────────────────────────────────────────────────────────────
// Detects whether a calc result row represents a monetary value.
// Priority: 1. explicit money: true/false flag  2. label keywords  3. unit pattern

const MONEY_KEYWORDS = new Set([
    "cost", "bill", "price", "saving", "investment", "profit", "budget",
    "fee", "expense", "tax", "payable", "outlay", "net", "gross",
    "labour", "labor", "material cost", "total cost", "overhead", "sundries",
    "underlayment", "credit", "incentive", "rebate", "stamp duty", "registration",
    "rent", "revenue", "income", "earning", "wage", "salary",
]);

const NON_MONEY_TOKENS = [
    "factor", "ratio", "multiplier", "coefficient", "fullness", "payback period",
    "depth", "height", "width", "length", "thickness", "diameter",
    "area", "volume", "mass", "weight", "density", "capacity",
    "current", "voltage", "power", "load", "discharge", "flow",
    "velocity", "days", "months", "year", "hour", "minute", "second",
    "bags per", "bars", "nos.", "nos", "pieces", "sheets", "units",
    "bricks per", "blocks per", "r-value", "u-value",
];

export const isMoneyRow = (row) => {
    if (!row) return false;
    if (row.money === true)  return true;
    if (row.money === false) return false;

    const u = (row.unit  || "").trim().toLowerCase();
    const l = (row.label || "").toLowerCase();

    if (NON_MONEY_TOKENS.some((t) => l.includes(t))) return false;

    for (const k of MONEY_KEYWORDS) {
        if (l.includes(k)) return true;
    }

    // Unit patterns that indicate money-per-area or money-per-unit
    if (u.startsWith("/") && !["yd","ft","min","hr","h","kg","m","km","cm","mm","l","ltr","litre"].some((x) => u.slice(1).startsWith(x))) {
        return true;
    }
    if (["/m²","/sqft","/sq ft","/mo","/yr","/window","/door","/wp","/kwh","/kw"].includes(u)) {
        return true;
    }
    return false;
};
