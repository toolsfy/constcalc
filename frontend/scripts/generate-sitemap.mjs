#!/usr/bin/env node
/**
 * ConCalcs.com — Auto-generate sitemap.xml + _redirects from data files
 *
 * Reads:
 *   - src/data/calculators/*.js  (every calc → /calculator/<slug> URL, custom-path → /tool/<slug>)
 *   - src/data/categories.js     (every category → /category/<slug> URL)
 *   - src/data/redirects.js      (every redirect → emitted into _redirects file)
 *
 * Writes:
 *   - public/sitemap.xml         (full XML sitemap with priorities + changefreq)
 *   - public/_redirects          (Netlify / Cloudflare format; Vercel reads via vercel.json sep)
 *
 * Run via:  npm run generate:sitemap   (or auto-runs as `prebuild` script in package.json)
 *
 * Exits non-zero on any error so build pipelines fail fast.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const SITE_URL = process.env.SITE_URL || "https://calcstructcost.com";
const TODAY = new Date().toISOString().slice(0, 10);

// Lazy ESM dynamic import so we can use the existing data files as-is.
const importData = async (rel) => (await import(pathToFileURL(path.join(ROOT, "src/data", rel)).href));

const escape = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const STATIC_PAGES = [
    { loc: "/", changefreq: "weekly", priority: "1.0" },
    { loc: "/blog", changefreq: "weekly", priority: "0.8" },
    { loc: "/about", changefreq: "monthly", priority: "0.5" },
    { loc: "/contact", changefreq: "monthly", priority: "0.5" },
    { loc: "/sitemap", changefreq: "weekly", priority: "0.4" },
    { loc: "/privacy", changefreq: "yearly", priority: "0.3" },
    { loc: "/terms", changefreq: "yearly", priority: "0.3" },
    { loc: "/disclaimer", changefreq: "yearly", priority: "0.3" },
    { loc: "/cookie-policy", changefreq: "yearly", priority: "0.3" },
    { loc: "/dmca", changefreq: "yearly", priority: "0.3" },
    { loc: "/affiliate-disclosure", changefreq: "yearly", priority: "0.3" },
];

const BLOG_POSTS = [
    { slug: "how-to-calculate-concrete-volume" },
    { slug: "cement-bag-formula-explained" },
    { slug: "voltage-drop-iec-vs-nec" },
    { slug: "rebar-weight-d-squared-by-162" },
    { slug: "designing-comfortable-stairs" },
    { slug: "how-much-paint-do-i-need" },
];

// Priority by category — match seo-importance for crawl budget
const CAT_PRIORITY = {
    construction: "0.95",
    "concrete-cement": "0.95",
    "brick-block-work": "0.95",
    material: "0.90",
    structural: "0.90",
    electrical: "0.90",
    plumbing: "0.90",
    engineering: "0.85",
    civil: "0.90",
    "solar-energy": "0.85",
    "doors-windows": "0.85",
    "water-drainage": "0.90",
    measurement: "0.85",
    "finance-legal": "0.95",
};

// Priority boost for flagged calcs
const flagPriority = (calc, base) => {
    const b = parseFloat(base);
    let p = b;
    if (calc.flags?.featured) p = Math.min(0.95, p + 0.05);
    if (calc.flags?.trending) p = Math.min(0.95, p + 0.02);
    return p.toFixed(2);
};

async function build() {
    const { calculators } = await importData("calculators.js");
    const { categories } = await importData("categories.js");
    const { REDIRECTS } = await importData("redirects.js");

    // -------- Build URL list -------- //
    const urls = [];

    // Static pages
    STATIC_PAGES.forEach((p) => urls.push({
        loc: SITE_URL + p.loc, changefreq: p.changefreq, priority: p.priority, lastmod: TODAY,
    }));

    // Categories
    categories.forEach((c) => urls.push({
        loc: `${SITE_URL}/category/${c.slug}`,
        changefreq: "weekly",
        priority: CAT_PRIORITY[c.id] || "0.85",
        lastmod: TODAY,
    }));

    // Calculators (excluding ones that have redirects FROM their /calculator/<slug>)
    const redirectedFromSlugs = new Set(
        REDIRECTS.filter((r) => r.type === "calculator").map((r) => r.from)
    );
    let calcCount = 0;
    calculators.forEach((calc) => {
        const path = calc.customPath || `/calculator/${calc.slug}`;
        const fullPath = path.startsWith("http") ? path : `${SITE_URL}${path}`;
        // Skip if this exact URL has a redirect (avoid emitting old slugs)
        if (redirectedFromSlugs.has(path)) return;
        const basePri = CAT_PRIORITY[calc.category] || "0.85";
        urls.push({
            loc: fullPath,
            changefreq: "monthly",
            priority: flagPriority(calc, basePri),
            lastmod: TODAY,
        });
        calcCount++;
    });

    // Blog posts
    BLOG_POSTS.forEach((b) => urls.push({
        loc: `${SITE_URL}/blog/${b.slug}`,
        changefreq: "monthly",
        priority: "0.7",
        lastmod: TODAY,
    }));

    // -------- Emit sitemap.xml -------- //
    const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        `<!-- Auto-generated by scripts/generate-sitemap.js on ${new Date().toISOString()}.`,
        `     ${urls.length} URLs (${calcCount} calculators · ${categories.length} categories · ${BLOG_POSTS.length} blog posts).`,
        `     Do NOT edit by hand — re-run \`yarn generate:sitemap\` instead. -->`,
        ...urls.map((u) =>
            `  <url><loc>${escape(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
        ),
        "</urlset>",
        "",
    ].join("\n");
    fs.writeFileSync(path.join(ROOT, "public/sitemap.xml"), xml);

    // -------- Emit _redirects (Netlify / Cloudflare format) -------- //
    const redirectsLines = [
        `# Auto-generated by scripts/generate-sitemap.js on ${TODAY}`,
        "# Format: <from-path>  <to-path>  <status-code>",
        "# Used by Netlify / Cloudflare Pages / Vercel for edge HTTP 301s.",
        "",
        ...REDIRECTS.map((r) => `${r.from}  ${r.to}  301`),
        "",
    ].join("\n");
    fs.writeFileSync(path.join(ROOT, "public/_redirects"), redirectsLines);

    // -------- Stats -------- //
    console.log(`✅ sitemap.xml written: ${urls.length} URLs (${calcCount} calculators, ${categories.length} categories, ${BLOG_POSTS.length} blog posts)`);
    console.log(`✅ _redirects written: ${REDIRECTS.length} entries`);
}

build().catch((err) => {
    console.error("❌ generate-sitemap failed:", err);
    process.exit(1);
});
