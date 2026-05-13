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

export const Terms = () => {
    useEffect(() => {
        setSEO({
            title: "Terms of Use",
            description: "Terms of Use governing access to and use of CalcStructCost.com construction calculators. Read before using the platform.",
            canonical: "https://calcstructcost.com/terms",
        });
    }, []);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Terms of Use" }]} />
            <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-20">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Last updated: 8 February 2026</p>
                <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">Terms of Use</h1>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                    These Terms of Use ("Terms") form a legally binding agreement between you ("User", "you") and CalcStructCost.com ("CalcStructCost", "we", "our") governing your access to and use of the website at calcstructcost.com (the "Service"). By using the Service you confirm that you have read, understood and agree to be bound by these Terms.
                </p>

                <Section id="eligibility" title="1. Eligibility">
                    <p>You must be at least 13 years old to use CalcStructCost. If you are between 13 and 18, you confirm that a parent or legal guardian has reviewed these Terms with you.</p>
                </Section>

                <Section id="license" title="2. Licence to use the Service">
                    <p>We grant you a limited, non-exclusive, non-transferable, revocable licence to access and use CalcStructCost for personal, professional and educational purposes. This licence does not transfer ownership of any content, code or branding to you.</p>
                </Section>

                <Section id="acceptable-use" title="3. Acceptable Use Policy">
                    <p>You agree NOT to:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li>Use the Service for any illegal or fraudulent activity.</li>
                        <li>Reverse-engineer, decompile or attempt to extract proprietary algorithms.</li>
                        <li>Use automated bots, scrapers or crawlers in a way that exceeds reasonable use.</li>
                        <li>Re-publish, mirror or rebrand CalcStructCost as your own product.</li>
                        <li>Upload viruses, malware or any code that could harm the Service or other users.</li>
                        <li>Bypass security measures, rate-limits or access controls.</li>
                        <li>Misrepresent your identity in newsletter signups or contact-form submissions.</li>
                    </ul>
                    <p>Violations may result in immediate termination of access without notice.</p>
                </Section>

                <Section id="not-professional-advice" title="4. Not professional advice">
                    <p>CalcStructCost is provided for informational and educational purposes only. The calculators implement publicly-available engineering formulas and rules-of-thumb but do <strong>not constitute professional engineering, architectural, legal, tax or financial advice</strong>. Critical work — including but not limited to structural design, electrical wiring, plumbing systems, fire safety, building permits, contracts and tax filings — must be reviewed and stamped by a licensed professional in your jurisdiction.</p>
                </Section>

                <Section id="disclaimer-warranty" title="5. Disclaimer of warranties">
                    <p>The Service is provided "AS IS" and "AS AVAILABLE" without warranties of any kind, express or implied, including but not limited to fitness for a particular purpose, merchantability, accuracy, non-infringement and uninterrupted availability. We do not guarantee that calculations are free from error.</p>
                    <p>See our full <Link to="/disclaimer" className="text-amber-600 underline dark:text-amber-400">Disclaimer</Link> for additional details.</p>
                </Section>

                <Section id="limitation-of-liability" title="6. Limitation of liability">
                    <p>To the maximum extent permitted by law, CalcStructCost and its operators shall not be liable for any indirect, incidental, special, consequential, exemplary or punitive damages, or any loss of profits, revenue, data, goodwill or business opportunities arising out of or related to your use of (or inability to use) the Service.</p>
                    <p>Where liability cannot be excluded under applicable law, our aggregate liability is limited to USD 50.</p>
                </Section>

                <Section id="indemnity" title="7. Indemnification">
                    <p>You agree to indemnify and hold CalcStructCost harmless from any claim, demand, loss or expense (including reasonable legal fees) arising from your breach of these Terms, your misuse of the Service, or your violation of any law or third-party right.</p>
                </Section>

                <Section id="ip" title="8. Intellectual property">
                    <p>All branding, logos, copy, design, screenshots, original calculators, code samples and explanatory text are © {new Date().getFullYear()} CalcStructCost.com. Engineering formulas referencing public codes (IS, IEC, NEC, BS, EN, ASTM, ASCE) are credited to their respective standards bodies. You may quote up to 200 words with attribution and a do-follow link to the source page.</p>
                </Section>

                <Section id="user-content" title="9. User-submitted content">
                    <p>If you send us feedback, suggestions or content via the contact form or email, you grant us a worldwide, royalty-free licence to use it for improving the Service, without attribution unless you explicitly request it.</p>
                </Section>

                <Section id="advertising" title="10. Advertising disclosure">
                    <p>CalcStructCost is supported by display ads (potentially Google AdSense) and may include affiliate links to engineering software, books or services. See our <Link to="/affiliate-disclosure" className="text-amber-600 underline dark:text-amber-400">Affiliate Disclosure</Link> for details. Ad-supported access keeps our calculators 100 % free.</p>
                </Section>

                <Section id="termination" title="11. Termination">
                    <p>We may suspend or terminate your access to the Service at any time, with or without notice, for breach of these Terms or for any other reason. You may stop using the Service at any time.</p>
                </Section>

                <Section id="modifications" title="12. Modifications">
                    <p>We may update these Terms periodically. Material changes will be announced via the homepage banner or email at least 30 days before they take effect. Your continued use after the effective date constitutes acceptance.</p>
                </Section>

                <Section id="governing-law" title="13. Governing law and dispute resolution">
                    <p>These Terms are governed by the laws of India, without regard to conflict-of-law provisions. Any dispute arising out of or relating to these Terms shall be resolved exclusively in the courts of competent jurisdiction in Bangalore, Karnataka, India. Where applicable consumer-protection laws of your jurisdiction grant additional rights, those laws shall continue to apply.</p>
                </Section>

                <Section id="severability" title="14. Severability">
                    <p>If any provision of these Terms is found unenforceable, the remaining provisions shall continue in full force and effect.</p>
                </Section>

                <Section id="contact" title="15. Contact">
                    <p>Questions about these Terms? Email us at <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a>.</p>
                </Section>

                <p className="mt-12 text-sm text-muted-foreground">
                    See also: <Link className="text-amber-600 underline dark:text-amber-400" to="/privacy">Privacy Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/disclaimer">Disclaimer</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/cookie-policy">Cookie Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/dmca">DMCA</Link>
                </p>
            </article>
        </Layout>
    );
};

export default Terms;
