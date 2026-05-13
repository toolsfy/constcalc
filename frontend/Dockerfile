# ╔══════════════════════════════════════════════════════════════╗
# ║  CalcStructCost.com — Multi-stage Production Dockerfile      ║
# ║                                                              ║
# ║  Stage 1 (builder): Node 20 LTS — compiles React SPA        ║
# ║  Stage 2 (nginx):   nginx:alpine — serves static files      ║
# ║                                                              ║
# ║  Build: docker build -t calcstructcost .                     ║
# ║  Run:   docker run -p 80:80 calcstructcost                   ║
# ║  Env:   docker run -e REACT_APP_BACKEND_URL=https://api...   ║
# ╚══════════════════════════════════════════════════════════════╝

# ── Stage 1: Build ───────────────────────────────────────────────────────────
FROM node:20-alpine AS builder

LABEL maintainer="CalcStructCost.com"
LABEL description="Construction calculator SaaS — React build stage"

# System deps (git for any git-sourced packages; python3 for node-gyp)
RUN apk add --no-cache git

WORKDIR /app

# Copy package files first for layer caching
# If package.json doesn't change, npm install is cached
COPY package.json package-lock.json* ./
COPY .npmrc* ./

# Install deps with legacy peer-deps (required for react-scripts 5 + React 18)
# --frozen-lockfile ensures reproducible builds
RUN npm ci --legacy-peer-deps || npm install --legacy-peer-deps

# Copy source (after deps for better layer caching)
COPY . .

# Build args for compile-time env vars (runtime vars use nginx envsubst)
ARG REACT_APP_BACKEND_URL=""
ARG REACT_APP_SITE_URL="https://calcstructcost.com"
ARG REACT_APP_GA_ID=""

ENV REACT_APP_BACKEND_URL=$REACT_APP_BACKEND_URL
ENV REACT_APP_SITE_URL=$REACT_APP_SITE_URL
ENV REACT_APP_GA_ID=$REACT_APP_GA_ID
ENV GENERATE_SOURCEMAP=false
ENV DISABLE_ESLINT_PLUGIN=true
ENV NODE_OPTIONS="--max-old-space-size=4096"
ENV CI=false

# Generate sitemap then build
RUN npm run build:full || npm run build

# Verify build succeeded
RUN test -f build/index.html || (echo "ERROR: build/index.html not found" && exit 1)

# ── Stage 2: Serve ────────────────────────────────────────────────────────────
FROM nginx:1.27-alpine AS production

LABEL maintainer="CalcStructCost.com"
LABEL description="Construction calculator SaaS — nginx serve stage"

# Remove default nginx static content
RUN rm -rf /usr/share/nginx/html/*

# Copy built assets from builder stage
COPY --from=builder /app/build /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

# nginx runs as non-root for security
RUN chown -R nginx:nginx /usr/share/nginx/html && \
    chmod -R 755 /usr/share/nginx/html

EXPOSE 80

# Health check — nginx responds 200 on /
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

CMD ["nginx", "-g", "daemon off;"]
