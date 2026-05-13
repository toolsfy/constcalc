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

export const DMCA = () => {
    useEffect(() => {
        setSEO({
            title: "DMCA Policy",
            description: "Digital Millennium Copyright Act notice & takedown procedure for CalcStructCost.com. How to file a copyright infringement claim or counter-notice.",
            canonical: "https://calcstructcost.com/dmca",
        });
    }, []);

    return (
        <Layout>
            <Breadcrumb items={[{ name: "DMCA Policy" }]} />
            <article className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-20">
                <p className="font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Last updated: 8 February 2026</p>
                <h1 className="mt-3 font-display text-4xl font-black tracking-tighter sm:text-5xl">DMCA Policy</h1>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground">
                    CalcStructCost.com respects the intellectual property rights of others and expects its users to do the same. This page describes how copyright owners can submit a Digital Millennium Copyright Act (17 U.S.C. § 512) takedown notice, and how users can submit a counter-notice if their content was removed in error.
                </p>

                <Section id="reporting" title="1. Reporting copyright infringement">
                    <p>If you believe content on CalcStructCost.com infringes your copyright, please send a written notice ("DMCA Notice") to our designated agent at <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com?subject=DMCA%20Takedown%20Notice">info@calcstructcost.com</a> with the subject line <em>"DMCA Takedown Notice"</em>.</p>
                </Section>

                <Section id="required-info" title="2. Required information">
                    <p>To be valid under 17 U.S.C. § 512(c)(3), your DMCA Notice MUST include all of the following:</p>
                    <ol className="ml-5 list-decimal space-y-1.5">
                        <li>A physical or electronic signature of the copyright owner or authorised agent.</li>
                        <li>Identification of the copyrighted work claimed to be infringed (URL or detailed description).</li>
                        <li>Identification of the material that is claimed to be infringing — including the exact URL on calcstructcost.com.</li>
                        <li>Your contact information: full name, postal address, telephone number and email.</li>
                        <li>A statement that you have a good-faith belief that the use is not authorised by the copyright owner, its agent, or the law.</li>
                        <li>A statement, under penalty of perjury, that the information in your notice is accurate and that you are authorised to act on behalf of the copyright owner.</li>
                    </ol>
                    <p>Notices missing any of the above may be invalid. Please err on the side of providing too much detail rather than too little.</p>
                </Section>

                <Section id="response" title="3. Our response">
                    <p>Upon receipt of a valid DMCA Notice we will:</p>
                    <ul className="ml-5 list-disc space-y-1.5">
                        <li>Acknowledge receipt within 2 business days.</li>
                        <li>Promptly investigate and, where appropriate, remove or disable access to the allegedly infringing material.</li>
                        <li>Notify the user who posted the material (where reasonably possible) and forward your notice to them.</li>
                        <li>Document the take-down in our internal infringement log.</li>
                    </ul>
                </Section>

                <Section id="counter-notice" title="4. Counter-notice procedure">
                    <p>If you are a CalcStructCost user whose content has been removed under a DMCA Notice and you believe the removal was in error or due to misidentification, you may file a counter-notice. To be effective the counter-notice must include:</p>
                    <ol className="ml-5 list-decimal space-y-1.5">
                        <li>Your physical or electronic signature.</li>
                        <li>Identification of the material that was removed and its prior URL.</li>
                        <li>A statement under penalty of perjury that you have a good-faith belief the material was removed as a result of mistake or misidentification.</li>
                        <li>Your name, address, telephone number, email, and consent to the jurisdiction of the federal district court for your judicial district (or the Southern District of New York if you are outside the United States).</li>
                        <li>A statement that you will accept service of process from the original complainant.</li>
                    </ol>
                    <p>Send counter-notices to the same address: <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com?subject=DMCA%20Counter-Notice">info@calcstructcost.com</a> with subject <em>"DMCA Counter-Notice"</em>.</p>
                </Section>

                <Section id="repeat-offender" title="5. Repeat-infringer policy">
                    <p>In accordance with the DMCA and other applicable laws, CalcStructCost has adopted a policy of terminating, in appropriate circumstances and at our sole discretion, accounts and IP addresses that are deemed to be repeat infringers.</p>
                </Section>

                <Section id="false-claims" title="6. False claims warning">
                    <p>Knowingly making a material misrepresentation in a DMCA Notice or counter-notice may subject you to liability for damages, costs and attorneys' fees under 17 U.S.C. § 512(f). Please ensure you are the rightful copyright owner (or authorised agent) before filing.</p>
                </Section>

                <Section id="agent" title="7. Designated DMCA Agent">
                    <p><strong>Email:</strong> <a className="font-semibold text-amber-600 underline dark:text-amber-400" href="mailto:info@calcstructcost.com">info@calcstructcost.com</a><br />
                    <strong>Subject:</strong> DMCA Takedown Notice / DMCA Counter-Notice<br />
                    <strong>Postal address:</strong> Available on legitimate written request.</p>
                </Section>

                <p className="mt-12 text-sm text-muted-foreground">
                    See also: <Link className="text-amber-600 underline dark:text-amber-400" to="/privacy">Privacy Policy</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/terms">Terms of Use</Link> · <Link className="text-amber-600 underline dark:text-amber-400" to="/disclaimer">Disclaimer</Link>
                </p>
            </article>
        </Layout>
    );
};

export default DMCA;
