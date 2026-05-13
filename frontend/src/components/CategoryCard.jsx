import { Link } from "react-router-dom";
import { PIcon } from "./PIcon";
import { ArrowRight } from "@phosphor-icons/react";
import { getByCategory } from "../data/calculators";

export const CategoryCard = ({ category }) => {
    const count = getByCategory(category.id).length;
    return (
        <Link
            to={`/category/${category.slug}`}
            data-testid={`category-card-${category.slug}`}
            className="group relative flex flex-col gap-4 border border-border bg-card p-6 hover-lift hover:border-amber-500"
        >
            <div className="flex items-center justify-between">
                <span className={`flex h-14 w-14 items-center justify-center border ${category.border} ${category.bg}`}>
                    <PIcon name={category.icon} size={26} weight="bold" className={category.accent} />
                </span>
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                    {String(count).padStart(2, "0")} tools
                </span>
            </div>
            <div>
                <h3 className="font-display text-xl font-black tracking-tight text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                    {category.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{category.description}</p>
            </div>
            <div className="mt-auto flex items-center gap-2 border-t border-border pt-4 font-mono text-xs uppercase tracking-widest text-amber-600 dark:text-amber-400 group-hover:gap-3 transition-all">
                Browse category <ArrowRight size={12} weight="bold" />
            </div>
        </Link>
    );
};

export default CategoryCard;
