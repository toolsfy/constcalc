// CalcStructCost Logo — SVG mark + wordmark
export const Logo = ({ className = "h-9 w-auto", showText = true }) => {
    return (
        <div className={`flex items-center gap-2.5 ${className}`} data-testid="brand-logo">
            <svg viewBox="0 0 64 64" className="h-9 w-9 shrink-0" aria-hidden="true">
                <rect width="64" height="64" rx="8" className="fill-slate-900 dark:fill-white" />
                <path
                    d="M10 46 L32 14 L54 46 Z"
                    className="stroke-amber-500"
                    strokeWidth="3"
                    fill="none"
                    strokeLinejoin="round"
                />
                <rect x="20" y="34" width="24" height="12" className="stroke-amber-500" strokeWidth="2" fill="none" />
                <line x1="10" y1="46" x2="54" y2="46" className="stroke-amber-500" strokeWidth="3" strokeLinecap="round" />
                <circle cx="32" cy="40" r="2" className="fill-amber-500" />
            </svg>
            {showText && (
                <div className="flex flex-col leading-none">
                    <span className="font-display text-lg font-black tracking-tight text-slate-900 dark:text-white sm:text-xl">
                        Calc<span className="text-amber-500">Struct</span>Cost
                    </span>
                    <span className="font-mono text-[9px] font-medium uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
                        engineering · cost · structure
                    </span>
                </div>
            )}
        </div>
    );
};

export default Logo;
