import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Suspense } from "react";
import { ThemeProvider } from "@/lib/theme";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { CurrencyProvider } from "@/lib/i18n/CurrencyProvider";
import Home from "@/pages/Home";
const CategoryPage = React.lazy(() => import("@/pages/CategoryPage"));
const CalculatorPage = React.lazy(() => import("@/pages/CalculatorPage"));
import Blog from "@/pages/Blog";
const BlogPost = React.lazy(() => import("@/pages/BlogPost"));
import About from "@/pages/About";
import Contact from "@/pages/Contact";
const Privacy = React.lazy(() => import("@/pages/Privacy"));
const Terms = React.lazy(() => import("@/pages/Terms"));
const Disclaimer = React.lazy(() => import("@/pages/Disclaimer"));
const CookiePolicy = React.lazy(() => import("@/pages/CookiePolicy"));
const DMCA = React.lazy(() => import("@/pages/DMCA"));
const AffiliateDisclosure = React.lazy(() => import("@/pages/AffiliateDisclosure"));
const Sitemap = React.lazy(() => import("@/pages/Sitemap"));
import NotFound from "@/pages/NotFound";
const InvoiceGeneratorPage = React.lazy(() => import("@/pages/InvoiceGeneratorPage"));
const MaterialInventoryPage = React.lazy(() => import("@/pages/MaterialInventoryPage"));
const MaterialReminderPage = React.lazy(() => import("@/pages/MaterialReminderPage"));
const LegalDocumentsPage = React.lazy(() => import("@/pages/LegalDocumentsPage"));
import RedirectHandler from "@/components/RedirectHandler";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import "@/App.css";


// Minimal loading fallback for lazy-loaded routes
const PageLoader = () => (
    <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-500 border-t-transparent" />
    </div>
);

function App() {
    return (
        <ThemeProvider>
            <I18nProvider>
                <CurrencyProvider>
                    <ErrorBoundary>
                    <BrowserRouter>
                        <RedirectHandler>
                            {/* Skip to main content — keyboard accessibility / screen readers */}
                            <a
                                href="#main-content"
                                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:inline-flex focus:h-10 focus:items-center focus:rounded-sm focus:bg-amber-500 focus:px-4 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:tracking-widest focus:text-slate-900"
                            >
                                Skip to main content
                            </a>
                            <Suspense fallback={<PageLoader />}>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/category/:slug" element={<CategoryPage />} />
                                <Route path="/calculator/:slug" element={<CalculatorPage />} />
                                <Route path="/blog" element={<Blog />} />
                                <Route path="/blog/:slug" element={<BlogPost />} />
                                <Route path="/about" element={<About />} />
                                <Route path="/contact" element={<Contact />} />
                                <Route path="/privacy" element={<Privacy />} />
                                <Route path="/terms" element={<Terms />} />
                                <Route path="/disclaimer" element={<Disclaimer />} />
                                <Route path="/cookie-policy" element={<CookiePolicy />} />
                                {/* Canonical redirect: /cookies → /cookie-policy */}
                                <Route path="/cookies" element={<Navigate to="/cookie-policy" replace />} />
                                <Route path="/dmca" element={<DMCA />} />
                                <Route path="/affiliate-disclosure" element={<AffiliateDisclosure />} />
                                <Route path="/sitemap" element={<Sitemap />} />
                                <Route path="/tool/invoice-generator" element={<InvoiceGeneratorPage />} />
                                <Route path="/tool/material-inventory" element={<MaterialInventoryPage />} />
                                <Route path="/tool/material-reminders" element={<MaterialReminderPage />} />
                                <Route path="/tool/legal-documents" element={<LegalDocumentsPage />} />
                                {/* Catch-all 404 */}
                                <Route path="*" element={<NotFound />} />
                            </Routes>
                            </Suspense>
                        </RedirectHandler>
                    </BrowserRouter>
                    </ErrorBoundary>
                </CurrencyProvider>
            </I18nProvider>
        </ThemeProvider>
    );
}

export default App;
