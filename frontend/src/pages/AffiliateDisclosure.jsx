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

export const AffiliateDisclosure = () => {
    useEffect(() => {
        setSEO({
            title: "Affiliate Disclosure",
            description: "FTC-compliant affiliate disclosure for CalcStructCost.com. We may earn commission from qualifying purchases via affiliate links — at no extra cost to you.",
            canonical: "https://calcstructcost.com/affiliate-disclosure",
        });
    }, []);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Affiliate Disclosure" }]} />
            <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-20">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Last updated: 8 February 2026</p>
                <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">Affiliate Disclosure</h1>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                    Per the U.S. Federal Trade Commission's 16 CFR § 255 "Endorsement Guides", we want to be transparent about how CalcStructCost.com earns revenue.
                </p>

                <Section id="how-we-make-money" title="1. How we keep CalcStructCost free">
                    <p>CalcStructCost.com is supported by three revenue streams:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li><strong>Display advertising</strong> — third-party banner ads (e.g. Google AdSense) shown alongside our content.</li>
                        <li><strong>Affiliate links</strong> — recommendations to engineering software, books, courses or tools where we may earn a small commission per sale.</li>
                        <li><strong>Sponsorships</strong> — clearly labelled "Sponsored by …" placements from brands relevant to engineers, contractors and builders.</li>
                    </ul>
                </Section>

                <Section id="what-is-affiliate" title="2. What is an affiliate link?">
                    <p>An affiliate link is a special URL that tracks the click and any subsequent purchase. If you click an affiliate link on CalcStructCost.com and complete a purchase on the merchant's site, the merchant pays us a small commission (typically 2-15 % of the order value). <strong>You pay nothing extra.</strong> The price you see is identical to what you'd see clicking through any other channel.</p>
                </Section>

                <Section id="programs" title="3. Affiliate programmes we may participate in">
                    <p>CalcStructCost may participate in (or join in future) affiliate programmes including but not limited to:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li>Amazon Associates Programme</li>
                        <li>Autodesk / AutoCAD partner programme</li>
                        <li>Bluebeam, Procore, PlanGrid affiliate networks</li>
                        <li>Educational platforms (Udemy, Coursera, edX) partner programmes</li>
                        <li>Engineering software vendors (SAP2000, ETABS, STAAD, Revit add-ons)</li>
                    </ul>
                    <p>As an Amazon Associate, when applicable, CalcStructCost.com earns from qualifying purchases.</p>
                </Section>

                <Section id="our-promise" title="4. Our editorial promise">
                    <p>We commit to:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li><strong>Recommend only products we'd use ourselves</strong> — never just because the commission is highest.</li>
                        <li><strong>Clearly label sponsored content</strong> — never confuse advertising with editorial.</li>
                        <li><strong>Disclose affiliate relationships</strong> at the top of any review article that includes affiliate links.</li>
                        <li><strong>Disable affiliate tracking</strong> if you've enabled "Do Not Track" in your browser, where technically feasible.</li>
                    </ul>
                </Section>

                <Section id="ftc-statement" title="5. FTC compliance statement">
                    <p>Some links on this website may be affiliate links. CalcStructCost.com is a participant in various affiliate advertising programmes designed to provide a means for sites to earn referral fees by linking to qualifying merchants. Where we participate, we will identify the relationship per FTC guidance.</p>
                </Section>

                <Section id="amazon-disclosure" title="6. Amazon disclosure">
                    <p>If we link to amazon.com, amazon.in, amazon.co.uk or any regional Amazon site, those links may be Amazon Associates affiliate links. As an Amazon Associate, CalcStructCost.com may earn from qualifying purchases at no additional cost to you.</p>
                </Section>

                <Section id="ads-disclosure" title="7. Display advertising disclosure">
                    <p>CalcStructCost may display third-party advertisements (e.g. Google AdSense). These ads are clearly distinguishable from our editorial content. Ad networks may use cookies to deliver personalised ads. See our <Link className="text-amber-600 underline dark:text-amber-400" to="/privacy">Privacy Policy</Link> and <Link className="text-amber-600 underline dark:text-amber-400" to="/cookie-policy">Cookie Policy</Link> for opt-out instructions.</p>
                </Section>

                <Section id="contact" title="8. Contact">
                    <p>If you have any questions about our affiliate relationships or sponsorship policies, email <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a>.</p>
                </Section>

                <p className="mt-12 text-sm text-muted-foreground">
                    See also: <Link className="text-amber-600 underline dark:text-amber-400" to="/privacy">Privacy Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/terms">Terms of Use</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/disclaimer">Disclaimer</Link>
                </p>
            </article>
        </Layout>
    );
};

export default AffiliateDisclosure;
