// CalcStructCost.com — Site Header
// Fixes: mega menu z-index / overflow, mobile menu keyboard trap,
// duplicate testids, active state for calculators route, aria labels.
import { useEffect, useCallback, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { I18nSwitcher } from "./I18nSwitcher";
import { SearchDialog } from "./SearchDialog";
import { categories } from "../data/categories";
import { calculators, popular } from "../data/calculators";
import { PIcon } from "./PIcon";
import { MagnifyingGlass, List as MenuIcon, X, CaretDown, ArrowRight } from "@phosphor-icons/react";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "./ui/sheet";
import { useT } from "../lib/i18n/I18nProvider";
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from "./ui/navigation-menu";

const TOTAL = calculators.length;

const navItems = [
    { name: "nav_home", to: "/" },
    { name: "nav_blog", to: "/blog" },
    { name: "nav_about", to: "/about" },
    { name: "nav_contact", to: "/contact" },
];

// Determine if the current route is a calculator/category page (for active state on mega menu trigger)
const useIsCalculatorsRoute = () => {
    const { pathname } = useLocation();
    return pathname.startsWith("/calculator/") || pathname.startsWith("/category/") || pathname === "/sitemap";
};

export const Header = () => {
    const t = useT();
    const [searchOpen, setSearchOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const location = useLocation();
    const isCalcRoute = useIsCalculatorsRoute();

    // Throttled scroll handler to prevent layout thrashing
    useEffect(() => {
        let ticking = false;
        const onScroll = () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    setScrolled(window.scrollY > 8);
                    ticking = false;
                });
                ticking = true;
            }
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Global ⌘K / Ctrl+K shortcut
    useEffect(() => {
        const onKey = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen(true);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    // Close mobile menu on route change
    useEffect(() => {
        setMobileOpen(false);
    }, [location.pathname]);

    const openSearch = useCallback(() => setSearchOpen(true), []);

    return (
        <>
            <header
                data-testid="site-header"
                className={`sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 transition-shadow duration-200 ${
                    scrolled ? "shadow-[0_1px_8px_rgba(0,0,0,0.08)]" : ""
                }`}
            >
                {/* Top status bar — desktop only */}
                <div className="hidden md:flex items-center justify-between border-b border-border/60 bg-secondary/40 px-4 py-1.5 text-[11px] font-mono uppercase tracking-widest">
                    <div className="mx-auto flex w-full max-w-7xl items-center justify-between text-muted-foreground">
                        <span className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                            {TOTAL} {t("stats_calculators_online")} · {t("stats_free_no_signup")}
                        </span>
                        <nav aria-label="Secondary navigation" className="flex items-center gap-4">
                            <Link to="/sitemap" className="hover:text-foreground transition-colors">Sitemap</Link>
                            <span aria-hidden="true">·</span>
                            <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
                            <span aria-hidden="true">·</span>
                            <Link to="/terms" className="hover:text-foreground transition-colors">Terms</Link>
                        </nav>
                    </div>
                </div>

                <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
                    <Link to="/" className="shrink-0" data-testid="header-logo-link" aria-label="CalcStructCost — Home">
                        <Logo />
                    </Link>

                    {/* Desktop nav */}
                    <nav className="hidden lg:block" data-testid="desktop-nav" aria-label="Main navigation">
                        <NavigationMenu>
                            <NavigationMenuList>
                                <NavigationMenuItem>
                                    <NavLink
                                        to="/"
                                        end
                                        data-testid="nav-home"
                                        className={({ isActive }) =>
                                            `inline-flex h-10 items-center px-3 text-sm font-semibold transition-colors hover:text-amber-600 dark:hover:text-amber-400 ${
                                                isActive ? "text-amber-600 dark:text-amber-400" : "text-foreground"
                                            }`
                                        }
                                    >
                                        {t("nav_home")}
                                    </NavLink>
                                </NavigationMenuItem>

                                <NavigationMenuItem>
                                    <NavigationMenuTrigger
                                        className={`text-sm font-semibold transition-colors hover:text-amber-600 dark:hover:text-amber-400 ${
                                            isCalcRoute ? "text-amber-600 dark:text-amber-400" : "text-foreground"
                                        }`}
                                        data-testid="nav-calculators"
                                    >
                                        {t("nav_calculators")}
                                    </NavigationMenuTrigger>
                                    <NavigationMenuContent>
                                        {/* Fixed: explicit z-index, max-height with overflow-y-auto, no overflow-hidden on container */}
                                        <div className="grid w-[min(1100px,calc(100vw-2rem))] grid-cols-1 gap-0 p-0 lg:grid-cols-[1.6fr_1fr]">
                                            {/* LEFT — categories grid */}
                                            <div className="border-b border-border bg-secondary/30 p-6 lg:border-b-0 lg:border-r max-h-[70vh] overflow-y-auto thin-scrollbar">
                                                <div className="mb-3 flex items-center justify-between">
                                                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                                        Browse {categories.length} categories
                                                    </p>
                                                    <span className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                                                        {TOTAL} tools
                                                    </span>
                                                </div>
                                                <ul className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                                                    {categories.map((c) => (
                                                        <li key={c.slug}>
                                                            <NavigationMenuLink asChild>
                                                                <Link
                                                                    to={`/category/${c.slug}`}
                                                                    data-testid={`mega-cat-${c.slug}`}
                                                                    className="group flex items-center gap-2.5 rounded-sm border border-transparent p-2 hover:border-amber-500 hover:bg-background dark:hover:bg-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500"
                                                                >
                                                                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center border ${c.border} ${c.bg}`} aria-hidden="true">
                                                                        <PIcon name={c.icon} size={15} weight="bold" className={c.accent} />
                                                                    </span>
                                                                    <span className="min-w-0 flex-1">
                                                                        <span className="block truncate text-sm font-semibold text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400">
                                                                            {c.name}
                                                                        </span>
                                                                        <span className="block truncate text-[11px] text-muted-foreground">{c.short}</span>
                                                                    </span>
                                                                </Link>
                                                            </NavigationMenuLink>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>

                                            {/* RIGHT — popular calcs */}
                                            <div className="p-6 max-h-[70vh] overflow-y-auto thin-scrollbar">
                                                <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                                                    Most-used calculators
                                                </p>
                                                <ul className="grid grid-cols-1 gap-1">
                                                    {popular().slice(0, 8).map((c) => (
                                                        <li key={c.id}>
                                                            <NavigationMenuLink asChild>
                                                                <Link
                                                                    to={c.customPath || `/calculator/${c.slug}`}
                                                                    data-testid={`mega-tool-${c.id}`}
                                                                    className="group flex items-center gap-3 rounded-sm border border-transparent p-2 hover:border-amber-500 hover:bg-secondary/40 dark:hover:bg-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500"
                                                                >
                                                                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center ${c.iconBg}`} aria-hidden="true">
                                                                        <PIcon name={c.icon} size={14} weight="bold" className={c.iconColor} />
                                                                    </span>
                                                                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400">
                                                                        {c.shortTitle}
                                                                    </span>
                                                                    <ArrowRight size={11} weight="bold" className="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-amber-500" aria-hidden="true" />
                                                                </Link>
                                                            </NavigationMenuLink>
                                                        </li>
                                                    ))}
                                                </ul>
                                                <Link
                                                    to="/sitemap"
                                                    data-testid="mega-view-all"
                                                    className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-4 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500"
                                                >
                                                    <span>{t("nav_view_all", { count: TOTAL })}</span>
                                                    <ArrowRight size={12} weight="bold" aria-hidden="true" />
                                                </Link>
                                            </div>
                                        </div>
                                    </NavigationMenuContent>
                                </NavigationMenuItem>

                                {/* Blog, About, Contact */}
                                {navItems.slice(1).map((item) => {
                                    const slug = item.to.replace(/^\//, "").replace(/\//g, "-") || "home";
                                    return (
                                        <NavigationMenuItem key={item.to}>
                                            <NavLink
                                                to={item.to}
                                                data-testid={`nav-${slug}`}
                                                className={({ isActive }) =>
                                                    `inline-flex h-10 items-center px-3 text-sm font-semibold transition-colors hover:text-amber-600 dark:hover:text-amber-400 ${
                                                        isActive ? "text-amber-600 dark:text-amber-400" : "text-foreground"
                                                    }`
                                                }
                                            >
                                                {t(item.name)}
                                            </NavLink>
                                        </NavigationMenuItem>
                                    );
                                })}
                            </NavigationMenuList>
                        </NavigationMenu>
                    </nav>

                    {/* Right side actions */}
                    <div className="flex items-center gap-2">
                        {/* Search — desktop */}
                        <button
                            onClick={openSearch}
                            data-testid="open-search-btn"
                            className="hidden md:inline-flex h-10 items-center gap-3 rounded-sm border border-border bg-secondary/40 px-3 pr-2 text-sm text-muted-foreground hover:border-amber-500 hover:text-foreground transition-colors"
                            aria-label="Open search (Ctrl+K)"
                            aria-haspopup="dialog"
                        >
                            <MagnifyingGlass size={16} weight="bold" aria-hidden="true" />
                            <span className="font-mono text-xs uppercase tracking-wider">{t("search_placeholder")}</span>
                            <kbd className="ml-2 hidden xl:inline-flex h-6 items-center rounded-sm border border-border bg-background px-1.5 font-mono text-[10px] font-semibold" aria-label="Keyboard shortcut: Ctrl K">⌘ K</kbd>
                        </button>

                        {/* Search — mobile icon */}
                        <button
                            onClick={openSearch}
                            data-testid="open-search-btn-mobile"
                            aria-label="Search"
                            aria-haspopup="dialog"
                            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border hover:border-amber-500 transition-colors"
                        >
                            <MagnifyingGlass size={18} weight="bold" aria-hidden="true" />
                        </button>

                        <I18nSwitcher />
                        <ThemeToggle />

                        <Link
                            to="/category/construction"
                            data-testid="header-cta"
                            className="hidden lg:inline-flex h-10 items-center gap-2 rounded-sm bg-amber-500 px-4 text-sm font-bold tracking-tight text-slate-900 hover:bg-amber-400 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
                        >
                            {t("cta_calculate_now")}
                            <ArrowRight size={14} weight="bold" aria-hidden="true" />
                        </Link>

                        {/* Mobile menu */}
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild>
                                <button
                                    data-testid="mobile-menu-btn"
                                    aria-label="Open navigation menu"
                                    aria-expanded={mobileOpen}
                                    aria-controls="mobile-nav"
                                    className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border hover:border-amber-500 transition-colors"
                                >
                                    <MenuIcon size={18} weight="bold" aria-hidden="true" />
                                </button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto p-0" id="mobile-nav">
                                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                                <SheetDescription className="sr-only">Site navigation and calculator categories</SheetDescription>
                                <div className="flex h-16 items-center justify-between border-b border-border px-4">
                                    <Logo />
                                    <button
                                        aria-label="Close navigation menu"
                                        onClick={() => setMobileOpen(false)}
                                        data-testid="mobile-menu-close"
                                        className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-border hover:border-amber-500 transition-colors"
                                    >
                                        <X size={16} weight="bold" aria-hidden="true" />
                                    </button>
                                </div>
                                <nav className="px-4 py-6" aria-label="Mobile navigation">
                                    <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Navigation</p>
                                    <ul className="mb-6 space-y-1">
                                        {navItems.map((it) => {
                                            const slug = it.to === "/" ? "home" : it.to.replace(/^\//, "").replace(/\//g, "-");
                                            return (
                                                <li key={it.to}>
                                                    <Link
                                                        to={it.to}
                                                        onClick={() => setMobileOpen(false)}
                                                        data-testid={`mobile-nav-${slug}`}
                                                        className="flex items-center justify-between border-b border-border py-3 text-base font-semibold hover:text-amber-600 transition-colors focus:outline-none focus:text-amber-600"
                                                    >
                                                        {t(it.name)}
                                                        <CaretDown size={14} weight="bold" className="-rotate-90" aria-hidden="true" />
                                                    </Link>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                    <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Categories</p>
                                    <ul className="space-y-1">
                                        {categories.map((c) => (
                                            <li key={c.slug}>
                                                <Link
                                                    to={`/category/${c.slug}`}
                                                    onClick={() => setMobileOpen(false)}
                                                    data-testid={`mobile-cat-${c.slug}`}
                                                    className="flex items-center gap-3 border-b border-border py-3 hover:text-amber-600 transition-colors focus:outline-none focus:text-amber-600"
                                                >
                                                    <span className={`flex h-9 w-9 items-center justify-center border ${c.border} ${c.bg}`} aria-hidden="true">
                                                        <PIcon name={c.icon} size={16} weight="bold" className={c.accent} />
                                                    </span>
                                                    <span className="flex-1">
                                                        <span className="block text-sm font-semibold">{c.name}</span>
                                                        <span className="block text-xs text-muted-foreground">{c.short}</span>
                                                    </span>
                                                    <CaretDown size={14} weight="bold" className="-rotate-90" aria-hidden="true" />
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                    <Link
                                        to="/sitemap"
                                        onClick={() => setMobileOpen(false)}
                                        data-testid="mobile-cta"
                                        className="mt-6 flex h-12 items-center justify-center gap-2 rounded-sm bg-amber-500 text-base font-bold text-slate-900 hover:bg-amber-400 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500"
                                    >
                                        Browse all calculators <ArrowRight size={16} weight="bold" aria-hidden="true" />
                                    </Link>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
        </>
    );
};

export default Header;
