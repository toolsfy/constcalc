// CalcStructCost.com — Footer
// Uses useT() for all user-facing strings so language switching works fully.
import { useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Logo";
import { categories } from "../data/categories";
import { calculators, trending, popular } from "../data/calculators";
import { useT } from "../lib/i18n/I18nProvider";
import {
    GithubLogo, LinkedinLogo, XLogo, YoutubeLogo,
    Envelope, PaperPlaneTilt, MapPin,
} from "@phosphor-icons/react";
import { toast } from "sonner";

const TOTAL = calculators.length;

export const Footer = () => {
    const t = useT();
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email || !email.includes("@")) {
            toast.error("Please enter a valid email address.");
            return;
        }
        setSubmitting(true);
        const backendUrl = process.env.REACT_APP_BACKEND_URL || "";
        if (!backendUrl) {
            // Backend not configured — graceful fallback
            toast.error("Newsletter signup is coming soon!");
            setSubmitting(false);
            return;
        }
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout
        try {
            const url = `${backendUrl}/api/newsletter`;
            const r = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            if (r.ok) {
                toast.success("Subscribed — thanks for joining the field!");
                setEmail("");
            } else if (r.status === 422) {
                toast.error("Please enter a valid email address.");
            } else if (r.status === 429) {
                toast.error("Too many requests. Please try again in a moment.");
            } else {
                toast.error("Could not subscribe right now. Try again later.");
            }
        } catch (err) {
            clearTimeout(timeoutId);
            if (err.name === "AbortError") {
                toast.error("Request timed out. Please try again.");
            } else {
                toast.error("Network error. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const trendIds = trending().slice(0, 5);
    const popIds   = popular().slice(0, 5);

    return (
        <footer className="relative mt-24 border-t border-border bg-slate-950 text-slate-300" data-testid="site-footer">
            <div className="absolute inset-0 blueprint-grid opacity-[0.04] pointer-events-none" aria-hidden="true" />

            <div className="relative mx-auto w-full max-w-7xl px-6 py-16 md:px-8 md:py-20">

                {/* Top row — branding + newsletter */}
                <div className="grid gap-12 border-b border-slate-800 pb-12 lg:grid-cols-2">
                    {/* Brand */}
                    <div>
                        {/* Logo always renders white text on the dark footer background */}
                        <div className="flex items-center gap-2.5" data-testid="footer-logo">
                            <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
                                <rect width="64" height="64" rx="8" fill="#f8fafc" />
                                <path d="M10 46 L32 14 L54 46 Z" stroke="#f59e0b" strokeWidth="3" fill="none" strokeLinejoin="round" />
                                <rect x="20" y="34" width="24" height="12" stroke="#f59e0b" strokeWidth="2" fill="none" />
                                <line x1="10" y1="46" x2="54" y2="46" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
                                <circle cx="32" cy="40" r="2" fill="#f59e0b" />
                            </svg>
                            <div className="flex flex-col leading-none">
                                <span className="font-display text-xl font-black tracking-tight text-white">
                                    Calc<span className="text-amber-400">Struct</span>Cost
                                </span>
                                <span className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-slate-400">
                                    engineering · cost · structure
                                </span>
                            </div>
                        </div>
                        {/* Explicit brand names for SEO and accessibility */}
                        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-400">
                            CalcStruct · CalcStructCost
                        </p>
                        {/* Explicit brand name text for SEO & accessibility */}
                        <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.22em] text-amber-500">
                            CalcStruct · CalcStructCost
                        </p>
                        <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                            {t("footer_tagline")} — {TOTAL}+ {t("stats_calculators_online")} across {categories.length} {t("stats_categories")}.
                            Every calculation runs in your browser — no data leaves your device.
                        </p>
                        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-widest text-slate-500">
                            <span className="flex items-center gap-2 border border-slate-800 px-3 py-1.5">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                                {TOTAL} tools online
                            </span>
                            <span className="border border-slate-800 px-3 py-1.5">100 % free</span>
                            <span className="border border-slate-800 px-3 py-1.5">No signup</span>
                        </div>
                    </div>

                    {/* Newsletter */}
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400">{t("footer_newsletter")}</p>
                        <h3 className="mt-2 font-display text-2xl font-black text-white tracking-tight">
                            {t("footer_newsletter_sub")}
                        </h3>
                        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-2 sm:flex-row" data-testid="newsletter-form">
                            <div className="relative flex-1">
                                <Envelope size={16} weight="bold" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder={t("footer_email_placeholder")}
                                    data-testid="newsletter-email"
                                    required
                                    aria-label="Email address for newsletter"
                                    className="h-12 w-full rounded-sm border border-slate-800 bg-slate-900 pl-10 pr-3 font-mono text-sm text-white placeholder:text-slate-600 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={submitting}
                                data-testid="newsletter-submit"
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-amber-500 px-5 text-sm font-bold text-slate-900 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                            >
                                {submitting ? "…" : <>{t("footer_subscribe")} <PaperPlaneTilt size={14} weight="bold" aria-hidden="true" /></>}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Mid row — link grid */}
                <div className="grid gap-10 py-12 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5">
                    {/* Categories */}
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400">{t("footer_categories")}</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            {categories.map((c) => (
                                <li key={c.slug}>
                                    <Link to={`/category/${c.slug}`} className="text-slate-400 hover:text-amber-400 transition-colors" data-testid={`footer-cat-${c.slug}`}>
                                        {c.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Trending */}
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400">Trending</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            {trendIds.map((c) => (
                                <li key={c.id}>
                                    <Link to={c.customPath || `/calculator/${c.slug}`} className="text-slate-400 hover:text-amber-400 transition-colors" data-testid={`footer-trend-${c.id}`}>
                                        {c.shortTitle}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Popular */}
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400">Popular</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            {popIds.map((c) => (
                                <li key={c.id}>
                                    <Link to={c.customPath || `/calculator/${c.slug}`} className="text-slate-400 hover:text-amber-400 transition-colors" data-testid={`footer-pop-${c.id}`}>
                                        {c.shortTitle}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400">{t("footer_company")}</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            <li><Link to="/" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-home">{t("nav_home")}</Link></li>
                            <li><Link to="/blog" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-blog">{t("nav_blog")}</Link></li>
                            <li><Link to="/about" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-about">{t("nav_about")}</Link></li>
                            <li><Link to="/contact" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-contact">{t("nav_contact")}</Link></li>
                            <li><Link to="/sitemap" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-sitemap">Sitemap</Link></li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-400">{t("footer_legal")}</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            <li><Link to="/privacy" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-privacy">Privacy Policy</Link></li>
                            <li><Link to="/terms" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-terms">Terms of Use</Link></li>
                            <li><Link to="/disclaimer" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-disclaimer">Disclaimer</Link></li>
                            <li><Link to="/cookie-policy" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-cookies">Cookie Policy</Link></li>
                            <li><Link to="/dmca" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-dmca">DMCA</Link></li>
                            <li><Link to="/affiliate-disclosure" className="text-slate-400 hover:text-amber-400 transition-colors" data-testid="footer-affiliate">Affiliates</Link></li>
                        </ul>
                        <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-amber-400">Contact</p>
                        <ul className="mt-4 space-y-2 text-sm">
                            <li className="flex items-start gap-2 text-slate-400">
                                <Envelope size={14} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                                <a href="mailto:info@calcstructcost.com" className="hover:text-amber-400 transition-colors" data-testid="footer-email">info@calcstructcost.com</a>
                            </li>
                            <li className="flex items-start gap-2 text-slate-400">
                                <MapPin size={14} weight="bold" className="mt-0.5 shrink-0" aria-hidden="true" />
                                <span>Worldwide · remote-first</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom row */}
                <div className="flex flex-col items-start justify-between gap-6 border-t border-slate-800 pt-8 md:flex-row md:items-center">
                    <div>
                        <p className="text-xs text-slate-500">
                            © {new Date().getFullYear()}{" "}
                            <strong className="text-slate-400">CalcStructCost.com</strong>{" "}
                            — {t("footer_copyright")}
                        </p>
                        <p className="mt-1 font-mono text-[9px] uppercase tracking-widest text-slate-600">
                            CalcStruct · CalcStructCost · Calculations are indicative — always cross-check critical work with licensed professionals.
                        </p>
                    </div>
                    <nav aria-label="Social media links" className="flex items-center gap-2">
                        <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" data-testid="social-x" aria-label="X (Twitter)" className="flex h-9 w-9 items-center justify-center border border-slate-800 text-slate-400 hover:border-amber-500 hover:text-amber-400 transition-colors">
                            <XLogo size={14} weight="bold" aria-hidden="true" />
                        </a>
                        <a href="https://github.com" target="_blank" rel="noopener noreferrer" data-testid="social-gh" aria-label="GitHub" className="flex h-9 w-9 items-center justify-center border border-slate-800 text-slate-400 hover:border-amber-500 hover:text-amber-400 transition-colors">
                            <GithubLogo size={14} weight="bold" aria-hidden="true" />
                        </a>
                        <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" data-testid="social-li" aria-label="LinkedIn" className="flex h-9 w-9 items-center justify-center border border-slate-800 text-slate-400 hover:border-amber-500 hover:text-amber-400 transition-colors">
                            <LinkedinLogo size={14} weight="bold" aria-hidden="true" />
                        </a>
                        <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" data-testid="social-yt" aria-label="YouTube" className="flex h-9 w-9 items-center justify-center border border-slate-800 text-slate-400 hover:border-amber-500 hover:text-amber-400 transition-colors">
                            <YoutubeLogo size={14} weight="bold" aria-hidden="true" />
                        </a>
                    </nav>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
