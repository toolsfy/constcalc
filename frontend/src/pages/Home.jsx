import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { CategoryCard } from "../components/CategoryCard";
import { CalculatorCard } from "../components/CalculatorCard";
import { SectionHeader } from "../components/SectionHeader";
import { SearchDialog } from "../components/SearchDialog";
import { useT } from "../lib/i18n/I18nProvider";
import {
    calculators,
    trending,
    popular,
    featured,
    recentlyAdded,
} from "../data/calculators";
import { categories } from "../data/categories";

const TOTAL = calculators.length;
import { setSEO, setStructuredData } from "../lib/seo";
import {
    ArrowRight,
    Flame,
    Star,
    Sparkle,
    SealCheck,
    HardHat,
    MagnifyingGlass,
    Hammer,
    Lightning,
    Calculator as CalcIcon,
    CheckCircle,
} from "@phosphor-icons/react";
import { PIcon } from "../components/PIcon";

const stats = (t) => [
    { label: t("stats_calculators_online"), value: `${calculators.length}+` },
    { label: t("stats_categories"), value: String(categories.length).padStart(2, "0") },
    { label: "Free Forever", value: "100 %" },
    { label: "Privacy", value: "On-device" },
];

export const Home = () => {
    const t = useT();
    useEffect(() => {
        setSEO({
            title: "Free Construction & Engineering Calculators",
            description:
                `${calculators.length}+ free, accurate construction & cost calculators for concrete, brick, paint, steel, voltage drop, plumbing, building cost, loan EMI and contractor profit. Built for engineers, builders and contractors.`,
            canonical: "https://calcstructcost.com/",
            ogImage: "https://calcstructcost.com/og-image.png",
        });
        setStructuredData({
            "@context": "https://schema.org",
            "@type": "ItemList",
            itemListElement: calculators.map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `https://calcstructcost.com/calculator/${c.slug}`,
                name: c.title,
            })),
        });
    }, []);

    return (
        <Layout>
            {/* HERO */}
            <section className="relative overflow-hidden border-b border-border">
                <div className="absolute inset-0 blueprint-grid opacity-[0.4] dark:opacity-[0.15] pointer-events-none" />
                <div className="relative mx-auto grid w-full max-w-7xl gap-12 px-4 py-16 md:px-6 md:py-24 lg:grid-cols-12 lg:items-center">
                    <div className="lg:col-span-7">
                        <p className="mb-4 inline-flex items-center gap-2 border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-amber-700 dark:text-amber-300" data-testid="hero-kicker">
                            <HardHat size={12} weight="bold" /> Trusted by 12 000+ builders worldwide
                        </p>
                        <h1 className="font-display text-4xl font-black leading-[0.95] tracking-tighter text-foreground sm:text-5xl lg:text-6xl xl:text-7xl" data-testid="hero-title">
                            {TOTAL}+ precise calculators for the
                            <span className="block text-amber-600 dark:text-amber-400">people who actually build.</span>
                        </h1>
                        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                            Concrete volume, brick count, voltage drop, pump power, building cost — every formula a field engineer uses, packed into clean, fast, no-signup calculators that run entirely in your browser.
                        </p>
                        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                            <a
                                href="#categories"
                                data-testid="hero-cta-primary"
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-sm bg-amber-500 px-6 font-bold tracking-tight text-slate-900 hover:bg-amber-400 transition-colors"
                            >
                                {t("cta_browse_all")} <ArrowRight size={16} weight="bold" aria-hidden="true" />
                            </a>
                            <Link
                                to="/calculator/concrete-volume-calculator"
                                data-testid="hero-cta-secondary"
                                className="inline-flex h-12 items-center justify-center gap-2 rounded-sm border border-border bg-background px-6 font-semibold hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                            >
                                Try Concrete Calculator
                            </Link>
                        </div>

                        {/* Live mini-stats */}
                        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border md:grid-cols-4">
                            {stats(t).map((s) => (
                                <div key={s.label} className="bg-background p-4">
                                    <dd className="font-display text-2xl font-black tabular-nums text-foreground">{s.value}</dd>
                                    <dt className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{s.label}</dt>
                                </div>
                            ))}
                        </dl>
                    </div>

                    {/* Hero card — search + popular */}
                    <div className="lg:col-span-5">
                        <div className="relative border border-border bg-card shadow-[0_24px_48px_-24px_rgba(245,158,11,0.25)]" data-testid="hero-search-card">
                            <div className="flex items-center justify-between border-b border-border bg-secondary/40 px-4 py-2.5">
                                <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
                                    /search/calculators
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-amber-500" />
                                    <span className="h-2 w-2 rounded-full bg-amber-500/40" />
                                    <span className="h-2 w-2 rounded-full bg-amber-500/40" />
                                </span>
                            </div>
                            <div className="p-5">
                                <SearchDialog embedded={true} />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* CATEGORIES */}
            <section id="categories" className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-24">
                <SectionHeader
                    kicker={`${String(categories.length).padStart(2, "0")} categories`}
                    title="Pick a category and start calculating"
                    subtitle="Each category bundles every-day formulas an engineer or estimator reaches for. Click any card to view its calculators."
                />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="categories-grid">
                    {categories.map((c) => (
                        <CategoryCard key={c.slug} category={c} />
                    ))}
                </div>
            </section>

            {/* TRENDING */}
            <section className="border-y border-border bg-secondary/30">
                <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-20">
                    <SectionHeader
                        kicker="Trending now"
                        title="What everyone's calculating this week"
                        subtitle="Fresh from our request logs — the calculators saving the most time on active job sites right now."
                    >
                        <span className="hidden md:inline-flex h-9 items-center gap-2 border border-amber-500 px-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                            <Flame size={12} weight="bold" /> Live ranking
                        </span>
                    </SectionHeader>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-testid="trending-grid">
                        {trending().slice(0, 8).map((c) => (
                            <CalculatorCard key={c.id} calc={c} badge="Trending" />
                        ))}
                    </div>
                </div>
            </section>

            {/* POPULAR */}
            <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-20">
                <SectionHeader
                    kicker="All-time favorites"
                    title="Popular calculators"
                    subtitle="Battle-tested by site engineers, contractors and estimators across thousands of projects."
                >
                    <Link to="/category/construction" className="inline-flex h-9 items-center gap-2 border border-border px-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors" data-testid="popular-cta">
                        <Star size={12} weight="bold" /> View all
                    </Link>
                </SectionHeader>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="popular-grid">
                    {popular().slice(0, 8).map((c) => (
                        <CalculatorCard key={c.id} calc={c} badge="Popular" />
                    ))}
                </div>
            </section>

            {/* FEATURED — large editorial */}
            <section className="border-t border-border bg-slate-950 text-slate-100">
                <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-24">
                    <p className="mb-4 inline-flex items-center gap-2 border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.25em] text-amber-300">
                        <SealCheck size={12} weight="bold" /> Featured this month
                    </p>
                    <h2 className="font-display text-3xl font-black tracking-tighter text-white sm:text-4xl lg:text-5xl">
                        Hand-picked calculators we love
                    </h2>
                    <p className="mt-3 max-w-2xl text-slate-400">
                        Curated for clarity, accuracy and the kind of edge cases that catch out junior engineers.
                    </p>
                    <div className="mt-10 grid gap-6 lg:grid-cols-2">
                        {featured().slice(0, 4).map((c) => (
                            <Link
                                key={c.id}
                                to={c.customPath || `/calculator/${c.slug}`}
                                data-testid={`featured-${c.id}`}
                                className="group flex items-start gap-5 border border-slate-800 bg-slate-900/50 p-6 hover-lift hover:border-amber-400"
                            >
                                <span className={`flex h-14 w-14 shrink-0 items-center justify-center border ${c.iconBg.replace("bg-", "border-").replace("/40", "/20")} ${c.iconBg}`}>
                                    <PIcon name={c.icon} size={26} weight="bold" className={c.iconColor} />
                                </span>
                                <div className="flex-1">
                                    <h3 className="font-display text-xl font-black tracking-tight text-white group-hover:text-amber-400 transition-colors">{c.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-400">{c.description}</p>
                                    <p className="mt-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber-400 group-hover:gap-3 transition-all">
                                        Open calculator <ArrowRight size={11} weight="bold" />
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* RECENTLY ADDED */}
            <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-20">
                <SectionHeader
                    kicker="Fresh off the press"
                    title="Recently added"
                    subtitle="New calculators ship every Friday. Subscribe in the footer to be notified first."
                >
                    <span className="hidden md:inline-flex h-9 items-center gap-2 border border-amber-500 px-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                        <Sparkle size={12} weight="bold" /> Just shipped
                    </span>
                </SectionHeader>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="recent-grid">
                    {recentlyAdded().slice(0, 8).map((c) => (
                        <CalculatorCard key={c.id} calc={c} badge="New" />
                    ))}
                </div>
            </section>

            {/* WHY US — value props */}
            <section className="border-t border-border bg-secondary/30">
                <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-24">
                    <SectionHeader
                        kicker="Why CalcStructCost"
                        title="Built for the field, not for the marketing brochure"
                    />
                    <div className="grid gap-0 border border-border md:grid-cols-3">
                        {[
                            { icon: "Lightning", title: "Instant calculations", body: "Everything runs in your browser. No latency, no server round-trips, no tracking." },
                            { icon: "SealCheck", title: "Verified formulas", body: "Each calculator cites the standard or textbook formula it implements — IS 456, IEC 60364, NEC, ASHRAE." },
                            { icon: "Hammer", title: "Field-tested defaults", body: "Sensible default values match real construction practice — so you can sanity-check in seconds." },
                        ].map((v, i) => (
                            <div key={i} className={`flex flex-col gap-4 p-8 ${i < 2 ? "border-b md:border-b-0 md:border-r border-border" : ""}`}>
                                <span className="flex h-12 w-12 items-center justify-center border border-amber-500 bg-amber-500/10">
                                    <PIcon name={v.icon} size={22} weight="bold" className="text-amber-600 dark:text-amber-400" />
                                </span>
                                <div>
                                    <h3 className="font-display text-lg font-black tracking-tight">{v.title}</h3>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className="border-t border-border">
                <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 py-16 md:flex-row md:items-center md:px-6 md:py-20">
                    <div>
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Get started</p>
                        <h2 className="font-display text-3xl font-black tracking-tighter sm:text-4xl">
                            Ready to crunch your next estimate?
                        </h2>
                        <p className="mt-2 max-w-2xl text-muted-foreground">All {TOTAL} calculators are free, instant, and respect your privacy. Pick one and you'll have an answer in seconds.</p>
                    </div>
                    <Link
                        to="/calculator/concrete-volume-calculator"
                        data-testid="final-cta"
                        className="inline-flex h-14 items-center gap-2 rounded-sm bg-amber-500 px-7 text-base font-bold tracking-tight text-slate-900 hover:bg-amber-400"
                    >
                        Open Concrete Calculator <ArrowRight size={18} weight="bold" />
                    </Link>
                </div>
            </section>
        </Layout>
    );
};

export default Home;
