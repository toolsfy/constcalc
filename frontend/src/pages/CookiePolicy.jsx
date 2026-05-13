import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { setSEO } from "../lib/seo";

const Section = ({ id, title, children }) => (
    <section id={id} className="mt-10 scroll-mt-24">
        <h2 className="font-display text-2xl font-black tracking-tight">{title}</h2>
        <div className="mt-3 space-y-3 leading-relaxed text-foreground/85">{children}</div>
    </section>
);

const COOKIES = [
    {
        name: "csc-theme",
        category: "Strictly necessary",
        purpose: "Stores your light / dark mode preference so the site renders correctly on next visit.",
        duration: "1 year",
        firstParty: true,
    },
    {
        name: "csc-locale",
        category: "Strictly necessary",
        purpose: "Stores the language code (e.g. en, es, ar) you've chosen for the UI.",
        duration: "1 year",
        firstParty: true,
    },
    {
        name: "csc-currency",
        category: "Strictly necessary",
        purpose: "Stores the currency (USD, INR, EUR…) used to render monetary results across all calculators.",
        duration: "1 year",
        firstParty: true,
    },
    {
        name: "csc-fx-rates",
        category: "Strictly necessary",
        purpose: "Caches FX rates between currencies so calculators render quickly without an API hit.",
        duration: "7 days",
        firstParty: true,
    },
    {
        name: "csc-invoice-v1, csc-inventory-v1, csc-reminders-v1",
        category: "Strictly necessary",
        purpose: "Auto-saves your invoice drafts, inventory entries and reminders so you don't lose work on reload.",
        duration: "Until you clear browser data",
        firstParty: true,
    },
    {
        name: "_ph_*",
        category: "Analytics",
        purpose: "PostHog anonymous product-analytics cookies — count page views, browser type, country (from truncated IP).",
        duration: "Up to 12 months",
        firstParty: false,
    },
    {
        name: "__Secure-*ID*, _gads, _gid, _ga, IDE, NID",
        category: "Advertising",
        purpose: "Google AdSense / Google services. Used only when ad slots are enabled. Set by ad-network domains.",
        duration: "Up to 24 months",
        firstParty: false,
    },
];

export const CookiePolicy = () => {
    useEffect(() => {
        setSEO({
            title: "Cookie Policy",
            description: "How CalcStructCost.com uses cookies and similar technologies. Detailed cookie inventory, opt-out instructions and your rights under GDPR & ePrivacy.",
            canonical: "https://calcstructcost.com/cookie-policy",
        });
    }, []);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Cookie Policy" }]} />
            <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-20">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Last updated: 8 February 2026</p>
                <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">Cookie Policy</h1>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                    This Cookie Policy explains how CalcStructCost.com uses cookies, localStorage and similar technologies when you visit calcstructcost.com. It should be read together with our <Link className="text-amber-600 underline dark:text-amber-400" to="/privacy">Privacy Policy</Link>.
                </p>

                <Section id="what-are-cookies" title="1. What are cookies?">
                    <p>Cookies are small text files placed on your device when you visit a website. They help the site remember your preferences, log you in, run analytics or display ads. CalcStructCost also uses HTML5 <code>localStorage</code>, which behaves like a cookie but is stored entirely in your browser and never transmitted to a server.</p>
                </Section>

                <Section id="categories" title="2. Categories of cookies we use">
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li><strong>Strictly necessary</strong> — required for the site to work (theme, language, currency, draft auto-save). These cannot be disabled without breaking core functionality.</li>
                        <li><strong>Analytics</strong> — anonymous usage stats so we know which calculators are valuable.</li>
                        <li><strong>Advertising</strong> — used only when display ads are active. May include personalisation cookies set by Google AdSense or similar networks.</li>
                    </ul>
                </Section>

                <Section id="inventory" title="3. Detailed cookie inventory">
                    <div className="mt-4 overflow-x-auto rounded-sm border border-border">
                        <table className="w-full border-collapse text-left text-sm">
                            <thead className="border-b border-border bg-secondary/40">
                                <tr>
                                    <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Name</th>
                                    <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Category</th>
                                    <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Purpose</th>
                                    <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Duration</th>
                                    <th className="px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Party</th>
                                </tr>
                            </thead>
                            <tbody>
                                {COOKIES.map((c, i) => (
                                    <tr key={i} className="border-b border-border last:border-0 align-top">
                                        <td className="px-3 py-2"><code className="break-all text-xs">{c.name}</code></td>
                                        <td className="px-3 py-2 text-xs">{c.category}</td>
                                        <td className="px-3 py-2 text-xs leading-relaxed">{c.purpose}</td>
                                        <td className="px-3 py-2 text-xs">{c.duration}</td>
                                        <td className="px-3 py-2 text-xs">{c.firstParty ? "1st-party" : "3rd-party"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Section>

                <Section id="how-to-control" title="4. How to control cookies">
                    <p>You can manage cookies through your browser settings:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://support.google.com/chrome/answer/95647">Chrome</a></li>
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer">Firefox</a></li>
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://support.apple.com/guide/safari/manage-cookies-sfri11471/mac">Safari</a></li>
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://support.microsoft.com/en-us/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09">Edge</a></li>
                    </ul>
                    <p>To clear localStorage you can open your browser's developer-tools (F12) → Application → Local Storage → calcstructcost.com → Clear.</p>
                    <p>Disabling strictly-necessary cookies will reset your theme, language and currency on every page-load and may corrupt invoice / inventory draft auto-saves.</p>
                </Section>

                <Section id="ad-opt-out" title="5. Opt-out of advertising cookies">
                    <p>If we display Google AdSense or similar ads, you can opt out of personalised advertising via:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://www.google.com/settings/ads">Google Ad Settings</a></li>
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://www.aboutads.info/choices">DAA WebChoices (US)</a></li>
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://www.youronlinechoices.eu/">YourOnlineChoices (EU)</a></li>
                        <li><a className="text-amber-600 underline dark:text-amber-400" target="_blank" rel="noreferrer noopener" href="https://thenai.org/opt-out/">NAI Opt-Out</a></li>
                    </ul>
                </Section>

                <Section id="changes" title="6. Changes to this policy">
                    <p>We may update this Cookie Policy when our cookie usage evolves. The "Last updated" date at the top reflects the most recent revision.</p>
                </Section>

                <Section id="contact" title="7. Contact">
                    <p>Email us with any cookie-related question at <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a>.</p>
                </Section>

                <p className="mt-12 text-sm text-muted-foreground">
                    See also: <Link className="text-amber-600 underline dark:text-amber-400" to="/privacy">Privacy Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/terms">Terms of Use</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/disclaimer">Disclaimer</Link>
                </p>
            </article>
        </Layout>
    );
};

export default CookiePolicy;
