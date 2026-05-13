// CalcStructCost.com — 301-style redirect map (client-side via React Router Navigate replace + canonical hint).
// Used in 3 places:
//   1. CalculatorPage  — auto-Navigate when a redirected slug is hit
//   2. RedirectHandler — bare redirect when the slug has no corresponding calc at all
//   3. scripts/generate-sitemap.js — strips redirected slugs from the live sitemap
//   4. public/_redirects (auto-generated) — for static hosts (Netlify / Vercel / Cloudflare)
//      that issue a real HTTP 301 at the edge.
//
// Each entry is { from, to, type } where:
//   from = old URL path (relative, no domain)
//   to   = new URL path (relative, no domain)
//   type = "calculator" | "blog" | "page"

export const REDIRECTS = [
    // Roofing slug rename
    { from: "/calculator/roofing-calculator", to: "/calculator/roofing-material-calculator", type: "calculator", reason: "Renamed for SEO clarity (v1.4)" },
    // Custom-page tools — sometimes shared with /calculator/<slug> by older docs
    { from: "/calculator/invoice-generator", to: "/tool/invoice-generator", type: "calculator", reason: "Custom SaaS page" },
    { from: "/calculator/daily-material-inventory", to: "/tool/material-inventory", type: "calculator", reason: "Custom CRUD page" },
    { from: "/calculator/material-recorder-reminder", to: "/tool/material-reminders", type: "calculator", reason: "Custom reminder page" },
    // Legacy paint-job slug → canonical paint-cost-calculator
    { from: "/calculator/paint-job-cost-estimator", to: "/calculator/paint-cost-calculator", type: "calculator", reason: "Slug normalisation" },
];

// Build a fast lookup map keyed by full path
export const REDIRECT_MAP = REDIRECTS.reduce((acc, r) => {
    acc[r.from] = r;
    return acc;
}, {});

// Resolve a redirect for a given pathname (returns the target or null)
export const resolveRedirect = (pathname) => {
    const hit = REDIRECT_MAP[pathname];
    return hit ? hit.to : null;
};
