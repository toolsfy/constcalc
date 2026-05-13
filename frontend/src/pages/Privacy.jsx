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

export const Privacy = () => {
    useEffect(() => {
        setSEO({
            title: "Privacy Policy",
            description: "How CalcStructCost.com collects, uses and protects your data. GDPR, CCPA and AdSense compliant. All calculations stay on your device.",
            canonical: "https://calcstructcost.com/privacy",
        });
    }, []);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Privacy Policy" }]} />
            <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-20">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Last updated: 8 February 2026 · Effective: 1 February 2026</p>
                <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">Privacy Policy</h1>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                    CalcStructCost.com ("CalcStructCost", "we", "us", "our") respects the privacy of every visitor and customer. This Privacy Policy explains what we collect, why we collect it, who we share it with and the rights you have over your data.
                </p>

                <Section id="data-controller" title="1. Who we are (Data Controller)">
                    <p>CalcStructCost.com is operated by an independent engineering technology team. For any privacy-related question or to exercise your rights, contact our Data Protection inbox at <a className="font-semibold text-amber-600 underline-offset-2 hover:underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a>.</p>
                </Section>

                <Section id="information-we-collect" title="2. Information we collect">
                    <p><strong>2.1 Information you provide directly</strong> — when you subscribe to the newsletter, send us a contact-form message or submit feedback, we collect your email address, optional name and the content of your message.</p>
                    <p><strong>2.2 Information collected automatically</strong> — like most websites, our analytics partner (PostHog) records anonymous page-view counts, browser type, screen size, country (derived from IP, never stored), and referrer URL. IP addresses are truncated before storage.</p>
                    <p><strong>2.3 Information stored locally on your device</strong> — your light/dark theme, language, currency, invoice drafts and inventory entries are stored in your browser's localStorage. They never leave your device unless you explicitly export and email them.</p>
                    <p><strong>2.4 What we DO NOT collect</strong> — we do not collect or transmit any of the numbers you type into our calculators. All math runs locally in JavaScript on your device.</p>
                </Section>

                <Section id="legal-bases" title="3. Legal bases for processing (GDPR Art. 6)">
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li><strong>Consent</strong> — for newsletter signups and any optional analytics cookies.</li>
                        <li><strong>Legitimate interests</strong> — for security logging and fraud-prevention.</li>
                        <li><strong>Contract performance</strong> — to reply to your contact-form messages.</li>
                        <li><strong>Legal obligation</strong> — when we are required by law to retain or disclose data.</li>
                    </ul>
                </Section>

                <Section id="how-we-use" title="4. How we use information">
                    <p>We use the information we collect to: (a) deliver and improve our calculators; (b) send the weekly newsletter you subscribed to; (c) reply to your contact-form messages; (d) understand which calculators are most valuable so we can prioritise improvements; (e) protect against abuse, spam and security threats.</p>
                    <p>We <strong>never sell, rent or trade</strong> your personal information.</p>
                </Section>

                <Section id="advertising" title="5. Advertising & Google AdSense">
                    <p>CalcStructCost may display third-party ads, including those served by Google AdSense, to keep the platform free. When ads are enabled:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li>Google and other vendors may use cookies to serve ads based on your visits to this and other websites.</li>
                        <li>You may opt out of personalised advertising at <a className="text-amber-600 underline dark:text-amber-400" href="https://www.google.com/settings/ads" target="_blank" rel="noreferrer noopener">Google Ads Settings</a> or via the <a className="text-amber-600 underline dark:text-amber-400" href="https://www.aboutads.info" target="_blank" rel="noreferrer noopener">DAA opt-out</a>.</li>
                        <li>Children's data: in compliance with COPPA, we do not knowingly collect data from users under the age of 13. If you believe a child has submitted data to us, please contact us and we will delete it.</li>
                    </ul>
                </Section>

                <Section id="sharing" title="6. Sharing your information">
                    <p>We share data only with sub-processors who help us run the service:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li><strong>PostHog</strong> — privacy-respecting product analytics (US/EU regional servers).</li>
                        <li><strong>Hosting & CDN</strong> — content delivery, DDoS protection, TLS termination.</li>
                        <li><strong>Email</strong> — newsletter delivery via a transactional-email provider.</li>
                        <li><strong>Google AdSense</strong> — when ad slots are active (see Section 5).</li>
                    </ul>
                    <p>All sub-processors are bound by data-processing agreements that meet GDPR Article 28 standards.</p>
                </Section>

                <Section id="retention" title="7. Data retention">
                    <p>Newsletter subscriptions are retained until you unsubscribe. Contact-form messages are retained for up to 24 months for support history. Server logs and anonymous analytics are retained for 12 months. localStorage stays on your device until you clear browser data.</p>
                </Section>

                <Section id="rights" title="8. Your rights (GDPR / CCPA)">
                    <p>You have the right to: (a) access the personal data we hold about you; (b) correct inaccurate data; (c) request deletion (right to be forgotten); (d) object to or restrict processing; (e) request a portable copy; (f) lodge a complaint with your data-protection authority. CCPA residents also have the right to know which categories of data we sell — none, since we do not sell data.</p>
                    <p>To exercise any right, email <a className="text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a>. We respond within 30 days.</p>
                </Section>

                <Section id="security" title="9. Security">
                    <p>We use HTTPS everywhere, encrypted databases, and least-privilege access controls. No internet system is 100 % secure, but we follow current best practices. If we discover a data breach affecting you, we will notify the appropriate authorities and you within 72 hours.</p>
                </Section>

                <Section id="international" title="10. International transfers">
                    <p>Our infrastructure is hosted in the EU and US. Cross-border transfers are protected by Standard Contractual Clauses (SCCs) approved by the European Commission.</p>
                </Section>

                <Section id="changes" title="11. Changes to this policy">
                    <p>We may update this policy as our service evolves. Material changes will be announced on this page at least 30 days before they take effect. Continued use of CalcStructCost.com after the effective date constitutes acceptance of the revised policy.</p>
                </Section>

                <Section id="contact" title="12. Contact">
                    <p>For any privacy question, contact us at <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a>. Postal: CalcStructCost.com, c/o Engineering Tools, World — exact registered address provided on legitimate written request.</p>
                </Section>

                <p className="mt-12 text-sm text-muted-foreground">
                    See also: <Link className="text-amber-600 underline dark:text-amber-400" to="/cookie-policy">Cookie Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/terms">Terms of Use</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/disclaimer">Disclaimer</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/dmca">DMCA</Link>
                </p>
            </article>
        </Layout>
    );
};

export default Privacy;
