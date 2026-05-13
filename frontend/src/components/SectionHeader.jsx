// Renders a section heading in the industrial/swiss style with optional accent dot
export const SectionHeader = ({ kicker, title, subtitle, children, action }) => {
    return (
        <div className="mb-8 flex flex-col items-start justify-between gap-4 md:mb-10 md:flex-row md:items-end" data-testid="section-header">
            <div className="max-w-2xl">
                {kicker && (
                    <p className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.25em] text-amber-600 dark:text-amber-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                        {kicker}
                    </p>
                )}
                <h2 className="font-display text-2xl font-black tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                    {title}
                </h2>
                {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base max-w-xl">{subtitle}</p>}
            </div>
            {action && <div className="shrink-0">{action}</div>}
            {children}
        </div>
    );
};

export default SectionHeader;
