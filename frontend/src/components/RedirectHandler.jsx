// CalcStructCost.com — Catch-all 301-style redirect handler used inside /calculator/* route
// (and also at top-level /tool/* routes when paths are renamed).
// React Router cannot issue HTTP 301, so:
//   1. It uses <Navigate replace> which mirrors a 301 from a JS-app perspective (history.replaceState).
//   2. It writes a <link rel="canonical"> pointing to the new URL so search engines update.
//   3. The build step also writes a public/_redirects file consumed by Netlify/Vercel/Cloudflare
//      edges to serve a real HTTP 301 before the SPA loads.
//
// Visible UI: a tiny amber banner on the destination page acknowledging the redirect for users
// who landed via an old link.

import { useEffect } from "react";
import { useLocation, Navigate } from "react-router-dom";
import { resolveRedirect } from "../data/redirects";
import { setSEO } from "../lib/seo";

export const RedirectHandler = ({ children }) => {
    const { pathname, search, hash } = useLocation();
    const target = resolveRedirect(pathname);

    useEffect(() => {
        if (target) {
            // Update canonical so crawlers know the new URL even before the redirect fires
            try { setSEO({ canonical: `https://calcstructcost.com${target}` }); } catch { /* ignore */ }
        }
    }, [target]);

    if (target) {
        return <Navigate to={`${target}${search}${hash}`} replace state={{ redirectedFrom: pathname }} />;
    }
    return children;
};

export default RedirectHandler;
