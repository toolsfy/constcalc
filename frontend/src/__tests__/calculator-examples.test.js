// CalcStructCost.com — Calculator regression suite (Vitest)
//
// Runs in pure-node ESM via vite-node — reads the live /src/data files used by webpack.
// Validates:
//   1. Every calculator passes a strict schema check (slug, title, category, inputs[], compute fn, formula, faqs, examples).
//   2. compute(default-values) returns a finite numeric primary or a string primary, never throws.
//   3. compute(examples[i].inputs) — when example provides inputs — returns a finite numeric primary.
//   4. Slug uniqueness across every category file.
//   5. category field references a real category from categories.js.
//   6. No two calcs share the same id.
//
// Run via:  yarn test:unit            (single pass, verbose)
// Watch:    yarn test:unit:watch

import { describe, it, expect } from "vitest";
import { calculators } from "../data/calculators";
import { categories } from "../data/categories";
import { REDIRECTS } from "../data/redirects";

const REQUIRED_KEYS = [
    "id", "slug", "title", "shortTitle", "category",
    "icon", "description",
    "inputs", "compute", "formula", "examples", "faqs", "tags", "flags",
];

const buildDefaults = (calc) => calc.inputs.reduce((acc, inp) => {
    acc[inp.name] = inp.default;
    return acc;
}, {});

const isFiniteNumeric = (v) => typeof v === "number" && Number.isFinite(v);
const isAcceptablePrimary = (v) => isFiniteNumeric(v) || (typeof v === "string" && v.length > 0);

describe("Calculator catalogue integrity", () => {
    it("loads at least 100 calculators", () => {
        expect(calculators.length).toBeGreaterThanOrEqual(100);
    });

    it("loads at least 10 categories", () => {
        expect(categories.length).toBeGreaterThanOrEqual(10);
    });

    it("every calculator has a unique id", () => {
        const ids = calculators.map((c) => c.id);
        const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
        expect(dupes).toEqual([]);
    });

    it("every calculator has a unique slug", () => {
        const slugs = calculators.map((c) => c.slug);
        const dupes = slugs.filter((s, i) => slugs.indexOf(s) !== i);
        expect(dupes).toEqual([]);
    });

    it("every calculator references a known category", () => {
        const knownCats = new Set(categories.map((c) => c.id));
        const orphaned = calculators
            .filter((c) => !knownCats.has(c.category))
            .map((c) => `${c.slug} → ${c.category}`);
        expect(orphaned).toEqual([]);
    });

    it("no calculator slug collides with an active redirect source", () => {
        const slugPaths = new Set(calculators.map((c) => `/calculator/${c.slug}`));
        const collisions = REDIRECTS.filter((r) => slugPaths.has(r.from) && r.from === `/calculator/${r.to.split("/").pop()}`);
        // Only complain if the slug is supposed to be retired BUT still exists in the data file
        const stillActive = REDIRECTS.filter((r) => slugPaths.has(r.from)).map((r) => r.from);
        // Exclude customPath stubs (Invoice/Inventory/Reminders) — they intentionally have entries
        // both in calculators[] (for search/listing) AND in REDIRECTS (in case crawler hits old URL).
        const realCollisions = stillActive.filter((p) => {
            const calc = calculators.find((c) => `/calculator/${c.slug}` === p);
            return calc && !calc.customPath;
        });
        expect(realCollisions).toEqual([]);
    });
});

