// CalcStructCost.com — Tool Page Content Sections (v2)
// Renders About, How to Use, Why Use, Instructions, Manual Override info.
// Uses only confirmed phosphor-icons/react v2.1 icons.

import {
    Info,
    ArrowRight,
    CheckCircle,
    SlidersHorizontal,
    Wrench,
    ShieldCheck,
    SealCheck,
    Lightbulb,
    MagnifyingGlass,
    Article,
    Hammer,
} from "@phosphor-icons/react";

// ─── Shared primitives ────────────────────────────────────────────────────────

const SectionLabel = ({ children }) => (
    <p className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400">
        {children}
    </p>
);

const SectionHeading = ({ id, children }) => (
    <h2 id={id} className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl">
        {children}
    </h2>
);

// ─── Section 1: About ─────────────────────────────────────────────────────────

export const AboutSection = ({ calc, content }) => {
    const { about } = content;
    return (
        <section
            className="border-t border-border bg-background"
            data-testid="about-section"
            aria-labelledby="about-heading"
        >
            <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-6 md:py-20">
                <div className="grid gap-12 lg:grid-cols-[1fr_1fr]">
                    <div>
                        <SectionLabel><Article size={12} weight="bold" aria-hidden="true" /> About this tool</SectionLabel>
                        <SectionHeading id="about-heading">About {calc.title}</SectionHeading>
                        <p className="mt-4 text-base leading-relaxed text-muted-foreground">{about.intro}</p>
                        <div className="mt-6">
                            <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                                Practical use cases
                            </p>
                            <ul className="space-y-2">
                                {about.useCases.map((uc, i) => (
                                    <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                                        <ArrowRight size={12} weight="bold" className="mt-1 shrink-0 text-amber-500" aria-hidden="true" />
                                        {uc}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div>
                        <SectionLabel><Hammer size={12} weight="bold" aria-hidden="true" /> Who should use it</SectionLabel>
                        <SectionHeading>Built for professionals</SectionHeading>
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                            This calculator is designed for qualified engineers, estimators, and industry professionals.
                            Equally useful as a quick-check tool for students, home builders, and project managers.
                        </p>
                        <div className="mt-6 flex flex-wrap gap-2">
                            {about.whoShouldUse.map((who, i) => (
                                <span
                                    key={i}
                                    className="inline-flex items-center gap-1.5 border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300"
                                >
                                    <CheckCircle size={10} weight="bold" aria-hidden="true" />
                                    {who}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

// ─── Section 2: How to Use ────────────────────────────────────────────────────

export const HowToUseSection = ({ content }) => {
    const { howToUse } = content;
    return (
        <section
            className="border-t border-border bg-secondary/30"
            data-testid="how-to-use-section"
            aria-labelledby="howto-heading"
        >
            <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-6 md:py-20">
                <SectionLabel><MagnifyingGlass size={12} weight="bold" aria-hidden="true" /> Step-by-step</SectionLabel>
                <SectionHeading id="howto-heading">How to use this calculator</SectionHeading>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    Follow these steps for accurate results. Results update instantly as you type.
                </p>
                <ol className="mt-8 space-y-4" aria-label="How to use steps">
                    {howToUse.map((step) => (
                        <li key={step.step} className="flex items-start gap-4">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-amber-500 font-mono text-xs font-bold text-slate-900">
                                {String(step.step).padStart(2, "0")}
                            </span>
                            <div className="flex-1 border-b border-border pb-4">
                                <p className="font-semibold text-foreground">{step.title}</p>
                                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.detail}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};

// ─── Section 3: Why Use ───────────────────────────────────────────────────────

export const WhyUseSection = ({ content }) => {
    const { whyUse } = content;
    return (
        <section
            className="border-t border-border bg-background"
            data-testid="why-use-section"
            aria-labelledby="whyuse-heading"
        >
            <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-6 md:py-20">
                <SectionLabel><Lightbulb size={12} weight="bold" aria-hidden="true" /> Benefits</SectionLabel>
                <SectionHeading id="whyuse-heading">{whyUse.headline}</SectionHeading>
                <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {whyUse.points.map((pt, i) => (
                        <div
                            key={i}
                            className="flex items-start gap-3 border border-border bg-background p-4 hover:border-amber-500 transition-colors"
                        >
                            <CheckCircle size={18} weight="bold" className="mt-0.5 shrink-0 text-amber-500" aria-hidden="true" />
                            <p className="text-sm leading-relaxed text-foreground">{pt}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ─── Section 4: Instructions ──────────────────────────────────────────────────

export const InstructionsSection = ({ content }) => {
    const { instructions } = content;
    return (
        <section
            className="border-t border-border bg-secondary/30"
            data-testid="instructions-section"
            aria-labelledby="instructions-heading"
        >
            <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-6 md:py-20">
                <SectionLabel><ShieldCheck size={12} weight="bold" aria-hidden="true" /> Best practices</SectionLabel>
                <SectionHeading id="instructions-heading">Instructions &amp; important notes</SectionHeading>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    Read these guidelines before using the calculator to ensure reliable, professional-grade outputs.
                </p>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                    {instructions.map((instr, i) => (
                        <div key={i} className="flex items-start gap-3 border border-border bg-background p-5 hover:border-amber-500/60 transition-colors">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-amber-500/40 bg-amber-500/10">
                                <Info size={14} weight="bold" className="text-amber-600 dark:text-amber-400" aria-hidden="true" />
                            </div>
                            <div>
                                <p className="font-semibold text-sm text-foreground">{instr.title}</p>
                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{instr.body}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

// ─── Section 5: Manual Override Info ─────────────────────────────────────────

export const ManualOverrideInfoSection = ({ content }) => {
    const { manualOverride } = content;
    return (
        <section
            className="border-t border-sky-500/20 bg-sky-500/5"
            data-testid="manual-override-info-section"
            aria-labelledby="manual-override-heading"
        >
            <div className="mx-auto w-full max-w-7xl px-4 py-14 md:px-6 md:py-20">
                <SectionLabel><SlidersHorizontal size={12} weight="bold" aria-hidden="true" /> Manual Override</SectionLabel>
                <SectionHeading id="manual-override-heading">
                    <span className="text-sky-600 dark:text-sky-400">Manual Override</span> — customize every assumption
                </SectionHeading>

                <div className="mt-8 grid gap-8 lg:grid-cols-[2fr_1fr]">
                    <div className="space-y-6">
                        <div>
                            <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                                About manual override
                            </p>
                            <p className="text-sm leading-relaxed text-muted-foreground">{manualOverride.about}</p>
                        </div>
                        <div>
                            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                                How to use it
                            </p>
                            <ol className="space-y-2">
                                {manualOverride.howToUse.map((step, i) => (
                                    <li key={i} className="flex items-start gap-3">
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center border border-sky-500/40 bg-sky-500/10 font-mono text-[9px] font-bold text-sky-600 dark:text-sky-400">
                                            {i + 1}
                                        </span>
                                        <span className="text-sm leading-relaxed text-muted-foreground">{step}</span>
                                    </li>
                                ))}
                            </ol>
                        </div>
                        <div>
                            <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                                When to use it
                            </p>
                            <ul className="space-y-2">
                                {manualOverride.whenToUse.map((w, i) => (
                                    <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                                        <ArrowRight size={12} weight="bold" className="mt-1 shrink-0 text-sky-500" aria-hidden="true" />
                                        {w}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="flex flex-col gap-3">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">
                            <Wrench size={12} weight="bold" className="inline mr-1" aria-hidden="true" />
                            Benefits
                        </p>
                        {manualOverride.benefits.map((b, i) => (
                            <div key={i} className="flex items-start gap-3 border border-sky-500/20 bg-background p-3">
                                <SealCheck size={16} weight="bold" className="mt-0.5 shrink-0 text-sky-500" aria-hidden="true" />
                                <p className="text-sm text-foreground">{b}</p>
                            </div>
                        ))}
                        <div className="mt-2 border border-sky-500/30 bg-sky-500/10 p-4">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">Pro tip</p>
                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                Use the Manual Override panel together with the currency switcher for fully localized cost estimates in any currency and regional market.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default { AboutSection, HowToUseSection, WhyUseSection, InstructionsSection, ManualOverrideInfoSection };
