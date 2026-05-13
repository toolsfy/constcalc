// CalcStructCost.com — Generic chart panel that renders a calculator's optional `chart()` output.
// Supports two chart types out-of-the-box: 'bar' (bar chart) and 'line' (line/area).
// Used in 6 calcs: irrigation, rain-gutter, voltage-drop, solar-panel, concrete-volume, cable-ampacity.

import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    ReferenceDot,
    Legend,
} from "recharts";
import { useTheme } from "../lib/theme";

const palette = (dark) => ({
    grid: dark ? "#1e293b" : "#e2e8f0",
    axis: dark ? "#475569" : "#64748b",
    bar: "#f59e0b",
    barHover: "#fbbf24",
    line: "#0ea5e9",
    lineHover: "#38bdf8",
    secondary: "#10b981",
    marker: "#dc2626",
});

const tooltipStyle = (dark) => ({
    backgroundColor: dark ? "#0f172a" : "#ffffff",
    border: `1px solid ${dark ? "#334155" : "#e2e8f0"}`,
    borderRadius: 4,
    fontSize: 12,
    fontFamily: "monospace",
});

export const ChartPanel = ({ chart }) => {
    const { theme } = useTheme();
    const dark = theme === "dark";
    const c = palette(dark);

    if (!chart || !chart.data || chart.data.length === 0) return null;

    const ChartCmp = chart.type === "line" ? LineChart : BarChart;

    return (
        <div className="border-t-2 border-dashed border-border bg-muted/30 p-5 sm:p-6" data-testid={`chart-${chart.id || "panel"}`}>
            <div className="mb-3 flex items-baseline justify-between gap-3">
                <h3 className="font-display text-base font-black tracking-tight">{chart.title}</h3>
                {chart.subtitle && (
                    <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {chart.subtitle}
                    </p>
                )}
            </div>
            <div className="h-64 w-full" style={{ minHeight: 256, minWidth: 280 }} data-testid={`chart-canvas-${chart.id || "panel"}`}>
                <ResponsiveContainer width="100%" height="100%" minHeight={240}>
                    <ChartCmp data={chart.data} margin={{ top: 5, right: 12, left: -8, bottom: 0 }}>
                        <CartesianGrid stroke={c.grid} strokeDasharray="3 3" vertical={false} />
                        <XAxis
                            dataKey={chart.xKey}
                            tick={{ fill: c.axis, fontSize: 11, fontFamily: "IBM Plex Mono" }}
                            stroke={c.axis}
                            label={chart.xLabel ? { value: chart.xLabel, position: "insideBottom", offset: -4, fill: c.axis, fontSize: 11 } : undefined}
                        />
                        <YAxis
                            tick={{ fill: c.axis, fontSize: 11, fontFamily: "IBM Plex Mono" }}
                            stroke={c.axis}
                            label={chart.yLabel ? { value: chart.yLabel, angle: -90, position: "insideLeft", fill: c.axis, fontSize: 11, offset: 12 } : undefined}
                        />
                        <Tooltip contentStyle={tooltipStyle(dark)} cursor={{ fill: dark ? "#1e293b50" : "#f1f5f950" }} />
                        {chart.type === "line" ? (
                            <>
                                <Line
                                    type="monotone"
                                    dataKey={chart.yKey}
                                    stroke={c.line}
                                    strokeWidth={2.4}
                                    dot={false}
                                    activeDot={{ r: 4, fill: c.lineHover }}
                                    name={chart.yKeyLabel || chart.yKey}
                                />
                                {chart.yKey2 && (
                                    <Line
                                        type="monotone"
                                        dataKey={chart.yKey2}
                                        stroke={c.secondary}
                                        strokeWidth={2.4}
                                        strokeDasharray="4 4"
                                        dot={false}
                                        name={chart.yKey2Label || chart.yKey2}
                                    />
                                )}
                                {chart.marker && (
                                    <ReferenceDot
                                        x={chart.marker.x}
                                        y={chart.marker.y}
                                        r={6}
                                        fill={c.marker}
                                        stroke={dark ? "#fff" : "#000"}
                                        strokeWidth={1.5}
                                        label={{ value: chart.marker.label, position: "top", fill: c.marker, fontSize: 10, fontFamily: "IBM Plex Mono" }}
                                    />
                                )}
                            </>
                        ) : (
                            <Bar dataKey={chart.yKey} fill={c.bar} radius={[2, 2, 0, 0]} maxBarSize={42} name={chart.yKeyLabel || chart.yKey} />
                        )}
                        {(chart.yKey2 || chart.yKeyLabel) && <Legend wrapperStyle={{ fontSize: 11, fontFamily: "IBM Plex Mono", paddingTop: 8 }} />}
                    </ChartCmp>
                </ResponsiveContainer>
            </div>
            {chart.note && (
                <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {chart.note}
                </p>
            )}
        </div>
    );
};

export default ChartPanel;
