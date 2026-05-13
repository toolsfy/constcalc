import { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "../components/ui/command";
import { calculators } from "../data/calculators";
import { categories } from "../data/categories";
import { PIcon } from "./PIcon";
import { useT } from "../lib/i18n/I18nProvider";

const TOTAL = calculators.length;

export const SearchDialog = ({ open, onOpenChange, embedded = false, onClose }) => {
    const navigate = useNavigate();
    const t = useT();
    const [query, setQuery] = useState("");

    // Keyboard shortcut: ⌘K / Ctrl+K opens dialog (handled in Header)
    const grouped = useMemo(() => {
        const q = query.trim().toLowerCase();
        const filt = q
            ? calculators.filter(
                  (c) =>
                      c.title.toLowerCase().includes(q) ||
                      c.description.toLowerCase().includes(q) ||
                      c.tags.some((t) => t.toLowerCase().includes(q))
              )
            : calculators;
        const out = {};
        filt.forEach((c) => {
            out[c.category] = out[c.category] || [];
            out[c.category].push(c);
        });
        return out;
    }, [query]);

    const closeAfter = () => {
        setQuery("");
        if (onOpenChange) onOpenChange(false);
        if (onClose) onClose();
    };

    const calcPath = (c) => c.customPath || `/calculator/${c.slug}`;

    const go = (calc) => {
        navigate(calcPath(calc));
        closeAfter();
    };

    const goCategory = (slug) => {
        navigate(`/category/${slug}`);
        closeAfter();
    };

    // Allow modifier-clicks (Ctrl/Cmd/Shift) and middle-click to honour native anchor behaviour
    // (open-in-new-tab) — only intercept plain left-click for SPA navigation. Crawlers see the href.
    const handleAnchorClick = (e, navigateFn) => {
        if (e.defaultPrevented) return;
        if (e.button !== 0) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigateFn();
    };

    const content = (
        <Command className="rounded-sm" data-testid="search-command">
            <CommandInput
                placeholder={t("search_dialog_placeholder")}
                value={query}
                onValueChange={setQuery}
                data-testid="search-input"
                className="font-mono"
            />
            <CommandList>
                <CommandEmpty>{t("ui_no_results")}</CommandEmpty>
                {!query && (
                    <CommandGroup heading="Categories">
                        {categories.map((c) => (
                            <CommandItem key={c.slug} value={`category-${c.slug}`} onSelect={() => goCategory(c.slug)} data-testid={`search-category-${c.slug}`} asChild>
                                <a
                                    href={`/category/${c.slug}`}
                                    onClick={(e) => handleAnchorClick(e, () => goCategory(c.slug))}
                                    className="flex w-full items-center"
                                    data-testid={`search-category-link-${c.slug}`}
                                >
                                    <PIcon name={c.icon} size={16} className={c.accent} />
                                    <span className="ml-2 font-semibold">{c.name}</span>
                                    <span className="ml-2 text-xs text-muted-foreground">{c.short}</span>
                                </a>
                            </CommandItem>
                        ))}
                    </CommandGroup>
                )}
                {Object.entries(grouped).map(([catId, items], idx, arr) => {
                    const cat = categories.find((c) => c.id === catId);
                    return (
                        <div key={catId}>
                            <CommandGroup heading={cat ? cat.name : catId}>
                                {items.map((c) => (
                                    <CommandItem
                                        key={c.id}
                                        value={`${c.title} ${c.tags.join(" ")}`}
                                        onSelect={() => go(c)}
                                        data-testid={`search-result-${c.id}`}
                                        asChild
                                    >
                                        <a
                                            href={calcPath(c)}
                                            onClick={(e) => handleAnchorClick(e, () => go(c))}
                                            className="flex w-full items-center"
                                            data-testid={`search-result-link-${c.id}`}
                                        >
                                            <PIcon name={c.icon} size={16} className={c.iconColor} />
                                            <span className="ml-2 font-semibold">{c.shortTitle}</span>
                                            <span className="ml-2 truncate text-xs text-muted-foreground">{c.description}</span>
                                        </a>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                            {idx < arr.length - 1 && <CommandSeparator />}
                        </div>
                    );
                })}
            </CommandList>
        </Command>
    );

    if (embedded) return content;

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange} data-testid="search-dialog">
            {content}
        </CommandDialog>
    );
};

export default SearchDialog;
