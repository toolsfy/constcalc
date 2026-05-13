// CalcStructCost.com — CRACO configuration
// react-scripts 5 + CRACO 7 + React 18 + Node 20
//
// Performance features:
//  • SplitChunks: vendors | recharts | jspdf (code-split on demand)
//  • TerserPlugin: removes console.log in production
//  • ModuleScopePlugin: disabled to allow @ alias
//  • AJV alias: fixes Node 20 compatibility
//  • Bundle analyser: npm run build:analyze

const path = require("path");
try { require("dotenv").config(); } catch { /* ignore */ }

const isProduction  = process.env.NODE_ENV === "production";
const isAnalyze     = process.env.ANALYZE === "true";
const isDev         = !isProduction;

const webpackBase = {
    eslint: { enable: false }, // DISABLE_ESLINT_PLUGIN=true handles this via .env

    webpack: {
        alias: {
            "@": path.resolve(__dirname, "src"),
        },

        configure: (webpackConfig) => {
            // ── Resolve aliases ─────────────────────────────────────────
            webpackConfig.resolve = webpackConfig.resolve || {};
            webpackConfig.resolve.alias = {
                ...webpackConfig.resolve.alias,
                "@": path.resolve(__dirname, "src"),
                // Node 20 compatibility: force webpack to use the installed AJV v8
                "ajv/dist/compile/codegen": require.resolve("ajv/dist/compile/codegen"),
            };

            // ── Production-only optimizations ───────────────────────────
            if (isProduction) {
                webpackConfig.optimization = webpackConfig.optimization || {};

                // SplitChunks: separate vendor bundles for better caching
                webpackConfig.optimization.splitChunks = {
                    chunks: "all",
                    cacheGroups: {
                        // React + ReactDOM — cached independently (rarely changes)
                        react: {
                            test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom|scheduler)[\\/]/,
                            name: "vendor-react",
                            chunks: "all",
                            priority: 40,
                        },
                        // Recharts — large data-viz library, only on calc pages
                        recharts: {
                            test: /[\\/]node_modules[\\/](recharts|d3-[a-z-]+|victory|recharts-[a-z-]+)[\\/]/,
                            name: "vendor-recharts",
                            chunks: "async",   // async: only loaded when a chart renders
                            priority: 30,
                        },
                        // Radix UI primitives — shared across many shadcn/ui components
                        radix: {
                            test: /[\\/]node_modules[\\/]@radix-ui[\\/]/,
                            name: "vendor-radix",
                            chunks: "all",
                            priority: 25,
                        },
                        // All other node_modules
                        vendors: {
                            test: /[\\/]node_modules[\\/]/,
                            name: "vendor-misc",
                            chunks: "all",
                            priority: 10,
                            reuseExistingChunk: true,
                        },
                    },
                };

                // TerserPlugin: strip console.log, debugger in prod
                const TerserPlugin = webpackConfig.optimization.minimizer?.find(
                    (p) => p.constructor?.name === "TerserPlugin"
                );
                if (TerserPlugin) {
                    TerserPlugin.options.terserOptions = {
                        ...TerserPlugin.options.terserOptions,
                        compress: {
                            ...TerserPlugin.options.terserOptions?.compress,
                            drop_console: true,   // removes console.* calls
                            drop_debugger: true,
                            pure_funcs: ["console.log", "console.info", "console.debug"],
                        },
                        mangle: { safari10: true }, // fix Safari 10 bug
                    };
                }

                // Set performance budget warnings
                webpackConfig.performance = {
                    hints: "warning",
                    maxEntrypointSize: 512 * 1024,   // 512KB gzipped entrypoint warning
                    maxAssetSize: 512 * 1024,
                };
            }

            // ── Dev server: reduce CPU from polling ─────────────────────
            webpackConfig.watchOptions = {
                ...webpackConfig.watchOptions,
                aggregateTimeout: 300,
                poll: false,
                ignored: ["**/node_modules/**", "**/.git/**", "**/build/**"],
            };

            // ── Suppress noisy warnings ─────────────────────────────────
            webpackConfig.ignoreWarnings = [
                ...(webpackConfig.ignoreWarnings || []),
                /Failed to parse source map/,
                /Module Warning.*AJV/,
            ];

            // ── Bundle analyser ─────────────────────────────────────────
            if (isAnalyze) {
                try {
                    const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");
                    webpackConfig.plugins = webpackConfig.plugins || [];
                    webpackConfig.plugins.push(
                        new BundleAnalyzerPlugin({
                            analyzerMode: "static",
                            reportFilename: "bundle-report.html",
                            openAnalyzer: true,
                        })
                    );
                    // eslint-disable-next-line no-console
                    console.log("[CRACO] Bundle analyser enabled — report: build/bundle-report.html");
                } catch (err) {
                    if (err.code === "MODULE_NOT_FOUND") {
                        // eslint-disable-next-line no-console
                        console.warn("[CRACO] webpack-bundle-analyzer not installed. Run: npm install --save-dev webpack-bundle-analyzer");
                    } else {
                        throw err;
                    }
                }
            }

            return webpackConfig;
        },
    },
};

// ── Dev-only: visual editor integration ─────────────────────────────────────
let finalConfig = webpackBase;

if (isDev) {
    try {
        const { withVisualEdits } = require("@emergentbase/visual-edits/craco");
        finalConfig = withVisualEdits(webpackBase);
    } catch (err) {
        if (err.code !== "MODULE_NOT_FOUND") throw err;
        // Visual editor not installed — continue without it
    }
}

module.exports = finalConfig;