describe("Schema validation", () => {
    calculators.forEach((calc) => {
        describe(calc.slug, () => {
            REQUIRED_KEYS.forEach((k) => {
                it(`has required field "${k}"`, () => {
                    expect(calc).toHaveProperty(k);
                    expect(calc[k]).not.toBeNull();
                });
            });

            it("inputs[] is an array of valid input definitions", () => {
                expect(Array.isArray(calc.inputs)).toBe(true);
                calc.inputs.forEach((inp) => {
                    expect(inp).toHaveProperty("name");
                    expect(inp).toHaveProperty("label");
                    expect(inp).toHaveProperty("default");
                });
            });

            it("compute is a function", () => {
                expect(typeof calc.compute).toBe("function");
            });

            it("formula has equation and explanation", () => {
                expect(calc.formula).toHaveProperty("equation");
                expect(calc.formula).toHaveProperty("explanation");
                expect(typeof calc.formula.equation).toBe("string");
                expect(calc.formula.equation.length).toBeGreaterThan(0);
            });

            it("faqs is a non-empty array of {q,a} pairs", () => {
                expect(Array.isArray(calc.faqs)).toBe(true);
                if (!calc.customPath) {
                    // Custom-path tools may have lighter FAQ requirements
                    expect(calc.faqs.length).toBeGreaterThan(0);
                }
                calc.faqs.forEach((f) => {
                    expect(f).toHaveProperty("q");
                    expect(f).toHaveProperty("a");
                });
            });

            it("examples is an array (may be empty for custom-path tools)", () => {
                expect(Array.isArray(calc.examples)).toBe(true);
            });

            it("tags is a non-empty array", () => {
                expect(Array.isArray(calc.tags)).toBe(true);
                expect(calc.tags.length).toBeGreaterThan(0);
            });
        });
    });
});

describe("compute() with default values", () => {
    calculators
        .filter((c) => !c.customPath) // custom-path tools have stub computes
        .forEach((calc) => {
            it(`${calc.slug} returns a valid primary result`, () => {
                const defaults = buildDefaults(calc);
                let result;
                expect(() => { result = calc.compute(defaults); }).not.toThrow();
                expect(result).toBeDefined();
                expect(result).toHaveProperty("primary");
                expect(result.primary).toHaveProperty("label");
                expect(result.primary).toHaveProperty("value");
                expect(isAcceptablePrimary(result.primary.value)).toBe(true);
            });
        });
});

describe("compute() with example values", () => {
    calculators.forEach((calc) => {
        if (!Array.isArray(calc.examples) || calc.examples.length === 0) return;
        calc.examples.forEach((ex, i) => {
            // Skip examples that don't supply concrete inputs (just a narrative description)
            const hasInputs = ex.inputs && Object.keys(ex.inputs).length > 0;
            if (!hasInputs) return;
            it(`${calc.slug} example #${i + 1} (${ex.title || "untitled"}) computes successfully`, () => {
                const defaults = buildDefaults(calc);
                const merged = { ...defaults, ...ex.inputs };
                let result;
                expect(() => { result = calc.compute(merged); }).not.toThrow();
                expect(result?.primary).toBeDefined();
                expect(isAcceptablePrimary(result.primary.value)).toBe(true);
            });
        });
    });
});

describe("Numeric stability — edge inputs", () => {
    calculators
        .filter((c) => !c.customPath)
        .forEach((calc) => {
            it(`${calc.slug} handles minimum inputs without throwing`, () => {
                const minVals = calc.inputs.reduce((acc, inp) => {
                    if (inp.type === "select") {
                        acc[inp.name] = inp.options?.[0]?.value ?? inp.default;
                    } else if (typeof inp.default === "number") {
                        acc[inp.name] = inp.min !== undefined ? inp.min : 0;
                    } else {
                        acc[inp.name] = inp.default;
                    }
                    return acc;
                }, {});
                expect(() => calc.compute(minVals)).not.toThrow();
            });
        });
});

describe("Redirect map sanity", () => {
    it("every redirect points to a different URL than its source", () => {
        const selfReferences = REDIRECTS.filter((r) => r.from === r.to);
        expect(selfReferences).toEqual([]);
    });

    it("redirect targets resolve to either an active calc or a custom-tool route", () => {
        const calcPaths = new Set(calculators.map((c) => c.customPath || `/calculator/${c.slug}`));
        const validToolPaths = new Set([
            "/tool/invoice-generator",
            "/tool/material-inventory",
            "/tool/material-reminders",
        ]);
        const broken = REDIRECTS.filter((r) => !calcPaths.has(r.to) && !validToolPaths.has(r.to));
        expect(broken).toEqual([]);
    });
});
