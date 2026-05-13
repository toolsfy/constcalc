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

export const Disclaimer = () => {
    useEffect(() => {
        setSEO({
            title: "Disclaimer",
            description: "Important disclaimer for CalcStructCost.com construction calculators. Results are for informational purposes only and must be verified by a licensed professional.",
            canonical: "https://calcstructcost.com/disclaimer",
        });
    }, []);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Disclaimer" }]} />
            <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-20">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Last updated: 8 February 2026</p>
                <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">Disclaimer</h1>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                    The information and calculators provided on CalcStructCost.com (the "Service") are for general informational and educational purposes only. By using this Service you accept the limitations described below.
                </p>

                <Section id="no-professional-advice" title="1. Not professional advice">
                    <p>The calculators on CalcStructCost are based on publicly-available engineering formulas, rules-of-thumb and code excerpts. They are <strong>not</strong> a substitute for advice from a licensed structural engineer, civil engineer, electrician, plumber, architect, lawyer, accountant or financial advisor in your jurisdiction.</p>
                    <p>Any decision you make based on the output of these calculators is your sole responsibility. We strongly recommend that you cross-check critical work with a qualified, licensed professional and follow your local building code, electrical code and safety regulations.</p>
                </Section>

                <Section id="accuracy" title="2. Accuracy and completeness">
                    <p>While we make every reasonable effort to ensure the formulas and default values are accurate at the time of publication, we make <strong>no warranty</strong> regarding the completeness, reliability, suitability or availability of the Service. Materials, code requirements, currency exchange rates and tax rates change over time and across regions — figures returned by the calculators may not reflect the current rules in your jurisdiction.</p>
                    <p>You are responsible for entering correct inputs and for verifying outputs against your local code and current market conditions.</p>
                </Section>

                <Section id="external-links" title="3. External links">
                    <p>CalcStructCost may contain links to external websites that are not maintained by us. We have no control over the content, privacy practices or accuracy of those external sites and accept no liability for them. The inclusion of any link does not imply endorsement.</p>
                </Section>

                <Section id="affiliate" title="4. Affiliate links">
                    <p>Some links on CalcStructCost are affiliate links. We may receive a small commission at no additional cost to you when you make a purchase through these links. See our full <Link to="/affiliate-disclosure" className="text-amber-600 underline dark:text-amber-400">Affiliate Disclosure</Link>.</p>
                </Section>

                <Section id="ads" title="5. Advertising">
                    <p>The Service is supported by third-party display advertising, which may include Google AdSense. Advertisements are clearly distinguishable from editorial content. We do not endorse advertisers or guarantee the products / services they advertise. See our <Link to="/privacy" className="text-amber-600 underline dark:text-amber-400">Privacy Policy</Link> for ad-related cookie information.</p>
                </Section>

                <Section id="results" title="6. Estimation, not exact pricing">
                    <p>Cost calculators (construction cost, EMI, stamp duty, paint, tile, etc.) generate <strong>estimates</strong> based on user-supplied or default rates. Actual prices depend on local market conditions, supplier negotiations, material grades, labour skill, project complexity and many other factors. Use our outputs as a starting point for budgeting, never as a fixed quote.</p>
                </Section>

                <Section id="liability" title="7. Limitation of liability">
                    <p>Under no circumstance shall CalcStructCost.com or its operators be liable for any direct, indirect, incidental, consequential, special, exemplary or punitive damages, including but not limited to property damage, structural failure, financial loss, project delay, regulatory non-compliance, professional misconduct or personal injury, arising from your use of the Service or reliance on its outputs.</p>
                    <p>Where applicable law does not permit the full exclusion of liability, our aggregate liability is limited to USD 50.</p>
                </Section>

                <Section id="user-responsibility" title="8. Your responsibility">
                    <p>By using the Service you confirm that:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li>You understand the calculators provide estimates only.</li>
                        <li>You will independently verify safety-critical and code-critical outputs with a licensed professional.</li>
                        <li>You will not rely on the Service for engineering sign-off, permit submissions or load-bearing structural decisions without a stamped review.</li>
                        <li>You will follow all applicable local laws, building codes, electrical codes and safety regulations.</li>
                    </ul>
                </Section>

                <Section id="changes" title="9. Updates to this disclaimer">
                    <p>We may revise this Disclaimer at any time. Updates will be reflected by the "Last updated" date at the top of this page. Your continued use of the Service after any changes constitutes acceptance of the revised Disclaimer.</p>
                </Section>

                <Section id="contact" title="10. Contact">
                    <p>Questions about this Disclaimer? Email us at <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a>.</p>
                </Section>

                <p className="mt-12 text-sm text-muted-foreground">
                    See also: <Link className="text-amber-600 underline dark:text-amber-400" to="/privacy">Privacy Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/terms">Terms of Use</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/cookie-policy">Cookie Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/dmca">DMCA</Link>
                </p>
            </article>
        </Layout>
    );
};

export default Disclaimer;
