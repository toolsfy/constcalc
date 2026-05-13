# CalcStructCost — Installation & Troubleshooting

## Node.js v20 Clean Install (recommended)

```bash
# Step 1 — Clean old installation
rm -rf node_modules
rm -f package-lock.json

# Step 2 — Install with legacy peer-deps flag (required for react-scripts 5 + React 18)
npm install --legacy-peer-deps

# Step 3 — Start dev server
npm start

# Step 4 — Production build
npm run build
```

## If you still see "Cannot find module 'ajv/dist/compile/codegen'"

```bash
# Force install compatible AJV versions explicitly
npm install --legacy-peer-deps ajv@^8.12.0 ajv-keywords@^5.1.0

# Then start
npm start
```

## If you see "@babel/plugin-proposal-private-property-in-object" missing

```bash
npm install --legacy-peer-deps --save-dev @babel/plugin-proposal-private-property-in-object@^7.21.11
```

## Package version requirements (tested with Node 20 LTS)

| Package | Required Version |
|---|---|
| node | >=18.0.0 (v20 recommended) |
| npm | >=9.0.0 |
| react | ^18.3.1 |
| react-scripts | 5.0.1 |
| @craco/craco | ^7.1.0 |
| ajv | ^8.12.0 (via overrides) |
| ajv-keywords | ^5.1.0 (via overrides) |
