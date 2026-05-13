# CalcStructCost — Deployment Guide (v7)

## Prerequisites

Node.js **18.x, 20.x, or 22.x** (LTS recommended)
npm **8+** or Yarn 1.22+

```bash
node --version   # must be 18+
npm --version    # must be 8+
```

---

## Local Build (3 steps)

```bash
# Step 1 — Install dependencies
# .npmrc sets legacy-peer-deps=true automatically
npm install

# Step 2 — Build production bundle
npm run build

# Step 3 — Verify build output
ls build/          # should contain index.html, static/, .htaccess
```

Build output goes to `./build/` — upload its **contents** (not the folder itself) to Hostinger `public_html/`.

---

## Hostinger Deployment (quick reference)

1. Run `npm run build` locally → get `./build/` folder
2. Zip the **contents** of `build/`: `cd build && zip -r ../site.zip .`
3. Hostinger panel → File Manager → `public_html/` → Upload `site.zip`
4. Extract `site.zip` → verify `index.html` is directly in `public_html/`
5. Show hidden files → confirm `.htaccess` is present (critical for routing)
6. Visit your domain → test `/calculator/sand-calculator` with hard refresh

---

## Troubleshooting

**npm install fails with ERESOLVE / peer dep errors**
```bash
npm install --legacy-peer-deps
```

**`craco: command not found`**
```bash
npx craco build
```

**White screen on Hostinger / 404 on page refresh**
- `.htaccess` is missing or not uploaded — check "Show hidden files" in File Manager
- Paste this into `public_html/.htaccess` if missing:
  ```apache
  Options -MultiViews
  RewriteEngine On
  RewriteBase /
  RewriteCond %{REQUEST_FILENAME} -f
  RewriteRule ^ - [L]
  RewriteRule ^ index.html [L]
  ```

**AJV / ESLint build errors**
- The `.env` file contains `DISABLE_ESLINT_PLUGIN=true` — ensure it's present
- The `.npmrc` file contains `legacy-peer-deps=true` — ensure it's present
- Reinstall: `rm -rf node_modules && npm install`

**Build succeeds but shows wrong prices**
- Currency is correct — the `sourceCurrency` field on each calc defines the base currency
- Default fallback source is INR (most inputs are INR-scale)
- Switch currency using the header switcher; prices convert via FX rates

---

## Environment Variables

| Variable | Default | Purpose |
|---|---|---|
| `REACT_APP_BACKEND_URL` | _(empty)_ | Newsletter API. Leave empty to disable. |
| `DISABLE_ESLINT_PLUGIN` | `true` | Prevents ESLint version conflict in build |
| `GENERATE_SOURCEMAP` | `false` | Smaller build without source maps |

---

## GitHub Setup

```bash
# In the frontend/ folder:
git init
git add .
git commit -m "CalcStructCost v7 — production release"
git remote add origin https://github.com/YOUR_USERNAME/calcstructcost.git
git push -u origin main
```
