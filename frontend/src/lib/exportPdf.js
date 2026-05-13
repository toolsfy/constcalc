// Branded PDF export for CalcStructCost calculator results.
// Uses jsPDF + jspdf-autotable — dynamically imported so 325KB is NOT in initial bundle.
// The PDF libraries are only fetched when the user first clicks the .pdf button.

// Brand palette (slate + amber). Hex strings to keep RGB conversion local.
const BRAND = {
    amber: [245, 158, 11],     // #F59E0B
    amberDark: [180, 83, 9],   // #B45309
    slate: [15, 23, 42],       // #0F172A
    slateMid: [71, 85, 105],   // #475569
    slateLight: [148, 163, 184], // #94A3B8
    rule: [226, 232, 240],     // #E2E8F0
    bgSoft: [254, 243, 199],   // #FEF3C7
};

const PAGE = { left: 14, right: 14, top: 14 };

const drawHeader = (doc, calc) => {
    const w = doc.internal.pageSize.getWidth();
    // Amber accent bar (top)
    doc.setFillColor(...BRAND.amber);
    doc.rect(0, 0, w, 4, "F");

    // Logo block: solid amber square + tiny white triangle (logo motif)
    doc.setFillColor(...BRAND.amber);
    doc.rect(PAGE.left, 12, 10, 10, "F");
    doc.setFillColor(255, 255, 255);
    doc.triangle(
        PAGE.left + 2, 19,
        PAGE.left + 5, 14,
        PAGE.left + 8, 19,
        "F"
    );

    // Wordmark
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(...BRAND.slate);
    doc.text("CalcStructCost", PAGE.left + 14, 19);

    // Tagline
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...BRAND.slateLight);
    doc.text("CONSTRUCTION.TOOLS", PAGE.left + 14, 23);

    // Right side: category pill + url
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    const cat = (calc.category || "").toUpperCase();
    const catW = doc.getTextWidth(cat) + 6;
    const catX = w - PAGE.right - catW;
    doc.setFillColor(...BRAND.bgSoft);
    doc.rect(catX, 14, catW, 5.5, "F");
    doc.setTextColor(...BRAND.amberDark);
    doc.text(cat, catX + 3, 17.7);

    // Generated date
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...BRAND.slateLight);
    doc.text(
        `Generated ${new Date().toLocaleString()}`,
        w - PAGE.right,
        24,
        { align: "right" }
    );

    // Hairline separator
    doc.setDrawColor(...BRAND.rule);
    doc.setLineWidth(0.3);
    doc.line(PAGE.left, 28, w - PAGE.right, 28);

    return 36; // y cursor after header
};

const drawFooter = (doc, pageNum, totalPages) => {
    const w = doc.internal.pageSize.getWidth();
    const h = doc.internal.pageSize.getHeight();
    doc.setDrawColor(...BRAND.rule);
    doc.setLineWidth(0.3);
    doc.line(PAGE.left, h - 14, w - PAGE.right, h - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...BRAND.slateLight);
    doc.text("calcstructcost.com", PAGE.left, h - 8);
    doc.text(
        `Page ${pageNum} of ${totalPages}`,
        w - PAGE.right,
        h - 8,
        { align: "right" }
    );
};

const drawTitle = (doc, calc, y) => {
    const w = doc.internal.pageSize.getWidth();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...BRAND.slate);
    const titleLines = doc.splitTextToSize(calc.title, w - PAGE.left - PAGE.right);
    doc.text(titleLines, PAGE.left, y);
    y += titleLines.length * 7;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(...BRAND.slateMid);
    const desc = doc.splitTextToSize(
        calc.longDescription || calc.description,
        w - PAGE.left - PAGE.right
    );
    doc.text(desc, PAGE.left, y + 2);
    y += desc.length * 4.5 + 4;
    return y;
};

