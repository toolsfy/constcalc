// CalcStructCost.com — Export utilities (text, CSV, PDF)
// formatMoney is passed from the context — it already applies the selected
// currency symbol with NO conversion (values are already in user's currency).

const escapeCsv = (val) => {
    if (val === null || val === undefined) return "";
    const s = String(val);
    if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
};

const renderValue = (row, isMoneyRowFn, formatMoneyFn) => {
    if (!isMoneyRowFn || !formatMoneyFn) return `${row.value} ${row.unit || ""}`.trim();
    if (isMoneyRowFn(row)) return formatMoneyFn(row.value);
    return `${row.value} ${row.unit || ""}`.trim();
};

export const resultToText = (calc, inputs, result, { isMoneyRow, formatMoney } = {}) => {
    const lines = [];
    lines.push(`CalcStructCost — ${calc.title}`);
    lines.push(`https://calcstructcost.com/calculator/${calc.slug}`);
    lines.push(`Generated: ${new Date().toLocaleString()}`);
    lines.push("");
    lines.push("INPUTS:");
    calc.inputs.forEach((inp) => {
        const v = inputs[inp.name];
        const unit = inp.unit ? ` ${inp.unit}` : "";
        lines.push(`  ${inp.label}: ${v}${unit}`);
    });
    lines.push("");
    lines.push("RESULTS:");
    lines.push(`  ${result.primary.label}: ${renderValue(result.primary, isMoneyRow, formatMoney)}`);
    if (result.breakdown) {
        result.breakdown.forEach((b) => {
            lines.push(`  ${b.label}: ${renderValue(b, isMoneyRow, formatMoney)}`);
        });
    }
    if (result.notes) lines.push(`\n  NOTE: ${result.notes}`);
    return lines.join("\n");
};

export const resultToCSV = (calc, inputs, result, { isMoneyRow, formatMoney } = {}) => {
    const rows = [];
    rows.push(["CalcStructCost", calc.title]);
    rows.push(["URL", `https://calcstructcost.com/calculator/${calc.slug}`]);
    rows.push(["Generated", new Date().toLocaleString()]);
    rows.push([]);
    rows.push(["INPUTS"]);
    rows.push(["Field", "Value", "Unit"]);
    calc.inputs.forEach((inp) => {
        rows.push([inp.label, inputs[inp.name], inp.unit || ""]);
    });
    rows.push([]);
    rows.push(["RESULTS"]);
    rows.push(["Item", "Value", "Unit"]);
    rows.push([
        result.primary.label,
        renderValue(result.primary, isMoneyRow, formatMoney),
        isMoneyRow?.(result.primary) ? "" : (result.primary.unit || ""),
    ]);
    if (result.breakdown) {
        result.breakdown.forEach((b) => {
            rows.push([
                b.label,
                renderValue(b, isMoneyRow, formatMoney),
                isMoneyRow?.(b) ? "" : (b.unit || ""),
            ]);
        });
    }
    if (result.notes) {
        rows.push([]);
        rows.push(["NOTE", result.notes]);
    }
    return rows.map((r) => r.map(escapeCsv).join(",")).join("\r\n");
};

export const downloadText = (filename, text) => {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
};

export const downloadCSV = (filename, csv) => {
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
};
