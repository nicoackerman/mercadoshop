# syntax=docker/dockerfile:1.7
# ======================================================
# MercadoShop Web — Dockerfile multi-stage (Next.js 15)
# Optimizado con BuildKit cache mounts.
#
# Requiere BuildKit habilitado (Docker 23+ lo trae por defecto):
#   export DOCKER_BUILDKIT=1
#   export COMPOSE_DOCKER_CLI_BUILD=1
# ======================================================

# ---------- 1) Dependencias ----------
FROM node:20-alpine AS deps
WORKDIR /app

# Cacheamos apk y npm entre builds para no re-descargar paquetes.
RUN --mount=type=cache,target=/var/cache/apk,sharing=locked \
    --mount=type=cache,target=/root/.npm,sharing=locked \
    apk add --no-cache libc6-compat

# Copiamos SOLO los manifests — este COPY se invalida sólo si cambian las deps,
# por lo que el costoso `npm ci` queda cacheado mientras no toques package.json.
COPY package.json package-lock.json* ./

# Instala deps de prod + dev (la builder necesita dev para compilar).
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    if [ -f package-lock.json ]; then \
      npm ci --no-audit --no-fund --prefer-offline; \
    else \
      npm install --no-audit --no-fund --prefer-offline; \
    fi

# ---------- 1b) Dependencias de producción (para el runner) ----------
FROM node:20-alpine AS deps-prod
WORKDIR /app
RUN --mount=type=cache,target=/var/cache/apk,sharing=locked \
    apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
# Sólo deps de producción (omite devDependencies). Esto reduce el tamaño de la
# imagen final y garantiza que mysql2 traiga sus transitivas (sql-escaper, denque).
RUN --mount=type=cache,target=/root/.npm,sharing=locked \
    if [ -f package-lock.json ]; then \
      npm ci --omit=dev --no-audit --no-fund --prefer-offline; \
    else \
      npm install --omit=dev --no-audit --no-fund --prefer-offline; \
    fi

# ---------- 2) Builder ----------
FROM node:20-alpine AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production

# Args sólo para el build (server components se evalúan en build y validan env).
ARG DB_HOST
ARG DB_PORT=3306
ARG DB_USER
ARG DB_PASSWORD
ARG DB_NAME
ARG NEXTAUTH_SECRET
ARG NEXTAUTH_URL
ENV DB_HOST=$DB_HOST \
    DB_PORT=$DB_PORT \
    DB_USER=$DB_USER \
    DB_PASSWORD=$DB_PASSWORD \
    DB_NAME=$DB_NAME \
    NEXTAUTH_SECRET=$NEXTAUTH_SECRET \
    NEXTAUTH_URL=$NEXTAUTH_URL

# Reutiliza node_modules cacheado de la etapa deps.
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# ---------- 3) Runner (imagen final) ----------
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

# libc6-compat + usuario no-root en una sola capa cacheada.
RUN --mount=type=cache,target=/var/cache/apk,sharing=locked \
    apk add --no-cache libc6-compat \
 && addgroup --system --gid 1001 nodejs \
 && adduser  --system --uid 1001 nextjs

# Copiamos el output standalone + assets estáticos + scripts + node_modules de prod.
# Reemplazamos el node_modules del standalone con el de prod-completo para que
# `scripts/check-db.js` encuentre mysql2 + sus transitivas (sql-escaper, denque).
COPY --from=builder  --chown=nextjs:nodejs /app/public ./public
COPY --from=builder  --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder  --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder  --chown=nextjs:nodejs /app/scripts ./scripts
COPY --from=deps-prod --chown=nextjs:nodejs /app/node_modules ./node_modules

# nextjs debe poder escribir aquí en runtime.
RUN mkdir -p .next/cache && chown -R nextjs:nodejs /app

USER nextjs
EXPOSE 3000

# Validar DB antes de levantar Next (útil en modo DB externa).
CMD ["sh", "-c", "node scripts/check-db.js && node server.js"]