const drawPrimaryResult = (doc, result, y) => {
    const w = doc.internal.pageSize.getWidth();
    const innerW = w - PAGE.left - PAGE.right;
    // Card background (soft amber)
    doc.setFillColor(...BRAND.bgSoft);
    doc.rect(PAGE.left, y, innerW, 22, "F");
    // Left amber bar
    doc.setFillColor(...BRAND.amber);
    doc.rect(PAGE.left, y, 1.5, 22, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...BRAND.amberDark);
    doc.text(String(result.primary.label).toUpperCase(), PAGE.left + 5, y + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(...BRAND.slate);
    const formattedValue = formatNum(result.primary.value);
    doc.text(formattedValue, PAGE.left + 5, y + 16);

    // Unit pulled to the right of the number
    if (result.primary.unit) {
        const numWidth = doc.getTextWidth(formattedValue);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        doc.setTextColor(...BRAND.slateMid);
        doc.text(result.primary.unit, PAGE.left + 5 + numWidth + 2, y + 16);
    }
    return y + 28;
};

const formatNum = (v) => {
    if (typeof v === "number" && Number.isFinite(v)) {
        if (Math.abs(v) >= 1000) {
            return v.toLocaleString("en-US", { maximumFractionDigits: 2 });
        }
        return String(v);
    }
    return String(v);
};

export const downloadPDF = async (calc, inputs, result, { isMoneyRow, formatMoney } = {}) => {
    // Dynamic import — jsPDF (325KB) only loads when user actually requests a PDF
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
    ]);

    const renderVal = (row) => {
        if (isMoneyRow && formatMoney && isMoneyRow(row)) {
            return formatMoney(row.value);
        }
        return formatNum(row.value);
    };
    const renderUnit = (row) => {
        if (isMoneyRow && isMoneyRow(row)) return "";
        return row.unit || "";
    };

    const doc = new jsPDF({ unit: "mm", format: "a4" });
    let y = drawHeader(doc, calc);
    y = drawTitle(doc, calc, y);

    // Primary result — use currency formatting if money row
    const primaryVal = renderVal(result.primary);
    const primaryUnit = renderUnit(result.primary);

    // Override drawPrimaryResult inline to use rendered value
    (() => {
        doc.setFillColor(...BRAND.bgSoft);
        doc.rect(PAGE.left, y, doc.internal.pageSize.getWidth() - PAGE.left - PAGE.right, 22, "F");
        doc.setFillColor(...BRAND.amber);
        doc.rect(PAGE.left, y, 1.5, 22, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(8);
        doc.setTextColor(...BRAND.amberDark);
        doc.text(String(result.primary.label).toUpperCase(), PAGE.left + 5, y + 6);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(20);
        doc.setTextColor(...BRAND.slate);
        doc.text(primaryVal, PAGE.left + 5, y + 16);
        if (primaryUnit) {
            const numW = doc.getTextWidth(primaryVal);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(11);
            doc.setTextColor(...BRAND.slateMid);
            doc.text(primaryUnit, PAGE.left + 5 + numW + 2, y + 16);
        }
        y += 28;
    })();

    // Inputs table
    autoTable(doc, {
        startY: y,
        head: [["Input", "Value", "Unit"]],
        body: calc.inputs.map((inp) => [
            inp.label,
            String(inputs[inp.name] ?? ""),
            inp.unit || "",
        ]),
        styles: { font: "helvetica", fontSize: 9, cellPadding: 2.4, lineColor: BRAND.rule, lineWidth: 0.2 },
        headStyles: {
            fillColor: BRAND.slate,
            textColor: 255,
            fontStyle: "bold",
            fontSize: 8,
        },
        alternateRowStyles: { fillColor: [248, 250, 252] },
        margin: { left: PAGE.left, right: PAGE.right },
        columnStyles: { 1: { halign: "right", fontStyle: "bold" }, 2: { textColor: BRAND.slateMid } },
        didDrawPage: () => { /* footer added at end */ },
    });
    y = doc.lastAutoTable.finalY + 8;

    // Breakdown table (if any)
    if (Array.isArray(result.breakdown) && result.breakdown.length > 0) {
        autoTable(doc, {
            startY: y,
            head: [["Breakdown", "Value", "Unit"]],
            body: result.breakdown.map((b) => [
                b.label,
                renderVal(b),
                renderUnit(b),
            ]),
            styles: { font: "helvetica", fontSize: 9, cellPadding: 2.4, lineColor: BRAND.rule, lineWidth: 0.2 },
            headStyles: {
                fillColor: BRAND.amber,
                textColor: BRAND.slate,
                fontStyle: "bold",
                fontSize: 8,
            },
            alternateRowStyles: { fillColor: [254, 252, 232] },
            margin: { left: PAGE.left, right: PAGE.right },
            columnStyles: { 1: { halign: "right", fontStyle: "bold" }, 2: { textColor: BRAND.slateMid } },
        });
        y = doc.lastAutoTable.finalY + 6;
    }

    // Notes
    if (result.notes) {
        const w = doc.internal.pageSize.getWidth();
        const innerW = w - PAGE.left - PAGE.right;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(...BRAND.slateMid);
        const lines = doc.splitTextToSize(`Note: ${result.notes}`, innerW - 4);
        const blockH = lines.length * 4 + 4;
        if (y + blockH > doc.internal.pageSize.getHeight() - 24) {
            doc.addPage();
            y = drawHeader(doc, calc);
        }
        doc.setDrawColor(...BRAND.amber);
        doc.setLineWidth(0.6);
        doc.line(PAGE.left, y, PAGE.left, y + blockH);
        doc.text(lines, PAGE.left + 3, y + 4);
        y += blockH + 4;
    }

    // Formula section
    if (calc.formula) {
        const w = doc.internal.pageSize.getWidth();
        const innerW = w - PAGE.left - PAGE.right;
        if (y + 20 > doc.internal.pageSize.getHeight() - 24) {
            doc.addPage();
            y = drawHeader(doc, calc);
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(...BRAND.slate);
        doc.text("Formula", PAGE.left, y);
        y += 5;

        // Equation card
        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(...BRAND.rule);
        doc.setLineWidth(0.2);
        const eqLines = doc.splitTextToSize(calc.formula.equation || "", innerW - 8);
        const eqH = eqLines.length * 5 + 6;
        doc.rect(PAGE.left, y, innerW, eqH, "FD");
        doc.setFont("courier", "bold");
        doc.setFontSize(10);
        doc.setTextColor(...BRAND.amberDark);
        doc.text(eqLines, PAGE.left + 4, y + 6);
        y += eqH + 3;

        // Explanation
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(...BRAND.slateMid);
        const explLines = doc.splitTextToSize(calc.formula.explanation || "", innerW);
        if (y + explLines.length * 4.5 > doc.internal.pageSize.getHeight() - 24) {
            doc.addPage();
            y = drawHeader(doc, calc);
        }
        doc.text(explLines, PAGE.left, y + 4);
        y += explLines.length * 4.5 + 4;

        // Steps (if provided)
        if (Array.isArray(calc.formula.steps) && calc.formula.steps.length > 0) {
            calc.formula.steps.forEach((step, idx) => {
                const stepLines = doc.splitTextToSize(step, innerW - 10);
                const stepH = stepLines.length * 4.5 + 3;
                if (y + stepH > doc.internal.pageSize.getHeight() - 24) {
                    doc.addPage();
                    y = drawHeader(doc, calc);
                }
                // Number bubble
                doc.setFillColor(...BRAND.amber);
                doc.rect(PAGE.left, y, 6, 6, "F");
                doc.setFont("helvetica", "bold");
                doc.setFontSize(8);
                doc.setTextColor(...BRAND.slate);
                doc.text(String(idx + 1), PAGE.left + 3, y + 4.2, { align: "center" });
                doc.setFont("helvetica", "normal");
                doc.setFontSize(9);
                doc.setTextColor(...BRAND.slateMid);
                doc.text(stepLines, PAGE.left + 9, y + 4);
                y += stepH;
            });
        }
    }

    // Footer + page numbers (added last so totalPages is final)
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        drawFooter(doc, i, pages);
    }

    // URL line just above footer on first page
    doc.setPage(1);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...BRAND.slateLight);
    const h = doc.internal.pageSize.getHeight();
    doc.text(
        `Source: https://calcstructcost.com/calculator/${calc.slug}`,
        PAGE.left,
        h - 17
    );

    doc.save(`${calc.slug}-result.pdf`);
};
