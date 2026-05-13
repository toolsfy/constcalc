import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { getPost, blogPosts } from "../data/blog";
import { getCalculatorById } from "../data/calculators";
import { setSEO, setStructuredData } from "../lib/seo";
import { ArrowLeft, ArrowRight, Calculator } from "@phosphor-icons/react";

export const BlogPost = () => {
    const { slug } = useParams();
    const post = getPost(slug);

    useEffect(() => {
        if (!post) return;
        setSEO({
            title: post.title,
            description: post.excerpt,
            canonical: `https://calcstructcost.com/blog/${post.slug}`,
            ogImage: post.cover,
        });
        setStructuredData({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.title,
            datePublished: post.date,
            author: { "@type": "Organization", name: post.author },
            image: post.cover,
        });
    }, [post]);

    if (!post) {
        return (
            <Layout>
                <div className="mx-auto max-w-3xl px-6 py-24 text-center">
                    <h2 className="font-display text-3xl font-black">Article not found</h2>
                    <Link to="/blog" className="mt-6 inline-block text-amber-600 underline">Back to blog</Link>
                </div>
            </Layout>
        );
    }

    const related = getCalculatorById(post.relatedCalcId);
    const more = blogPosts.filter((p) => p.slug !== slug).slice(0, 3);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Blog", to: "/blog" }, { name: post.title.length > 40 ? post.title.slice(0, 40) + "…" : post.title }]} />

            <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-16">
                <Link to="/blog" data-testid="blog-back" className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400">
                    <ArrowLeft size={12} weight="bold" /> All articles
                </Link>
                <p className="mt-6 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    {post.author} · {post.readTime}
                </p>
                <h1 className="mt-3 font-display text-3xl font-black leading-tight tracking-tighter sm:text-4xl lg:text-5xl">
                    {post.title}
                </h1>
                <p className="mt-3 text-muted-foreground">{post.excerpt}</p>
                <p className="mt-2 font-mono text-xs text-muted-foreground">
                    {new Date(post.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
                </p>

                <div className="mt-8 aspect-[16/9] overflow-hidden border border-border bg-slate-200">
                    <img src={post.cover} alt={post.title} loading="lazy" className="h-full w-full object-cover" />
                </div>

                <div className="mt-10 space-y-5">
                    {post.content.map((blk, i) => {
                        if (blk.type === "h2")
                            return (
                                <h2 key={i} className="mt-8 font-display text-2xl font-black tracking-tight">
                                    {blk.text}
                                </h2>
                            );
                        if (blk.type === "h3")
                            return (
                                <h3 key={i} className="mt-6 font-display text-xl font-bold tracking-tight">
                                    {blk.text}
                                </h3>
                            );
                        if (blk.type === "ul")
                            return (
                                <ul key={i} className="ml-6 list-disc space-y-1.5 text-base leading-relaxed text-foreground/90">
                                    {(blk.items || []).map((item, j) => (
                                        <li key={j}>{item}</li>
                                    ))}
                                </ul>
                            );
                        if (blk.type === "ol")
                            return (
                                <ol key={i} className="ml-6 list-decimal space-y-1.5 text-base leading-relaxed text-foreground/90">
                                    {(blk.items || []).map((item, j) => (
                                        <li key={j}>{item}</li>
                                    ))}
                                </ol>
                            );
                        if (blk.type === "callout")
                            return (
                                <div key={i} className="border-l-2 border-amber-500 bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-200">
                                    {blk.text}
                                </div>
                            );
                        if (blk.type === "code")
                            return (
                                <pre key={i} className="overflow-x-auto border border-border bg-secondary/60 p-4 font-mono text-sm text-amber-700 dark:text-amber-300">
                                    {blk.text}
                                </pre>
                            );
                        // Default: paragraph
                        return (
                            <p key={i} className="text-base leading-[1.8] text-foreground/90">
                                {blk.text}
                            </p>
                        );
                    })}
                </div>

                {related && (
                    <Link
                        to={related.customPath || `/calculator/${related.slug}`}
                        data-testid="post-related-calc"
                        className="mt-12 flex items-center gap-4 border border-amber-500 bg-amber-500/10 p-5 hover:bg-amber-500/20 transition-colors"
                    >
                        <span className="flex h-12 w-12 items-center justify-center border border-amber-500 bg-background">
                            <Calculator size={22} weight="bold" className="text-amber-600 dark:text-amber-400" />
                        </span>
                        <div className="flex-1">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-amber-700 dark:text-amber-300">Try the calculator</p>
                            <p className="font-display text-lg font-black tracking-tight">{related.title}</p>
                        </div>
                        <ArrowRight size={20} weight="bold" />
                    </Link>
                )}
            </article>

            {more.length > 0 && (
                <section className="border-t border-border bg-secondary/30">
                    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                        <h2 className="font-display text-2xl font-black tracking-tight">Continue reading</h2>
                        <div className="mt-6 grid gap-6 sm:grid-cols-3">
                            {more.map((p) => (
                                <Link key={p.slug} to={`/blog/${p.slug}`} className="group flex flex-col border border-border bg-card overflow-hidden hover:border-amber-500" data-testid={`more-post-${p.slug}`}>
                                    <img src={p.cover} alt={p.title} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                                    <div className="p-5">
                                        <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">{p.readTime}</p>
                                        <h3 className="mt-2 font-display text-base font-black tracking-tight group-hover:text-amber-600 dark:group-hover:text-amber-400">{p.title}</h3>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </Layout>
    );
};

export default BlogPost;
