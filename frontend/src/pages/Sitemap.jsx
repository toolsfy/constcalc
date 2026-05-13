import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { setSEO } from "../lib/seo";
import { calculators } from "../data/calculators";
import { categories } from "../data/categories";
import { blogPosts } from "../data/blog";
import { getByCategory } from "../data/calculators";

export const Sitemap = () => {
    useEffect(() => {
        setSEO({
            title: "Sitemap",
            description: "Complete sitemap of CalcStructCost.com — every calculator, blog post and policy page.",
            canonical: "https://calcstructcost.com/sitemap",
        });
    }, []);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Sitemap" }]} />
            <article className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-24">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">All pages</p>
                <h1 className="mt-2 font-display text-4xl font-black tracking-tighter sm:text-5xl">Sitemap</h1>

                <div className="mt-12 grid gap-12 lg:grid-cols-3">
                    <div>
                        <h2 className="font-mono text-[11px] uppercase tracking-widest text-foreground border-b border-border pb-2">Site</h2>
                        <ul className="mt-4 space-y-1.5 text-sm">
                            <li><Link to="/" className="hover:text-amber-600 dark:hover:text-amber-400">Home</Link></li>
                            <li><Link to="/blog" className="hover:text-amber-600 dark:hover:text-amber-400">Blog</Link></li>
                            <li><Link to="/about" className="hover:text-amber-600 dark:hover:text-amber-400">About</Link></li>
                            <li><Link to="/contact" className="hover:text-amber-600 dark:hover:text-amber-400">Contact</Link></li>
                            <li><Link to="/privacy" className="hover:text-amber-600 dark:hover:text-amber-400">Privacy</Link></li>
                            <li><Link to="/terms" className="hover:text-amber-600 dark:hover:text-amber-400">Terms</Link></li>
                        </ul>

                        <h2 className="mt-10 font-mono text-[11px] uppercase tracking-widest text-foreground border-b border-border pb-2">Blog Articles</h2>
                        <ul className="mt-4 space-y-1.5 text-sm">
                            {blogPosts.map((p) => (
                                <li key={p.slug}><Link to={`/blog/${p.slug}`} className="hover:text-amber-600 dark:hover:text-amber-400">{p.title}</Link></li>
                            ))}
                        </ul>
                    </div>

                    {categories.map((c) => (
                        <div key={c.slug}>
                            <h2 className="font-mono text-[11px] uppercase tracking-widest text-foreground border-b border-border pb-2">
                                {c.name} ({getByCategory(c.id).length})
                            </h2>
                            <ul className="mt-4 space-y-1.5 text-sm">
                                <li><Link to={`/category/${c.slug}`} className="font-semibold text-amber-600 dark:text-amber-400">All {c.name} →</Link></li>
                                {getByCategory(c.id).map((calc) => (
                                    <li key={calc.id}>
                                        <Link
                                            to={calc.customPath || `/calculator/${calc.slug}`}
                                            className="hover:text-amber-600 dark:hover:text-amber-400"
                                        >
                                            {calc.title}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </article>
        </Layout>
    );
};

export default Sitemap;
