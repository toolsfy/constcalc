// vitest config — runs in node ESM mode, reads the same data files used by webpack.
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
    test: {
        environment: "node",
        include: ["src/__tests__/**/*.test.{js,jsx}"],
        // Mute noisy console.warn from data-validation paths
        silent: false,
        reporters: ["verbose"],
    },
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "src"),
        },
    },
});
