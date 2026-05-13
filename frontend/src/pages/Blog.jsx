import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { blogPosts, getPostsSorted } from "../data/blog";
import { setSEO } from "../lib/seo";
import { ArrowRight, Article } from "@phosphor-icons/react";

export const Blog = () => {
    useEffect(() => {
        setSEO({
            title: "Blog — Construction & Engineering Tutorials",
            description:
                "Practical guides on construction estimation, mix design, voltage drop, rebar weight, stair design and more — from the CalcStructCost engineering desks.",
            canonical: "https://calcstructcost.com/blog",
            ogImage: "https://calcstructcost.com/og-image.png",
        });
    }, []);

    const sortedPosts = getPostsSorted();
    const [first, ...rest] = sortedPosts;

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Blog" }]} />

            <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                <p className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    <Article size={12} weight="bold" /> Field journal
                </p>
                <h1 className="font-display text-4xl font-black tracking-tighter sm:text-5xl lg:text-6xl">
                    Practical guides for engineers who don't have time to waste
                </h1>
                <p className="mt-4 max-w-2xl text-muted-foreground">
                    Estimation tips, code references, formula derivations and on-site shortcuts — from people who've built buildings, not just websites.
                </p>
            </section>

            {/* Hero post */}
            <section className="mx-auto w-full max-w-7xl px-4 md:px-6">
                <Link to={`/blog/${first.slug}`} data-testid={`blog-hero-${first.slug}`} className="group grid gap-0 overflow-hidden border border-border md:grid-cols-2">
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-200 md:aspect-auto">
                        <img
                            src={first.cover}
                            alt={first.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                    </div>
                    <div className="flex flex-col justify-center bg-card p-8 md:p-12">
                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                            Featured · {first.readTime}
                        </p>
                        <h2 className="mt-3 font-display text-2xl font-black leading-tight tracking-tight sm:text-3xl lg:text-4xl group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                            {first.title}
                        </h2>
                        <p className="mt-3 leading-relaxed text-muted-foreground">{first.excerpt}</p>
                        <div className="mt-5 flex items-center gap-3 border-t border-border pt-4 font-mono text-xs">
                            <span className="font-semibold">{first.author}</span>
                            <span className="text-muted-foreground">·</span>
                            <time dateTime={first.date} className="text-muted-foreground">
                                {new Date(first.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                            </time>
                        </div>
                        <span className="mt-6 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400 group-hover:gap-3 transition-all">
                            Read article <ArrowRight size={12} weight="bold" />
                        </span>
                    </div>
                </Link>
            </section>

            {/* Grid */}
            <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-testid="blog-grid">
                    {rest.map((p) => (
                        <Link
                            key={p.slug}
                            to={`/blog/${p.slug}`}
                            data-testid={`blog-card-${p.slug}`}
                            className="group flex flex-col overflow-hidden border border-border bg-card hover-lift hover:border-amber-500"
                        >
                            <div className="aspect-[16/10] overflow-hidden bg-slate-200">
                                <img
                                    src={p.cover}
                                    alt={p.title}
                                    loading="lazy"
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                                />
                            </div>
                            <div className="flex flex-1 flex-col p-5">
                                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">{p.readTime}</p>
                                <h3 className="mt-2 font-display text-lg font-black leading-tight tracking-tight group-hover:text-amber-600 dark:group-hover:text-amber-400">
                                    {p.title}
                                </h3>
                                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{p.excerpt}</p>
                                <p className="mt-auto pt-4 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                    {new Date(p.date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </Layout>
    );
};

export default Blog;
