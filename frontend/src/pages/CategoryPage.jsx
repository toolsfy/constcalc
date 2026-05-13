import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { CalculatorCard } from "../components/CalculatorCard";
import { categories, getCategory } from "../data/categories";
import { getByCategory } from "../data/calculators";
import { setSEO } from "../lib/seo";
import { PIcon } from "../components/PIcon";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { useT } from "../lib/i18n/I18nProvider";

export const CategoryPage = () => {
    const { slug } = useParams();
    const t = useT();
    const cat = getCategory(slug);
    const [q, setQ] = useState("");

    useEffect(() => {
        if (!cat) return;
        setSEO({
            title: `${cat.name} Calculators`,
            description: cat.description,
            canonical: `https://calcstructcost.com/category/${cat.slug}`,
            ogImage: "https://calcstructcost.com/og-image.png",
        });
    }, [cat]);

    const items = useMemo(() => {
        if (!cat) return [];
        const all = getByCategory(cat.id);
        if (!q) return all;
        const Q = q.toLowerCase();
        return all.filter(
            (c) =>
                c.title.toLowerCase().includes(Q) ||
                c.tags.some((tag) => tag.toLowerCase().includes(Q)) ||
                c.description.toLowerCase().includes(Q)
        );
    }, [cat, q]);

    if (!cat) {
        return (
            <Layout>
                <div className="mx-auto max-w-3xl px-6 py-24 text-center">
                    <h2 className="font-display text-3xl font-black">Category not found</h2>
                    <Link to="/" className="mt-6 inline-block text-amber-600 underline">{t("action_back")} {t("nav_home")}</Link>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <Breadcrumb items={[{ name: cat.name }]} />

            {/* HERO */}
            <section className="border-b border-border">
                <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-12 md:flex-row md:items-end md:justify-between md:px-6 md:py-16">
                    <div>
                        <span className={`mb-3 inline-flex items-center gap-2 border ${cat.border} ${cat.bg} px-3 py-1 font-mono text-[10px] uppercase tracking-widest ${cat.accent}`}>
                            <PIcon name={cat.icon} size={11} weight="bold" aria-hidden="true" /> {t("category_label")}
                        </span>
                        <h1 className="font-display text-4xl font-black tracking-tighter text-foreground sm:text-5xl lg:text-6xl" data-testid="cat-title">
                            {cat.name} Calculators
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                            {cat.description}
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="font-display text-5xl font-black tracking-tighter text-amber-600 dark:text-amber-400">
                            {String(getByCategory(cat.id).length).padStart(2, "0")}
                        </span>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                            {t("tools_in_category")}
                        </span>
                    </div>
                </div>
            </section>

            {/* FILTER */}
            <section className="border-b border-border bg-secondary/30">
                <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-4 md:px-6">
                    <div className="relative flex-1 max-w-md">
                        <MagnifyingGlass size={14} weight="bold" className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <input
                            type="text"
                            value={q}
                            onChange={(e) => setQ(e.target.value)}
                            placeholder={`${t("search_placeholder")} ${cat.name.toLowerCase()}…`}
                            data-testid="category-filter"
                            aria-label={`Filter ${cat.name} tools`}
                            className="h-10 w-full rounded-sm border border-border bg-background pl-9 pr-3 font-mono text-xs focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                        />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {items.length} {t("matches")}
                    </span>
                </div>
            </section>

            {/* GRID */}
            <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                {items.length === 0 ? (
                    <p className="text-center text-muted-foreground">{t("ui_no_results")}</p>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="category-grid">
                        {items.map((c) => (
                            <CalculatorCard key={c.id} calc={c} />
                        ))}
                    </div>
                )}
            </section>

            {/* OTHER CATEGORIES */}
            <section className="border-t border-border bg-secondary/30">
                <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                    <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Browse more</p>
                    <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Other categories</h2>
                    <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                        {categories.filter((c) => c.slug !== slug).map((c) => (
                            <Link key={c.slug} to={`/category/${c.slug}`} data-testid={`other-cat-${c.slug}`} className="flex items-center gap-3 border border-border bg-background p-4 hover:border-amber-500 transition-colors">
                                <span className={`flex h-10 w-10 items-center justify-center border ${c.border} ${c.bg}`} aria-hidden="true">
                                    <PIcon name={c.icon} size={16} weight="bold" className={c.accent} />
                                </span>
                                <span className="font-semibold">{c.name}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default CategoryPage;
