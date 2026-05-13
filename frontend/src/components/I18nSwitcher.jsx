// CalcStructCost.com — Compact currency + language switcher (header).
// Two pill buttons that open a single popover with two scrollable lists.

import { useState, useRef, useEffect } from "react";
import { Globe, CurrencyDollar } from "@phosphor-icons/react";
import { useI18n } from "../lib/i18n/I18nProvider";
import { useCurrency } from "../lib/i18n/CurrencyProvider";

const Pill = ({ children, onClick, active, "data-testid": testId }) => (
    <button
        type="button"
        data-testid={testId}
        onClick={onClick}
        className={`inline-flex h-8 items-center gap-1.5 rounded-sm border px-2.5 font-mono text-[11px] font-semibold uppercase tracking-widest transition-colors ${
            active
                ? "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                : "border-border bg-background hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400"
        }`}
    >
        {children}
    </button>
);

export const I18nSwitcher = ({ compact = false }) => {
    const { locale, setLocale, locales, t } = useI18n();
    const { currency, setCurrency, currencies, ratesDate } = useCurrency();
    const [open, setOpen] = useState(null); // 'lang' | 'currency' | null
    const ref = useRef(null);
    const [filter, setFilter] = useState("");

    useEffect(() => {
        const onClick = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(null);
        };
        const onKey = (e) => {
            if (e.key === "Escape") setOpen(null);
        };
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, []);

    useEffect(() => { setFilter(""); }, [open]);

    const localeMeta = locales.find((l) => l.code === locale) || locales[0];
    const ccyMeta = currencies.find((c) => c.code === currency) || currencies[0];

    const items = open === "lang"
        ? locales.filter((l) =>
            !filter ||
            l.code.includes(filter.toLowerCase()) ||
            l.name.toLowerCase().includes(filter.toLowerCase()) ||
            l.nativeName.toLowerCase().includes(filter.toLowerCase()))
        : currencies.filter((c) =>
            !filter ||
            c.code.toLowerCase().includes(filter.toLowerCase()) ||
            c.name.toLowerCase().includes(filter.toLowerCase()));

    return (
        <div ref={ref} className="relative inline-flex items-center gap-1.5">
            <Pill
                data-testid="i18n-currency-pill"
                onClick={() => setOpen(open === "currency" ? null : "currency")}
                active={open === "currency"}
            >
                <CurrencyDollar size={12} weight="bold" />
                <span>{ccyMeta.code}</span>
            </Pill>
            <Pill
                data-testid="i18n-lang-pill"
                onClick={() => setOpen(open === "lang" ? null : "lang")}
                active={open === "lang"}
            >
                <Globe size={12} weight="bold" />
                <span>{localeMeta.code.toUpperCase()}</span>
                {!compact && <span className="hidden md:inline opacity-60">·{" "}{localeMeta.nativeName}</span>}
            </Pill>

            {open && (
                <div
                    data-testid={open === "lang" ? "i18n-lang-popover" : "i18n-currency-popover"}
                    className="absolute right-0 top-[calc(100%+8px)] z-[200] w-72 rounded-md border border-border bg-popover p-2 shadow-2xl ring-1 ring-amber-500/10"
                >
                    <div className="mb-2 flex items-center justify-between border-b border-border pb-1.5">
                        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                            {open === "lang" ? t("select_language") : t("select_currency")}
                        </p>
                        {open === "currency" && (
                            <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground/70">
                                FX: {ratesDate}
                            </span>
                        )}
                    </div>
                    <input
                        type="text"
                        autoFocus
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder={open === "lang" ? "Search language…" : "Search currency…"}
                        className="mb-2 h-8 w-full rounded-sm border border-border bg-background px-2 text-xs outline-none focus:border-amber-500"
                        data-testid="i18n-filter-input"
                    />
                    <ul className="max-h-72 overflow-y-auto">
                        {items.length === 0 && (
                            <li className="p-2 text-center font-mono text-xs text-muted-foreground">{t("ui_no_results")}</li>
                        )}
                        {items.map((it) => {
                            const isActive = open === "lang" ? it.code === locale : it.code === currency;
                            return (
                                <li key={it.code}>
                                    <button
                                        type="button"
                                        data-testid={`i18n-${open}-${it.code}`}
                                        onClick={() => {
                                            if (open === "lang") setLocale(it.code);
                                            else setCurrency(it.code);
                                            setOpen(null);
                                        }}
                                        className={`flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition-colors ${
                                            isActive ? "bg-amber-500/15 text-amber-800 dark:text-amber-300" : "hover:bg-muted"
                                        }`}
                                    >
                                        <span className="flex items-center gap-2">
                                            <span aria-hidden className="text-base leading-none">{it.flag}</span>
                                            <span className="font-medium">
                                                {open === "lang" ? `${it.nativeName}` : `${it.code} · ${it.name}`}
                                            </span>
                                        </span>
                                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                            {open === "lang" ? it.code : it.symbol}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default I18nSwitcher;
