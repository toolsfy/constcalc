// CalcStructCost.com — 404 Not Found page
// Sets noindex to prevent crawling dead URLs.
// Offers site search to keep users engaged.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { SearchDialog } from "../components/SearchDialog";
import { setSEO } from "../lib/seo";
import { ArrowLeft, MagnifyingGlass, HardHat } from "@phosphor-icons/react";

export const NotFound = () => {
    const [searchOpen, setSearchOpen] = useState(false);

    useEffect(() => {
        // noindex on 404 pages
        setSEO({
            title: "404 — Page Not Found",
            description: "This page does not exist. Browse 159+ free construction and engineering calculators.",
        });
        // Set noindex meta
        let el = document.querySelector('meta[name="robots"]');
        if (!el) {
            el = document.createElement("meta");
            el.setAttribute("name", "robots");
            document.head.appendChild(el);
        }
        el.setAttribute("content", "noindex, follow");
        // Restore on unmount
        return () => {
            el?.setAttribute("content", "index, follow");
        };
    }, []);

    return (
        <Layout>
            <section className="mx-auto flex w-full max-w-3xl flex-col items-start gap-6 px-4 py-24 md:px-6 md:py-32">
                <div className="flex h-16 w-16 items-center justify-center border border-amber-500/40 bg-amber-500/10">
                    <HardHat size={32} weight="bold" className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                </div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Error 404</p>
                <h1 className="font-display text-5xl font-black tracking-tighter sm:text-7xl">Page not found</h1>
                <p className="text-base text-muted-foreground max-w-md">
                    The blueprint you're looking for doesn't exist. It may have been renamed or moved.
                </p>
                <div className="flex flex-wrap gap-3">
                    <Link
                        to="/"
                        className="inline-flex h-12 items-center gap-2 rounded-sm bg-amber-500 px-6 font-bold tracking-tight text-slate-900 hover:bg-amber-400 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                    >
                        <ArrowLeft size={16} weight="bold" aria-hidden="true" /> Back home
                    </Link>
                    <button
                        onClick={() => setSearchOpen(true)}
                        className="inline-flex h-12 items-center gap-2 rounded-sm border border-border bg-background px-6 font-semibold hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 focus-visible:outline-none transition-colors"
                        aria-label="Open search"
                    >
                        <MagnifyingGlass size={16} weight="bold" aria-hidden="true" /> Search calculators
                    </button>
                </div>
                <p className="font-mono text-xs text-muted-foreground">
                    Looking for a specific tool? Try{" "}
                    <Link to="/sitemap" className="text-amber-600 dark:text-amber-400 underline underline-offset-2 hover:no-underline">
                        the sitemap
                    </Link>
                    .
                </p>
            </section>
            <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
        </Layout>
    );
};

export default NotFound;
