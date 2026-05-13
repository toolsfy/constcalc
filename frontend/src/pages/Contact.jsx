import { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { setSEO } from "../lib/seo";
import { toast } from "sonner";
import { Envelope, MapPin, Phone, PaperPlaneTilt, CheckCircle } from "@phosphor-icons/react";

export const Contact = () => {
    const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    useEffect(() => {
        setSEO({
            title: "Contact",
            description: "Get in touch with the CalcStructCost team — request a calculator, report an issue or say hello.",
            canonical: "https://calcstructcost.com/contact",
            ogImage: "https://calcstructcost.com/og-image.png",
        });
    }, []);

    const submit = async (e) => {
        e.preventDefault();
        const backendUrl = process.env.REACT_APP_BACKEND_URL || "";
        if (!backendUrl) {
            // No backend configured — show mailto fallback
            toast.success("Please email us directly at info@calcstructcost.com");
            return;
        }
        setSubmitting(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout
        try {
            const url = `${backendUrl}/api/contact`;
            const r = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            if (r.ok) {
                toast.success("Message received — we'll get back to you within two working days.");
                setForm({ name: "", email: "", subject: "", message: "" });
                setDone(true);
            } else if (r.status === 422) {
                // Pydantic validation error — extract first message
                try {
                    const err = await r.json();
                    const detail = err?.detail?.[0]?.msg || "Invalid input. Please check your fields.";
                    toast.error(detail);
                } catch {
                    toast.error("Invalid input. Please check all fields.");
                }
            } else {
                toast.error("Could not send. Try again or email us directly at info@calcstructcost.com.");
            }
        } catch (err) {
            clearTimeout(timeoutId);
            if (err.name === "AbortError") {
                toast.error("Request timed out. Please check your connection and try again.");
            } else {
                toast.error("Network error. Please email us at info@calcstructcost.com.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    const update = (k, v) => setForm((s) => ({ ...s, [k]: v }));

    return (
        <Layout>
            <Breadcrumb items={[{ name: "Contact" }]} />

            <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                <p className="mb-3 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Contact</p>
                <h1 className="font-display text-4xl font-black tracking-tighter sm:text-5xl lg:text-6xl">
                    Drop us a line.
                </h1>
                <p className="mt-3 max-w-2xl text-muted-foreground">
                    Want a new calculator? Spotted an error? Sniffed out a typo? We read every message.
                </p>
            </section>

            <section className="mx-auto w-full max-w-7xl px-4 pb-16 md:px-6 md:pb-24">
                <div className="grid gap-0 border border-border lg:grid-cols-3">
                    {/* Form */}
                    <div className="border-b border-border p-6 md:p-10 lg:col-span-2 lg:border-b-0 lg:border-r">
                        <h2 className="font-display text-2xl font-black tracking-tight">Send a message</h2>
                        {done ? (
                            <div className="mt-6 flex items-start gap-3 border border-emerald-500/40 bg-emerald-500/10 p-5">
                                <CheckCircle size={24} weight="bold" className="text-emerald-600 dark:text-emerald-400" />
                                <div>
                                    <p className="font-display text-lg font-bold">Message sent</p>
                                    <p className="text-sm text-muted-foreground">We'll reply within two working days.</p>
                                </div>
                            </div>
                        ) : (
                            <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2" data-testid="contact-form">
                                <label className="block">
                                    <span className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Name</span>
                                    <input required value={form.name} onChange={(e) => update("name", e.target.value)} data-testid="contact-name" className="h-11 w-full rounded-sm border border-border bg-background px-3 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                                </label>
                                <label className="block">
                                    <span className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Email</span>
                                    <input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} data-testid="contact-email" className="h-11 w-full rounded-sm border border-border bg-background px-3 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                                </label>
                                <label className="block sm:col-span-2">
                                    <span className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Subject</span>
                                    <input required value={form.subject} onChange={(e) => update("subject", e.target.value)} data-testid="contact-subject" className="h-11 w-full rounded-sm border border-border bg-background px-3 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                                </label>
                                <label className="block sm:col-span-2">
                                    <span className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Message</span>
                                    <textarea required rows={6} value={form.message} onChange={(e) => update("message", e.target.value)} data-testid="contact-message" className="w-full rounded-sm border border-border bg-background p-3 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40" />
                                </label>
                                <div className="sm:col-span-2">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        data-testid="contact-submit"
                                        className="inline-flex h-12 items-center gap-2 rounded-sm bg-amber-500 px-6 font-bold tracking-tight text-slate-900 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                                    >
                                        {submitting ? "Sending…" : (<>Send message <PaperPlaneTilt size={16} weight="bold" /></>)}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                    {/* Sidebar */}
                    <div className="bg-secondary/40 p-6 md:p-10">
                        <h3 className="font-display text-lg font-black tracking-tight">Other ways to reach us</h3>
                        <ul className="mt-5 space-y-4 text-sm">
                            <li className="flex items-start gap-3">
                                <Envelope size={18} weight="bold" className="mt-0.5 text-amber-600 dark:text-amber-400" />
                                <div>
                                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Email</p>
                                    <a href="mailto:info@calcstructcost.com" className="hover:text-amber-600 dark:hover:text-amber-400 font-semibold">info@calcstructcost.com</a>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <Phone size={18} weight="bold" className="mt-0.5 text-amber-600 dark:text-amber-400" />
                                <div>
                                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Office hours</p>
                                    <p className="font-semibold">Mon – Fri · 09 : 00 – 17 : 00 UTC</p>
                                </div>
                            </li>
                            <li className="flex items-start gap-3">
                                <MapPin size={18} weight="bold" className="mt-0.5 text-amber-600 dark:text-amber-400" />
                                <div>
                                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Field office</p>
                                    <p className="font-semibold">Worldwide · remote-first</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>
        </Layout>
    );
};

export default Contact;
