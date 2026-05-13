// CalcStructCost.com — ESLint config (react-scripts 5 + ESLint 8)
module.exports = {
    root: true,
    extends: ["react-app", "react-app/jest"],
    rules: {
        "react-hooks/exhaustive-deps": "warn",
        "no-unused-vars": ["warn", { "argsIgnorePattern": "^_", "varsIgnorePattern": "^_" }],
        "no-console": ["warn", { "allow": ["warn", "error", "group", "groupEnd"] }],
        "import/no-anonymous-default-export": "off",
        "jsx-a11y/alt-text": "warn",
        "jsx-a11y/anchor-is-valid": "warn",
    },
    overrides: [
        {
            files: ["**/*.test.js", "**/*.test.jsx"],
            env: { jest: true },
        },
        {
            // Allow console.log in data files (calculations debugging)
            files: ["src/data/**/*.js", "src/lib/**/*.js"],
            rules: { "no-console": "off" },
        },
    ],
};
