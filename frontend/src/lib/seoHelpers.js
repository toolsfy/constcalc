// CalcStructCost.com — Production SEO & Schema utilities
// Centralizes all meta, Open Graph, hreflang, TechArticle schema injection
// to avoid duplicate or conflicting tags across pages.

const BASE_URL = "https://calcstructcost.com";
const DEFAULT_OG_IMAGE = `${BASE_URL}/og-image.png`;
const SITE_NAME = "CalcStructCost";

/**
 * Build full page title with site name suffix
 */
export const buildTitle = (title) =>
    title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} — Free Construction & Engineering Calculators`;

/**
 * Imperatively set <meta> / <link rel="canonical"> / OG tags.
 * Safe to call on every route change — idempotent (updates existing elements).
 */
export const setSEO = ({ title, description, canonical, ogImage } = {}) => {
    if (typeof document === "undefined") return;

    const fullTitle = buildTitle(title);
    document.title = fullTitle;

    const upsertMeta = (selector, attrName, attrVal, content) => {
        if (!content) return;
        let el = document.querySelector(selector);
        if (!el) {
            el = document.createElement("meta");
            el.setAttribute(attrName, attrVal);
            document.head.appendChild(el);
        }
        el.setAttribute("content", content);
    };

    upsertMeta(`meta[name="description"]`, "name", "description", description);
    upsertMeta(`meta[property="og:title"]`, "property", "og:title", fullTitle);
    upsertMeta(`meta[property="og:description"]`, "property", "og:description", description);
    upsertMeta(`meta[property="og:site_name"]`, "property", "og:site_name", SITE_NAME);
    upsertMeta(`meta[name="twitter:title"]`, "name", "twitter:title", fullTitle);
    upsertMeta(`meta[name="twitter:description"]`, "name", "twitter:description", description);

    const img = ogImage || DEFAULT_OG_IMAGE;
    upsertMeta(`meta[property="og:image"]`, "property", "og:image", img);
    upsertMeta(`meta[name="twitter:image"]`, "name", "twitter:image", img);
    upsertMeta(`meta[property="og:image:width"]`, "property", "og:image:width", "1200");
    upsertMeta(`meta[property="og:image:height"]`, "property", "og:image:height", "630");
    upsertMeta(`meta[name="twitter:card"]`, "name", "twitter:card", "summary_large_image");

    if (canonical) {
        upsertMeta(`meta[property="og:url"]`, "property", "og:url", canonical);
        let link = document.querySelector(`link[rel="canonical"]`);
        if (!link) {
            link = document.createElement("link");
            link.setAttribute("rel", "canonical");
            document.head.appendChild(link);
        }
        link.setAttribute("href", canonical);
    }
};

/**
 * Inject / update a JSON-LD <script> block by id.
 * Multiple schemas can coexist with different ids.
 */
export const setStructuredData = (data, id = "page-jsonld") => {
    if (typeof document === "undefined") return;
    let el = document.getElementById(id);
    if (!el) {
        el = document.createElement("script");
        el.type = "application/ld+json";
        el.id = id;
        document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
};

/**
 * Remove a JSON-LD block by id (call on unmount to avoid stale schemas).
 */
export const removeStructuredData = (id = "page-jsonld") => {
    if (typeof document === "undefined") return;
    document.getElementById(id)?.remove();
};

/**
 * Build a TechArticle schema for a calculator page.
 * https://schema.org/TechArticle
 */
export const buildTechArticleSchema = (calc, cat) => ({
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: calc.title,
    description: calc.description,
    url: `${BASE_URL}/calculator/${calc.slug}`,
    datePublished: "2024-01-01",
    dateModified: new Date().toISOString().split("T")[0],
    author: {
        "@type": "Organization",
        name: SITE_NAME,
        url: BASE_URL,
    },
    publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        url: BASE_URL,
        logo: {
            "@type": "ImageObject",
            url: `${BASE_URL}/favicon.svg`,
        },
    },
    image: DEFAULT_OG_IMAGE,
    mainEntityOfPage: {
        "@type": "WebPage",
        "@id": `${BASE_URL}/calculator/${calc.slug}`,
    },
    about: {
        "@type": "Thing",
        name: cat?.name || calc.category,
    },
    proficiencyLevel: "Beginner",
    dependencies: "None",
});

/**
 * Build FAQPage schema from a calculator's faqs array.
 */
export const buildFAQSchema = (faqs) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
});

/**
 * Build BreadcrumbList schema.
 */
export const buildBreadcrumbSchema = (items) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        ...items.map((it, idx) => ({
            "@type": "ListItem",
            position: idx + 2,
            name: it.name,
            ...(it.to ? { item: `${BASE_URL}${it.to}` } : {}),
        })),
    ],
});

export default { setSEO, setStructuredData, removeStructuredData, buildTechArticleSchema, buildFAQSchema, buildBreadcrumbSchema };
