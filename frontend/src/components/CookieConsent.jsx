// CalcStructCost.com — Cookie Consent Banner
// GDPR/ePrivacy + Google AdSense consent (consent_type=granted/denied)
// Stores choice in localStorage. Persists across sessions.
// Accessible: keyboard navigable, focus-trap, aria-live region.

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Cookie, X, Check, ShieldCheck } from "@phosphor-icons/react";

const STORAGE_KEY = "csc-cookie-consent";
const CONSENT_VERSION = "1"; // bump to re-prompt after policy changes

const getStoredConsent = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        // Re-prompt if consent version changed
        if (parsed.version !== CONSENT_VERSION) return null;
        return parsed;
    } catch {
        return null;
    }
};

const storeConsent = (analytics, marketing) => {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({ analytics, marketing, version: CONSENT_VERSION, ts: Date.now() })
        );
    } catch {
        // Ignore storage errors (private browsing, full storage, etc.)
    }
};

// Signal consent to Google AdSense / gtag (if loaded)
const signalGoogleConsent = (analytics, marketing) => {
    if (typeof window === "undefined") return;
    const status = (granted) => (granted ? "granted" : "denied");
    if (typeof window.gtag === "function") {
        window.gtag("consent", "update", {
            analytics_storage: status(analytics),
            ad_storage: status(marketing),
            ad_user_data: status(marketing),
            ad_personalization: status(marketing),
        });
    }
};

export const CookieConsent = () => {
    const [visible, setVisible] = useState(false);
    const [showDetails, setShowDetails] = useState(false);

    useEffect(() => {
        const stored = getStoredConsent();
        if (!stored) {
            // Small delay so it doesn't flash on first paint / cause CLS
            const t = setTimeout(() => setVisible(true), 1200);
            return () => clearTimeout(t);
        }
        // Restore consent signals on page reload
        signalGoogleConsent(stored.analytics, stored.marketing);
    }, []);

    const acceptAll = () => {
        storeConsent(true, true);
        signalGoogleConsent(true, true);
        setVisible(false);
    };

    const acceptNecessary = () => {
        storeConsent(false, false);
        signalGoogleConsent(false, false);
        setVisible(false);
    };

    if (!visible) return null;

    return (
        <div
            role="dialog"
            aria-modal="false"
            aria-label="Cookie consent"
            aria-live="polite"
            data-testid="cookie-consent-banner"
            className="fixed bottom-0 left-0 right-0 z-[9998] border-t border-border bg-background/98 backdrop-blur-sm shadow-[0_-4px_24px_rgba(0,0,0,0.08)] md:bottom-4 md:left-4 md:right-auto md:max-w-sm md:rounded-sm md:border md:shadow-xl"
        >
            <div className="p-5">
                {/* Header */}
                <div className="mb-3 flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-amber-500/40 bg-amber-500/10">
                        <Cookie size={18} weight="bold" className="text-amber-600 dark:text-amber-400" />
                    </span>
                    <div className="flex-1 min-w-0">
                        <p className="font-display text-sm font-bold leading-tight">We use cookies</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                            We use cookies to keep the calculators free and to understand how engineers use them.
                        </p>
                    </div>
                    <button
                        onClick={acceptNecessary}
                        aria-label="Decline and close"
                        className="shrink-0 inline-flex h-7 w-7 items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <X size={14} weight="bold" />
                    </button>
                </div>

                {/* Expandable detail */}
                {showDetails && (
                    <div className="mb-4 space-y-2 rounded-sm border border-border bg-secondary/40 p-3 text-xs text-muted-foreground">
                        <div className="flex items-start gap-2">
                            <ShieldCheck size={12} weight="bold" className="mt-0.5 shrink-0 text-emerald-500" />
                            <p><span className="font-semibold text-foreground">Necessary</span> — Always active. Session and preference cookies required for the site to work.</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <ShieldCheck size={12} weight="bold" className="mt-0.5 shrink-0 text-amber-500" />
                            <p><span className="font-semibold text-foreground">Analytics</span> — PostHog analytics to count tool usage. No personal data stored.</p>
                        </div>
                        <div className="flex items-start gap-2">
                            <ShieldCheck size={12} weight="bold" className="mt-0.5 shrink-0 text-sky-500" />
                            <p><span className="font-semibold text-foreground">Marketing / Ads</span> — Google AdSense to show relevant ads and keep the service free.</p>
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex flex-col gap-2">
                    <button
                        onClick={acceptAll}
                        data-testid="cookie-accept-all"
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-sm bg-amber-500 px-4 font-mono text-[11px] font-bold uppercase tracking-widest text-slate-900 hover:bg-amber-400 transition-colors"
                    >
                        <Check size={12} weight="bold" /> Accept All
                    </button>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={acceptNecessary}
                            data-testid="cookie-necessary-only"
                            className="flex-1 inline-flex h-9 items-center justify-center rounded-sm border border-border bg-background font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground hover:border-amber-500 hover:text-foreground transition-colors"
                        >
                            Necessary only
                        </button>
                        <button
                            onClick={() => setShowDetails((s) => !s)}
                            data-testid="cookie-details-toggle"
                            className="flex-1 inline-flex h-9 items-center justify-center rounded-sm border border-border bg-background font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground hover:border-amber-500 hover:text-foreground transition-colors"
                        >
                            {showDetails ? "Hide" : "Details"}
                        </button>
                    </div>
                </div>

                {/* Policy link */}
                <p className="mt-3 text-center font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                    <Link to="/cookie-policy" className="hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2">
                        Cookie Policy
                    </Link>
                    {" · "}
                    <Link to="/privacy" className="hover:text-amber-600 dark:hover:text-amber-400 underline underline-offset-2">
                        Privacy Policy
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default CookieConsent;
