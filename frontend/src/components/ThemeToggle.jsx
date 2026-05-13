import { useTheme } from "../lib/theme";
import { Sun, Moon } from "@phosphor-icons/react";

export const ThemeToggle = ({ compact = false }) => {
    const { theme, toggle } = useTheme();
    return (
        <button
            onClick={toggle}
            data-testid="theme-toggle"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={theme === "dark"}
            className={`group inline-flex items-center justify-center border border-border bg-background text-foreground hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 transition-colors ${
                compact ? "h-9 w-9" : "h-10 w-10"
            } rounded-sm`}
        >
            {theme === "dark" ? (
                <Sun weight="bold" size={18} aria-hidden="true" />
            ) : (
                <Moon weight="bold" size={18} aria-hidden="true" />
            )}
        </button>
    );
};

export default ThemeToggle;
