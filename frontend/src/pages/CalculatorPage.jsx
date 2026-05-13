// Generic calculator renderer — driven by data from /data/calculators.js
// v3 — adds UnitSwitcher per-input, ManualOverridePanel, unit preset switcher
import { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useNavigate, useParams, Link, useSearchParams } from "react-router-dom";
import {
    getCalculator,
    getCalculatorById,
    calculators,
} from "../data/calculators";
import { categories, getCategory } from "../data/categories";
import { Layout } from "../components/Layout";
import { Breadcrumb } from "../components/Breadcrumb";
import { PIcon } from "../components/PIcon";
import { CalculatorCard } from "../components/CalculatorCard";
import { UnitSwitcher } from "../components/UnitSwitcher";
import { ManualOverridePanel } from "../components/ManualOverridePanel";
import {
    ArrowLeft,
    ArrowsClockwise,
    Copy,
    Download,
    Printer,
    ShareNetwork,
    CheckCircle,
    Lightbulb,
    Info,
    SealCheck,
    Calculator as CalculatorIcon,
    CaretRight,
    FileCsv,
    FilePdf,
    LinkSimple,
    Ruler,
} from "@phosphor-icons/react";
import { setSEO, setStructuredData, removeStructuredData, buildTechArticleSchema, buildFAQSchema } from "../lib/seo";
import { resultToText, downloadText, resultToCSV, downloadCSV } from "../lib/exportResult";
import { downloadPDF } from "../lib/exportPdf";
import { toast } from "sonner";
import { useT } from "../lib/i18n/I18nProvider";
import { useCurrency, isMoneyRow } from "../lib/i18n/CurrencyProvider";
import { ChartPanel } from "../components/ChartPanel";
import { isManualOverrideEligible } from "../lib/manualOverrideEligible";
import { UNIT_PRESETS, getDimension } from "../lib/unitSystem";
import { generatePageContent } from "../lib/generatePageContent";
import {
    AboutSection,
    HowToUseSection,
    WhyUseSection,
    InstructionsSection,
    ManualOverrideInfoSection,
} from "../components/ToolPageContent";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "../components/ui/accordion";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../components/ui/select";

// Format big numbers with thousands separators when value is numeric
const fmt = (v) => {
    if (typeof v === "number" && Number.isFinite(v)) {
        if (Math.abs(v) >= 1000) return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
        return String(v);
    }
    return String(v ?? "—");
};

