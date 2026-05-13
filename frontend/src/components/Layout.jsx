// CalcStructCost.com — Root layout wrapper
// Includes: Header, Footer, Toaster, CookieConsent banner, and ScrollRestoration.
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Toaster } from "./ui/sonner";
import { CookieConsent } from "./CookieConsent";

// Scroll to top on every route change (fixes back-button scroll position bugs)
const ScrollRestoration = () => {
    const { pathname } = useLocation();
    useEffect(() => {
        // Only scroll to top on path change, not search-param changes
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [pathname]);
    return null;
};

export const Layout = ({ children }) => {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <ScrollRestoration />
            <Header />
            <main className="flex-1" id="main-content" data-testid="site-main" tabIndex={-1}>
                {children}
            </main>
            <Footer />
            <Toaster
                richColors
                position="bottom-center"
                toastOptions={{ className: "rounded-sm font-mono text-xs uppercase tracking-wider" }}
            />
            <CookieConsent />
        </div>
    );
};

export default Layout;
