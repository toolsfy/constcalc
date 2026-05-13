# CalcStructCost.com — Deployment Guide

## Prerequisites
- Node.js ≥ 18.0.0 (`node --version`)
- npm ≥ 9.0.0 (`npm --version`)

## Local Build

```bash
cd frontend
npm install --legacy-peer-deps
npm run build          # standard build
npm run build:full     # regenerates sitemap.xml then builds
npm run build:analyze  # opens bundle visualiser in browser
```

Build output: `frontend/build/`

---

## Netlify (Recommended)

Connect your GitHub repo. Netlify auto-reads `netlify.toml`.

**Site Settings → Environment Variables:**
```
REACT_APP_BACKEND_URL   = https://your-api.railway.app
NODE_VERSION            = 20
```

Everything else is pre-configured in `netlify.toml`.

---

## Vercel

Connect your GitHub repo. Vercel reads `vercel.json`.

**Project Settings → Environment Variables:**
```
REACT_APP_BACKEND_URL = https://your-api.railway.app
```

**Root Directory:** `frontend`

---

## Apache / Hostinger (VPS)

1. Build: `npm run build`
2. Upload `build/` contents to `public_html/`
3. `.htaccess` is already in `public/` — gets copied to `build/` automatically

The `.htaccess` handles:
- SPA fallback (all routes → index.html)
- GZIP compression
- 1-year browser caching for static assets
- Security headers (X-Frame-Options, CSP, etc.)

**To enable HTTPS redirect**, uncomment lines 12-13 in `.htaccess`:
```apache
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

---

## Docker

```bash
cd frontend

# Build image
docker build \
  --build-arg REACT_APP_BACKEND_URL=https://your-api.railway.app \
  --build-arg REACT_APP_SITE_URL=https://calcstructcost.com \
  -t calcstructcost:latest \
  .

# Run container
docker run -d \
  -p 80:80 \
  --name calcstructcost \
  calcstructcost:latest

# Health check
curl http://localhost/
```

The Docker image uses nginx:alpine (~22MB base) with gzip, security headers, and SPA routing pre-configured.

---

## AWS S3 + CloudFront

1. Build: `npm run build`
2. Upload `build/` to S3 bucket (enable static website hosting)
3. Create CloudFront distribution pointing to S3
4. **Critical:** Add CloudFront error page: `403 → /index.html` with response code `200`
5. Also add: `404 → /index.html` with response code `200`
6. Set CloudFront cache behaviors:
   - `/*.js` → Cache-Control: max-age=31536000
   - `/*.css` → Cache-Control: max-age=31536000
   - `/` → Cache-Control: no-cache

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `REACT_APP_BACKEND_URL` | No | FastAPI backend URL. Leave empty for frontend-only deploy. |
| `REACT_APP_SITE_URL` | No | Site URL for canonical links (default: `https://calcstructcost.com`) |
| `REACT_APP_GA_ID` | No | Google Analytics 4 measurement ID (`G-XXXXXXXXXX`) |
| `GENERATE_SOURCEMAP` | Build | Set `false` to exclude source maps from production build |
| `DISABLE_ESLINT_PLUGIN` | Build | Set `true` to skip ESLint during build (avoids AJV conflicts) |

---

## Troubleshooting

### `Cannot find module 'ajv/dist/compile/codegen'`
```bash
npm install --legacy-peer-deps ajv@^8.12.0 ajv-keywords@^5.1.0
```

### Build runs out of memory
```bash
NODE_OPTIONS="--max-old-space-size=4096" npm run build
```

### Routing broken on hard refresh (404)
Verify your hosting serves `index.html` for all 404s:
- **Netlify**: `_redirects` and `netlify.toml` handle this ✅
- **Vercel**: `vercel.json` handles this ✅
- **Apache**: `.htaccess` handles this ✅
- **nginx**: `nginx.conf` handles this ✅
- **AWS CloudFront**: Add custom error page 404 → /index.html ⚠️

### PDF download fails silently
`jsPDF` is loaded via dynamic `import()`. Ensure your CSP `script-src` includes `'self'` and no `worker-src` restrictions.

### Newsletter/contact form not working
Set `REACT_APP_BACKEND_URL` to your backend URL. If left empty, the form shows a graceful fallback.