// Standard select field (no unit conversion needed)
const SelectField = ({ input, value, onChange }) => {
    const { name, label, options, help } = input;
    return (
        <label className="block">
            <span className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                {label}
            </span>
            <Select value={String(value)} onValueChange={(v) => onChange(name, v)}>
                <SelectTrigger
                    className="h-11 rounded-sm border border-border bg-background font-mono text-sm focus:ring-2 focus:ring-amber-500"
                    data-testid={`input-${name}`}
                >
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((o) => (
                        <SelectItem key={o.value} value={o.value} className="font-mono text-sm">
                            {o.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {help && <span className="mt-1 block text-xs text-muted-foreground">{help}</span>}
        </label>
    );
};

// Text field (no unit conversion)
const TextField = ({ input, value, onChange }) => {
    const { name, label, unit, help } = input;
    return (
        <label htmlFor={`field-${name}`} className="block">
            <span className="mb-1 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                <span>{label}</span>
                {unit && <span className="text-amber-600 dark:text-amber-400">{unit}</span>}
            </span>
            <input
                type="text"
                id={`field-${name}`}
                value={value}
                onChange={(e) => onChange(name, e.target.value)}
                aria-label={label}
                data-testid={`input-${name}`}
                className="h-11 w-full rounded-sm border border-border bg-background px-3 font-mono text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
            />
            {help && <span className="mt-1 block text-xs text-muted-foreground">{help}</span>}
        </label>
    );
};

// Dispatch to the right field component
const Field = ({ input, value, onChange, activeUnits, onUnitChange }) => {
    if (input.type === "select") return <SelectField input={input} value={value} onChange={onChange} />;
    if (input.type === "text")   return <TextField input={input} value={value} onChange={onChange} />;
    // number — use UnitSwitcher for unit conversion support
    return (
        <UnitSwitcher
            input={input}
            value={value}
            onChange={onChange}
            activeUnits={activeUnits}
            onUnitChange={onUnitChange}
        />
    );
};

// Unit preset switcher bar
const UnitPresetBar = ({ activePreset, onChange }) => (
    <div className="flex items-center gap-2" data-testid="unit-preset-bar">
        <Ruler size={13} weight="bold" className="text-muted-foreground" aria-hidden="true" />
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Units:</span>
        {Object.entries(UNIT_PRESETS).map(([key, preset]) => (
            <button
                key={key}
                type="button"
                onClick={() => onChange(key)}
                data-testid={`unit-preset-${key}`}
                aria-pressed={activePreset === key}
                className={`h-7 rounded-sm px-2.5 font-mono text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                    activePreset === key
                        ? "bg-amber-500 text-slate-900"
                        : "border border-border bg-background text-muted-foreground hover:border-amber-500 hover:text-foreground"
                }`}
            >
                {preset.label}
            </button>
        ))}
    </div>
);

export const CalculatorPage = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const t = useT();
    // Destructure currency state — activeCurrency triggers re-render on switch so results refresh
    const { formatMoney, currency: activeCurrency, meta: ccyMeta } = useCurrency();
    const [searchParams, setSearchParams] = useSearchParams();
    const calc = getCalculator(slug);

    // Redirect calcs with customPath immediately (no flash)
    const [redirecting, setRedirecting] = useState(!!calc?.customPath);
    useEffect(() => {
        if (calc?.customPath) {
            setRedirecting(true);
            navigate(calc.customPath, { replace: true });
        } else {
            setRedirecting(false);
        }
    }, [calc, navigate]);

    // Detect URL params matching calc inputs
    const hasUrlParams = useMemo(() => {
        if (!calc) return false;
        return calc.inputs.some((inp) => searchParams.has(inp.name));
    }, [calc, searchParams]);

    // Initial values: URL param > calc default
    const initial = useMemo(() => {
        if (!calc) return {};
        return calc.inputs.reduce((acc, inp) => {
            const urlVal = searchParams.get(inp.name);
            acc[inp.name] = urlVal !== null && urlVal !== "" ? urlVal : inp.default;
            return acc;
        }, {});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [calc, slug]);

    const [values, setValues] = useState(initial);
    const [flash, setFlash] = useState(false);
    const resultRef = useRef(null);

    // Per-input active unit selections (populated by UnitSwitcher when user changes a unit)
    const [activeUnits, setActiveUnits] = useState({});
    // Active unit preset
    const [activePreset, setActivePreset] = useState("metric");

    useEffect(() => {
        setValues(initial);
        setActiveUnits({});
        setActivePreset("metric");
    }, [initial, slug]);

    // Guard: result must be safe even with bad manual values
    const result = useMemo(() => {
        if (!calc) return null;
        try {
            const r = calc.compute(values);
            // Sanitize primary value
            if (r.primary && !Number.isFinite(r.primary.value) && typeof r.primary.value === "number") {
                r.primary.value = 0;
            }
            // Sanitize breakdown values
            if (Array.isArray(r.breakdown)) {
                r.breakdown = r.breakdown.map((b) => ({
                    ...b,
                    value: typeof b.value === "number" && !Number.isFinite(b.value) ? 0 : b.value,
                }));
            }
            // Debug (enable with: window.__CSC_DEBUG_CURRENCY = true in browser console)
            if (typeof window !== "undefined" && window.__CSC_DEBUG_CURRENCY) {
                // eslint-disable-next-line no-console
                console.group(`[CSC Calc Debug] ${calc.title}`);
                // eslint-disable-next-line no-console
                console.log("Active currency:", activeCurrency, "| Primary:", r.primary.value, r.primary.label);
                // eslint-disable-next-line no-console
                console.groupEnd();
            }
            return r;
        } catch (e) {
            return {
                primary: { label: "Error", value: 0, unit: "" },
                breakdown: [],
                notes: `Calculation error: ${e.message}. Check your inputs.`,
            };
        }
    }, [calc, values, activeCurrency]); // activeCurrency in deps forces re-render on switch

    useEffect(() => {
        setFlash(true);
        const timer = setTimeout(() => setFlash(false), 600);
        return () => clearTimeout(timer);
    }, [result]);

    // Debounced URL sync
    useEffect(() => {
        if (!calc) return;
        const timer = setTimeout(() => {
            const params = new URLSearchParams();
            calc.inputs.forEach((inp) => {
                const v = values[inp.name];
                if (v !== undefined && v !== null && String(v) !== "" && String(v) !== String(inp.default)) {
                    params.set(inp.name, String(v));
                }
            });
            const newQS = params.toString();
            const currentQS = searchParams.toString();
            if (newQS !== currentQS) setSearchParams(params, { replace: true });
        }, 250);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [values, calc]);

    // cat must be declared BEFORE any hooks that reference it (avoids TDZ bug)
    const cat = getCategory(calc?.category);
    // Generate professional content sections from existing calc data (safe when calc is null)
    const pageContent = useMemo(
        () => (calc ? generatePageContent(calc, cat) : null),
        [calc, cat]
    );

    // SEO
    useEffect(() => {
        if (!calc) return;
        setSEO({
            title: calc.title,
            description: calc.description,
            canonical: `https://calcstructcost.com/calculator/${calc.slug}`,
            ogImage: "https://calcstructcost.com/og-image.png",
        });
        setStructuredData(buildTechArticleSchema(calc, cat), "calc-article-jsonld");
        if (calc.faqs?.length) setStructuredData(buildFAQSchema(calc.faqs), "calc-faq-jsonld");
        return () => {
            removeStructuredData("calc-article-jsonld");
            removeStructuredData("calc-faq-jsonld");
        };
    }, [calc, cat]);

    if (!calc) {
        return (
            <Layout>
                <div className="mx-auto max-w-3xl px-6 py-24 text-center">
                    <h2 className="font-display text-3xl font-black">Calculator not found</h2>
                    <p className="mt-3 text-muted-foreground">The tool you're looking for doesn't exist.</p>
                    <Link to="/" className="mt-6 inline-block text-amber-600 underline">Back to home</Link>
                </div>
            </Layout>
        );
    }

    // Show nothing while redirecting to custom tool page
    if (redirecting) return null;

    const related = (calc.relatedIds || [])
        .map((id) => getCalculatorById(id))
        .filter(Boolean)
        .slice(0, 4);

    const onChange = useCallback((name, value) => setValues((v) => ({ ...v, [name]: value })), []);

    const onUnitChange = useCallback((inputName, newUnit) => {
        setActiveUnits((prev) => ({ ...prev, [inputName]: newUnit }));
    }, []);

    // Apply unit preset to all inputs that have a matching dimension
    const applyPreset = useCallback((presetKey) => {
        setActivePreset(presetKey);
        const preset = UNIT_PRESETS[presetKey];
        if (!preset) return;
        const newActiveUnits = { ...activeUnits };
        calc.inputs.forEach((inp) => {
            if (inp.type !== "number" || !inp.unit) return;
            const dim = getDimension(inp.unit);
            if (dim && preset.units[dim]) {
                newActiveUnits[inp.name] = preset.units[dim];
            }
        });
        setActiveUnits(newActiveUnits);
        toast.message(`Switched to ${preset.label} units`, { description: "Input values converted automatically." });
    }, [calc, activeUnits]);

    const reset = () => {
        const fresh = calc.inputs.reduce((acc, inp) => {
            acc[inp.name] = inp.default;
            return acc;
        }, {});
        setValues(fresh);
        setActiveUnits({});
        setActivePreset("metric");
        setSearchParams({}, { replace: true });
        toast.message("Reset to defaults");
    };

    const buildLiveUrl = () => {
        const url = new URL(`${window.location.origin}/calculator/${calc.slug}`);
        calc.inputs.forEach((inp) => {
            const v = values[inp.name];
            if (v !== undefined && v !== null && String(v) !== String(inp.default) && String(v) !== "") {
                url.searchParams.set(inp.name, String(v));
            }
        });
        return url.toString();
    };

    const calculate = () => {
        setFlash(false);
        setTimeout(() => setFlash(true), 0);
        if (resultRef.current && window.innerWidth < 768) {
            resultRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        toast.success("Calculated");
    };

    const copy = async () => {
        const text = resultToText(calc, values, result, { isMoneyRow, formatMoney });
        try { await navigator.clipboard.writeText(text); toast.success(t("toast_copied")); }
        catch { toast.error("Couldn't copy. Try Download instead."); }
    };

    const download = () => {
        const text = resultToText(calc, values, result, { isMoneyRow, formatMoney });
        downloadText(`${calc.slug}-result.txt`, text);
        toast.success(t("toast_txt"));
    };

    const downloadCsv = () => {
        const csv = resultToCSV(calc, values, result, { isMoneyRow, formatMoney });
        downloadCSV(`${calc.slug}-result.csv`, csv);
        toast.success(t("toast_csv"));
    };

    const downloadPdf = () => {
        try { downloadPDF(calc, values, result, { isMoneyRow, formatMoney }); toast.success(t("toast_pdf")); }
        catch { toast.error("Could not generate PDF"); }
    };

    const print = () => window.print();

    const share = async () => {
        const liveUrl = buildLiveUrl();
        const hasParams = liveUrl.includes("?");
        const description = hasParams ? `${calc.title} — pre-filled` : calc.description;
        if (navigator.share) {
            try { await navigator.share({ title: calc.title, text: description, url: liveUrl }); return; }
            catch { /* fall through */ }
        }
        try {
            await navigator.clipboard.writeText(liveUrl);
            toast.success(hasParams ? "Live link copied" : "Calculator link copied");
        } catch { toast.error("Could not share"); }
    };

    const copyLiveLink = async () => {
        const liveUrl = buildLiveUrl();
        try {
            await navigator.clipboard.writeText(liveUrl);
            toast.success("Live link copied to clipboard", {
                description: liveUrl.length > 64 ? liveUrl.slice(0, 64) + "…" : liveUrl,
            });
        } catch { toast.error("Could not copy link"); }
    };

    return (
        <Layout>
            <Breadcrumb
                items={[
                    { name: cat?.name || "Calculator", to: cat ? `/category/${cat.slug}` : undefined },
                    { name: calc.shortTitle },
                ]}
            />

            {/* HERO */}
            <section className="border-b border-border bg-gradient-to-br from-secondary/40 to-background">
                <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                    <button
                        onClick={() => navigate(-1)}
                        data-testid="back-btn"
                        className="mb-6 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400"
                    >
                        <ArrowLeft size={12} weight="bold" /> Back
                    </button>
                    <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-end">
                        <div className={`flex h-20 w-20 items-center justify-center border border-border ${calc.iconBg}`}>
                            <PIcon name={calc.icon} size={40} weight="bold" className={calc.iconColor} />
                        </div>
                        <div>
                            <span className={`mb-3 inline-flex items-center gap-2 border ${cat?.border || "border-border"} ${cat?.bg || "bg-secondary"} px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest ${cat?.accent || ""}`}>
                                <PIcon name={cat?.icon || "Calculator"} size={11} weight="bold" />
                                {cat?.name || calc.category}
                            </span>
                            <h1 className="font-display text-3xl font-black leading-tight tracking-tighter text-foreground sm:text-4xl lg:text-5xl" data-testid="calc-title">
                                {calc.title}
                            </h1>
                            <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                                {calc.longDescription || calc.description}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CALCULATOR */}
            <section className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                {/* Unit preset bar */}
                <div className="mb-4 flex flex-wrap items-center gap-3">
                    <UnitPresetBar activePreset={activePreset} onChange={applyPreset} />
                </div>

                {hasUrlParams && (
                    <div
                        data-testid="shared-link-banner"
                        className="mb-6 flex items-start gap-3 border-l-2 border-amber-500 bg-amber-500/10 p-4 text-sm"
                    >
                        <LinkSimple size={18} weight="bold" className="mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
                        <div className="flex-1">
                            <p className="font-display text-sm font-bold text-amber-800 dark:text-amber-200">
                                Values pre-filled from a shared link
                            </p>
                            <p className="mt-0.5 text-xs text-amber-700/90 dark:text-amber-300/90">
                                Adjust any field freely, or hit <span className="font-mono">Reset</span> to start from defaults.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setSearchParams({}, { replace: true });
                                setValues(calc.inputs.reduce((a, i) => ((a[i.name] = i.default), a), {}));
                            }}
                            data-testid="dismiss-shared-banner"
                            className="ml-2 inline-flex h-8 items-center rounded-sm border border-amber-500/40 px-3 font-mono text-[10px] font-semibold uppercase tracking-widest text-amber-700 hover:bg-amber-500 hover:text-slate-900 dark:text-amber-300 transition-colors"
                        >
                            Reset
                        </button>
                    </div>
                )}

                <div className="grid gap-0 border border-border md:grid-cols-5">
                    {/* Inputs */}
                    <div className="border-b border-border p-6 md:col-span-3 md:border-b-0 md:border-r md:p-8" data-testid="calc-inputs">
                        <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Step 01</p>
                        <h2 className="mb-6 font-display text-xl font-black tracking-tight">Enter your values</h2>
                        <div className="grid gap-5 sm:grid-cols-2">
                            {calc.inputs.map((inp) => (
                                <Field
                                    key={inp.name}
                                    input={inp}
                                    value={values[inp.name]}
                                    onChange={onChange}
                                    activeUnits={activeUnits}
                                    onUnitChange={onUnitChange}
                                />
                            ))}
                        </div>

                        {/* Manual Override Panel — only for estimation-based calcs */}
                        {isManualOverrideEligible(calc) && (
                            <ManualOverridePanel calc={calc} values={values} onChange={onChange} />
                        )}

                        <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-6">
                            <button onClick={calculate} data-testid="calculate-btn"
                                className="inline-flex h-10 items-center gap-2 rounded-sm bg-amber-500 px-5 font-mono text-xs font-bold uppercase tracking-widest text-slate-900 hover:bg-amber-400 focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:outline-none transition-colors">
                                <CalculatorIcon size={14} weight="bold" /> {t("action_calculate")}
                            </button>
                            <button onClick={reset} data-testid="reset-btn"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 focus-visible:outline-none transition-colors">
                                <ArrowsClockwise size={14} weight="bold" /> {t("action_reset")}
                            </button>
                            <button onClick={copy} data-testid="copy-btn"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 focus-visible:outline-none transition-colors">
                                <Copy size={14} weight="bold" /> {t("action_copy")}
                            </button>
                            <button onClick={download} data-testid="download-btn"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 focus-visible:outline-none transition-colors">
                                <Download size={14} weight="bold" /> .txt
                            </button>
                            <button onClick={downloadCsv} data-testid="download-csv-btn"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 focus-visible:outline-none transition-colors">
                                <FileCsv size={14} weight="bold" /> .csv
                            </button>
                            <button onClick={downloadPdf} data-testid="download-pdf-btn"
                                title="Save a branded PDF report of inputs, results & formula"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 focus-visible:outline-none transition-colors">
                                <FilePdf size={14} weight="bold" /> .pdf
                            </button>
                            <button onClick={print} data-testid="print-btn"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 focus-visible:outline-none transition-colors">
                                <Printer size={14} weight="bold" /> {t("action_print")}
                            </button>
                            <button onClick={share} data-testid="share-btn"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-border bg-background px-4 font-mono text-xs font-semibold uppercase tracking-widest hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-1 focus-visible:outline-none transition-colors">
                                <ShareNetwork size={14} weight="bold" /> {t("action_share")}
                            </button>
                            <button onClick={copyLiveLink} data-testid="live-link-btn"
                                title="Copy a link that pre-fills the calculator with your current values"
                                className="inline-flex h-10 items-center gap-2 rounded-sm border border-amber-500/60 bg-amber-500/10 px-4 font-mono text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-300 hover:bg-amber-500 hover:text-slate-900 transition-colors">
                                <LinkSimple size={14} weight="bold" /> {t("action_live_link")}
                            </button>
                        </div>
                    </div>

                    {/* Results — aria-live so screen readers announce updates */}
                    <div ref={resultRef} className="bg-secondary/30 p-6 md:col-span-2 md:p-8" data-testid="calc-results" aria-live="polite" aria-atomic="false">
                        <p className="mb-1 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Step 02</p>
                        <div className="mb-6 flex items-center justify-between">
                            <h2 className="font-display text-xl font-black tracking-tight">{t("result_title")}</h2>
                            {/* Live currency indicator — updates when user switches currency */}
                            <span
                                className="inline-flex items-center gap-1.5 border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:text-amber-300"
                                data-testid="active-currency-badge"
                                title={ccyMeta?.name}
                            >
                                {ccyMeta?.flag} {activeCurrency}
                            </span>
                        </div>

                        <div className={`border border-amber-500 bg-amber-500/10 p-5 ${flash ? "result-flash" : ""}`} data-testid="primary-result">
                            <p className="font-mono text-[10px] uppercase tracking-widest text-amber-700 dark:text-amber-300">
                                {result.primary.label}
                            </p>
                            <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-foreground sm:text-4xl break-all">
                                {isMoneyRow(result.primary)
                                    ? formatMoney(result.primary.value)
                                    : <>{fmt(result.primary.value)}<span className="ml-1.5 text-base font-medium text-muted-foreground">{result.primary.unit}</span></>}
                            </p>
                        </div>

                        {result.breakdown?.length > 0 && (
                            <div className="mt-5 divide-y divide-border border border-border bg-background">
                                {result.breakdown.map((b, i) => (
                                    <div key={i} className="flex items-center justify-between px-4 py-2.5">
                                        <span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{b.label}</span>
                                        <span className="font-mono text-sm font-semibold tabular-nums" data-keep-ltr="true">
                                            {isMoneyRow(b)
                                                ? formatMoney(b.value)
                                                : <>{fmt(b.value)} <span className="text-muted-foreground">{b.unit}</span></>}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                        {result.notes && (
                            <p className="mt-4 flex items-start gap-2 border-l-2 border-amber-500 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-300">
                                <Info size={14} weight="bold" className="mt-0.5 shrink-0" />
                                {result.notes}
                            </p>
                        )}

                        {result.chart && <div className="mt-5 -mx-5 sm:-mx-6"><ChartPanel chart={result.chart} /></div>}
                    </div>
                </div>
            </section>

            {/* FORMULA */}
            <section data-section="formula" className="border-t border-border bg-secondary/30">
                <div className="mx-auto w-full max-w-7xl grid gap-12 px-4 py-12 md:grid-cols-2 md:px-6 md:py-16">
                    <div>
                        <p className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                            <Lightbulb size={12} weight="bold" /> Formula
                        </p>
                        <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">How this calculator works</h2>
                        <pre className="mt-6 overflow-x-auto border border-border bg-background p-5 font-mono text-base font-semibold text-amber-600 dark:text-amber-400" data-testid="formula-block">
                            {calc.formula.equation}
                        </pre>
                        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{calc.formula.explanation}</p>
                        {Array.isArray(calc.formula.steps) && calc.formula.steps.length > 0 && (
                            <ol className="mt-5 space-y-2" data-testid="formula-steps">
                                {calc.formula.steps.map((s, i) => (
                                    <li key={i} className="flex items-start gap-3 border-l-2 border-amber-500/60 bg-background p-3 text-sm">
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center bg-amber-500 font-mono text-[10px] font-bold text-slate-900">{i + 1}</span>
                                        <span className="leading-relaxed">{s}</span>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                    <div>
                        <p className="mb-2 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">
                            <SealCheck size={12} weight="bold" /> Worked Examples
                        </p>
                        <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Worked examples</h2>
                        <ul className="mt-6 space-y-3">
                            {calc.examples.map((ex, i) => {
                                // Live-compute the example using the actual formula
                                // Merge calc defaults with example-specific inputs
                                let liveResult = null;
                                try {
                                    const exInputs = calc.inputs.reduce((acc, inp) => {
                                        acc[inp.name] = inp.default;
                                        return acc;
                                    }, {});
                                    if (ex.inputs) Object.assign(exInputs, ex.inputs);
                                    const r = calc.compute(exInputs);
                                    const pv = r.primary?.value;
                                    if (typeof pv === "number" && Number.isFinite(pv)) {
                                        // Format as money if the primary result is a money row
                                        liveResult = isMoneyRow(r.primary)
                                            ? formatMoney(pv)
                                            : `${pv.toLocaleString("en-US", { maximumFractionDigits: 2 })} ${r.primary.unit || ""}`.trim();
                                    }
                                } catch { /* fall back to static result string */ }

                                return (
                                    <li key={i} className="flex items-start gap-3 border-l-2 border-amber-500 bg-background p-4">
                                        <CheckCircle size={18} weight="bold" className="mt-0.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                                        <div>
                                            <p className="font-semibold">{ex.title}</p>
                                            <p className="mt-0.5 font-mono text-sm text-muted-foreground">
                                                → {liveResult ?? ex.result}
                                            </p>
                                            {liveResult && liveResult !== ex.result && (
                                                <p className="mt-0.5 font-mono text-[10px] text-amber-600/70 dark:text-amber-400/70">
                                                    (calculated live using current formula)
                                                </p>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
            </section>

            {/* FAQ */}
            <section className="mx-auto w-full max-w-3xl px-4 py-12 md:px-6 md:py-16" data-testid="faq-section">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">Knowledge base</p>
                <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Frequently asked questions</h2>
                <Accordion type="single" collapsible className="mt-6 border-t border-border">
                    {calc.faqs.map((f, i) => (
                        <AccordionItem key={i} value={`faq-${i}`} className="border-b border-border">
                            <AccordionTrigger
                                className="py-4 text-left font-display text-base font-bold tracking-tight hover:text-amber-600 dark:hover:text-amber-400"
                                data-testid={`faq-${i}`}
                            >
                                {f.q}
                            </AccordionTrigger>
                            <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                                {f.a}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </section>

            {/* ═══ PROFESSIONAL CONTENT SECTIONS ═══ */}
            <AboutSection calc={calc} content={pageContent} />
            <HowToUseSection content={pageContent} />
            <WhyUseSection content={pageContent} />
            <InstructionsSection content={pageContent} />
            {isManualOverrideEligible(calc) && (
                <ManualOverrideInfoSection content={pageContent} />
            )}

            {/* RELATED */}
            {related.length > 0 && (
                <section className="border-t border-border">
                    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 md:py-16">
                        <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-amber-600 dark:text-amber-400">You may also need</p>
                        <h2 className="font-display text-2xl font-black tracking-tight sm:text-3xl">Related calculators</h2>
                        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {related.map((c) => (
                                <CalculatorCard key={c.id} calc={c} />
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </Layout>
    );
};

export default CalculatorPage;
