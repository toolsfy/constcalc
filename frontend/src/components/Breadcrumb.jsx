// CalcStructCost.com — Breadcrumb component
// Uses react-router Link for SPA navigation.
// Injects BreadcrumbList JSON-LD via document.head (avoids invalid <script> inside <nav>).
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { CaretRight, House } from "@phosphor-icons/react";
import { setStructuredData, buildBreadcrumbSchema } from "../lib/seo";

export const Breadcrumb = ({ items = [] }) => {
    useEffect(() => {
        setStructuredData(buildBreadcrumbSchema(items), "breadcrumb-jsonld");
    }, [items]);

    return (
        <nav aria-label="Breadcrumb" data-testid="breadcrumb" className="border-b border-border bg-secondary/30">
            <ol className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-1.5 px-4 py-3 font-mono text-[11px] uppercase tracking-widest text-muted-foreground md:px-6">
                <li>
                    <Link
                        to="/"
                        className="flex items-center gap-1 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                        aria-label="Home"
                    >
                        <House size={12} weight="bold" aria-hidden="true" />
                        <span>Home</span>
                    </Link>
                </li>
                {items.map((it, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                        <CaretRight size={10} weight="bold" aria-hidden="true" />
                        {it.to ? (
                            <Link
                                to={it.to}
                                className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                            >
                                {it.name}
                            </Link>
                        ) : (
                            <span className="text-foreground" aria-current="page">{it.name}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
};

export default Breadcrumb;
