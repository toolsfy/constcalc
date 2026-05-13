/* eslint-disable no-unused-vars */
// CalcStructCost.com — Master calculator registry (barrel file)
// All calculator definitions live in /data/calculators/*.js per category.
// This file imports each category, merges them into a single array, and exposes
// helper accessors that are used across the app (Header, Footer, Search, Home, etc.).

import { constructionCalculators } from "./calculators/construction";
import { concreteCementCalculators } from "./calculators/concreteCement";
import { brickBlockCalculators } from "./calculators/brickBlock";
import { materialCalculators } from "./calculators/material";
import { structuralCalculators } from "./calculators/structural";
import { electricalCalculators } from "./calculators/electrical";
import { plumbingCalculators } from "./calculators/plumbing";
import { engineeringCalculators } from "./calculators/engineering";
import { roofingCalculators } from "./calculators/roofing";
import { civilCalculators } from "./calculators/civil";
import { solarCalculators } from "./calculators/solar";
import { doorsWindowsCalculators } from "./calculators/doorsWindows";
import { waterCalculators } from "./calculators/water";
import { measurementCalculators } from "./calculators/measurement";
import { financeCalculators } from "./calculators/finance";

export const calculators = [
    ...constructionCalculators,
    ...concreteCementCalculators,
    ...brickBlockCalculators,
    ...materialCalculators,
    ...structuralCalculators,
    ...electricalCalculators,
    ...plumbingCalculators,
    ...engineeringCalculators,
    ...roofingCalculators,
    ...civilCalculators,
    ...solarCalculators,
    ...doorsWindowsCalculators,
    ...waterCalculators,
    ...measurementCalculators,
    ...financeCalculators,
];

/* Index helpers (preserved API for the rest of the app) */
export const getCalculator = (slug) => calculators.find((c) => c.slug === slug);
export const getCalculatorById = (id) => calculators.find((c) => c.id === id);
export const getByCategory = (cat) => calculators.filter((c) => c.category === cat);
export const trending = () => calculators.filter((c) => c.flags.trending);
export const popular = () => calculators.filter((c) => c.flags.popular);
export const featured = () => calculators.filter((c) => c.flags.featured);
export const recentlyAdded = () => calculators.filter((c) => c.flags.newAdded);
