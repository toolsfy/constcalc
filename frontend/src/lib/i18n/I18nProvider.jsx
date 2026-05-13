// CalcStructCost.com — i18n provider
// • Detects browser locale on first run
// • Persists choice to localStorage
// • Sets <html lang> and dir (RTL for ar/ur)
// • Updates <link rel="alternate" hreflang="..."> tags for SEO
// • Lightweight: no external deps, no network call
// • Anti-flicker: sets html[lang] synchronously on initial load

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { LOCALES, DEFAULT_LOCALE, RTL_LOCALES } from "./locales";
import { TRANSLATIONS } from "./translations";

const I18nContext = createContext({
    locale: DEFAULT_LOCALE,
    dir: "ltr",
    setLocale: () => {},
    t: (k) => k,
});

const STORAGE_KEY = "csc-locale";

const detectInitialLocale = () => {
    if (typeof window === "undefined") return DEFAULT_LOCALE;
    try {
        // 1. Explicit URL hint via ?lang=xx
        const fromUrl = new URLSearchParams(window.location.search).get("lang");
        if (fromUrl && TRANSLATIONS[fromUrl]) return fromUrl;
    } catch { /* ignore */ }
    try {
        // 2. localStorage from prior visit
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && TRANSLATIONS[saved]) return saved;
    } catch { /* ignore */ }
    try {
        // 3. Browser language
        const nav = (navigator.language || navigator.userLanguage || "en").toLowerCase();
        const primary = nav.split("-")[0];
        if (TRANSLATIONS[primary]) return primary;
    } catch { /* ignore */ }
    return DEFAULT_LOCALE;
};

// Anti-flicker: apply lang/dir to <html> before first paint if possible.
// This runs once synchronously when the module is imported.
const applyHtmlAttrs = (locale) => {
    if (typeof document === "undefined") return;
    const dir = RTL_LOCALES.includes(locale) ? "rtl" : "ltr";
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    document.documentElement.dataset.locale = locale;
};
try { applyHtmlAttrs(detectInitialLocale()); } catch { /* ignore */ }

const updateHreflangTags = (locale) => {
    const head = document.head;
    head.querySelectorAll('link[data-i18n="hreflang"]').forEach((n) => n.remove());
    // Build canonical base URL without any existing ?lang param
    const url = new URL(window.location.href);
    url.searchParams.delete("lang");
    const baseHref = url.toString();
    const baseCanonical = url.origin + url.pathname; // canonical strips query params

    LOCALES.forEach((l) => {
        const link = document.createElement("link");
        link.rel = "alternate";
        link.hreflang = l.code;
        const u = new URL(baseHref);
        u.searchParams.set("lang", l.code);
        link.href = u.toString();
        link.dataset.i18n = "hreflang";
        head.appendChild(link);
    });
    const xd = document.createElement("link");
    xd.rel = "alternate";
    xd.hreflang = "x-default";
    xd.href = baseCanonical;
    xd.dataset.i18n = "hreflang";
    head.appendChild(xd);

    document.documentElement.lang = locale;
};

export const I18nProvider = ({ children }) => {
    const [locale, setLocaleState] = useState(detectInitialLocale);

    // Apply lang & dir whenever locale changes
    useEffect(() => {
        if (typeof document === "undefined") return;
        applyHtmlAttrs(locale);
        try { localStorage.setItem(STORAGE_KEY, locale); } catch { /* ignore */ }
        updateHreflangTags(locale);
    }, [locale]);

    // Also update hreflang when the URL path changes (SPA navigation)
    useEffect(() => {
        if (typeof window === "undefined") return;
        const onPopState = () => updateHreflangTags(locale);
        window.addEventListener("popstate", onPopState);
        return () => window.removeEventListener("popstate", onPopState);
    }, [locale]);

    const setLocale = useCallback((code) => {
        if (TRANSLATIONS[code]) setLocaleState(code);
    }, []);

    const t = useCallback(
        (key, vars = {}) => {
            const dict = TRANSLATIONS[locale] || TRANSLATIONS[DEFAULT_LOCALE];
            const fallback = TRANSLATIONS[DEFAULT_LOCALE];
            let s = dict[key] || fallback[key] || key;
            Object.entries(vars).forEach(([k, v]) => {
                s = s.replace(new RegExp(`\\{${k}\\}`, "g"), v);
            });
            return s;
        },
        [locale]
    );

    const dir = RTL_LOCALES.includes(locale) ? "rtl" : "ltr";

    const value = useMemo(() => ({ locale, dir, setLocale, t, locales: LOCALES }), [locale, dir, setLocale, t]);
    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
export const useT = () => useI18n().t;
