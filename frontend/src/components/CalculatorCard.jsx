import React from "react";
import { Link } from "react-router-dom";
import { PIcon } from "./PIcon";
import { ArrowRight } from "@phosphor-icons/react";

const CalculatorCardInner = ({ calc, badge }) => {
    return (
        <Link
            to={calc.customPath || `/calculator/${calc.slug}`}
            data-testid={`calc-card-${calc.id}`}
            aria-label={`${calc.title} — ${calc.shortTitle || calc.category}`}
            className="group relative flex flex-col gap-3 border border-border bg-card p-5 hover-lift hover:border-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2"
        >
            {badge && (
                <span className="absolute right-3 top-3 inline-flex items-center gap-1 border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                    {badge}
                </span>
            )}
            <div className={`flex h-12 w-12 items-center justify-center border border-border ${calc.iconBg}`}>
                <PIcon name={calc.icon} size={22} weight="bold" className={calc.iconColor} />
            </div>
            <div>
                <h3 className="font-display text-base font-bold leading-tight tracking-tight text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {calc.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{calc.description}</p>
            </div>
            <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {calc.category}
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 group-hover:gap-2 transition-all">
                    Open <ArrowRight size={11} weight="bold" />
                </span>
            </div>
        </Link>
    );
};

// React.memo: prevents re-render when parent state changes but calc/badge props are same
// Critical for Home/CategoryPage which can render 50+ cards
export const CalculatorCard = React.memo(CalculatorCardInner);
export default CalculatorCard;
