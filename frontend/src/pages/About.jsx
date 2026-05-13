import { useEffect } from "react";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { setSEO } from "../lib/seo";
import { Hammer, Compass, Lightning, SealCheck } from "@phosphor-icons/react";
import { calculators } from "../data/calculators";
import { categories } from "../data/categories";

export const About = () => {
    useEffect(() => {
        setSEO({
            title: "About Us",
            ogImage: "https://calcstructcost.com/og-image.png",
            description: "CalcStructCost is a free, ad-supported library of construction and engineering calculators built by field engineers, for field engineers.",
            canonical: "https://calcstructcost.com/about",
        });
    }, []);

    const values = [
        { icon: "Hammer", title: "Built on real sites", body: "Every calculator was inspired by a problem we hit on a real construction project — never by a marketing brief." },
        { icon: "SealCheck", title: "Verified by codes", body: "Formulas reference IS 456, IEC 60364, NEC, ASTM, ASHRAE and other recognised standards. We cite our sources." },
        { icon: "Lightning", title: "Browser-only", body: "No data leaves your device. Everything runs locally — perfect for confidential bids and remote sites." },
        { icon: "Compass", title: "Open improvement", body: "Found a bug or want a calculator we don't have? Drop us a line and we'll add it. Many of our tools are user requests." },
    ];

    return (
        <Layout>
            <Breadcrumb items={[{ name: "About" }]} />

            <section className="border-b border-border">
                <div className="mx-auto w-full max-w-4xl px-4 py-16 md:px-6 md:py-24">
                    <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">About CalcStructCost</p>
                    <h1 className="font-display text-4xl font-black tracking-tighter sm:text-5xl lg:text-6xl">
                        We build calculators for the people who build things.
                    </h1>
                    <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                        CalcStructCost.com started as a private spreadsheet shared between three site engineers. It grew into a public toolkit because too many junior engineers were burning time re-deriving formulas from textbooks. Today, it serves over 12 000 monthly users across 80+ countries — and remains 100 % free.
                    </p>
                </div>
            </section>

            <section className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 md:py-24">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Principles</p>
                <h2 className="font-display text-3xl font-black tracking-tight sm:text-4xl">What we believe</h2>
                <div className="mt-10 grid gap-0 border border-border md:grid-cols-2">
                    {values.map((v, i) => (
                        <div key={i} className={`p-8 ${i % 2 === 0 ? "md:border-r" : ""} ${i < 2 ? "border-b" : ""} border-border`}>
                            <span className="flex h-12 w-12 items-center justify-center border border-amber-500 bg-amber-500/10">
                                {/* eslint-disable-next-line */}
                                {v.icon === "Hammer" && <Hammer size={22} weight="bold" className="text-amber-600 dark:text-amber-400" />}
                                {v.icon === "SealCheck" && <SealCheck size={22} weight="bold" className="text-amber-600 dark:text-amber-400" />}
                                {v.icon === "Lightning" && <Lightning size={22} weight="bold" className="text-amber-600 dark:text-amber-400" />}
                                {v.icon === "Compass" && <Compass size={22} weight="bold" className="text-amber-600 dark:text-amber-400" />}
                            </span>
                            <h3 className="mt-4 font-display text-xl font-black tracking-tight">{v.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{v.body}</p>
                        </div>
                    ))}
                </div>
            </section>

            <section className="border-t border-border bg-secondary/30">
                <div className="mx-auto w-full max-w-4xl px-4 py-16 md:px-6 md:py-20">
                    <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">By the numbers</p>
                    <h2 className="font-display text-3xl font-black tracking-tight sm:text-4xl">A few stats</h2>
                    <div className="mt-8 grid gap-px overflow-hidden border border-border bg-border md:grid-cols-4">
                        {[
                            { v: `${calculators.length}+`, l: "Calculators online" },
                            { v: `${categories.length}`, l: "Engineering categories" },
                            { v: "80+", l: "Countries served" },
                            { v: "100 %", l: "Free, forever" },
                        ].map((s) => (
                            <div key={s.l} className="bg-background p-6">
                                <p className="font-display text-3xl font-black tabular-nums text-foreground">{s.v}</p>
                                <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{s.l}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default About;
