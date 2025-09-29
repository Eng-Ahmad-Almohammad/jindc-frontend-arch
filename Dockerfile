# syntax=docker/dockerfile:1

FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# -----------------------------
# 1. Install dependencies
# -----------------------------
FROM base AS deps

ENV NODE_ENV=development

# Copy only dependency-related files first (cache layer)
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/admins/package.json apps/admins/
COPY apps/public/package.json apps/public/
# Copy any shared packages' package.json too
COPY packages/eslint-config/package.json packages/eslint-config/
COPY packages/typescript-config/package.json packages/typescript-config/
COPY packages/tailwind-config/package.json packages/tailwind-config/
COPY packages/ui/package.json packages/ui/


# Install all deps including dev dependencies (workspace-aware)
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Now bring in the rest of the repo (source code)
COPY . .

# -----------------------------
# 2. Build all packages & apps
# -----------------------------
FROM base AS builder
WORKDIR /app

ENV NODE_ENV=production

COPY --from=deps /app /app

RUN corepack enable pnpm && pnpm run build

# -----------------------------
# 3. Create runner for Admins
# -----------------------------
FROM base AS admins_runner
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

ENV NODE_ENV=production

COPY --from=builder --chown=nextjs:nodejs /app/apps/admins/.next/standalone/apps/admins ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/admins/.next/standalone/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/apps/admins/.next/static ./.next/static
COPY --from=builder /app/apps/admins/public ./public

USER nextjs
EXPOSE 3000
CMD HOST="0.0.0.0" node server.js

# -----------------------------
# 4. Create runner for Public
# -----------------------------
FROM base AS public_runner
WORKDIR /app
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001

ENV NODE_ENV=production

COPY --from=builder --chown=nextjs:nodejs /app/apps/public/.next/standalone/apps/public ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/public/.next/standalone/node_modules ./node_modules
COPY --from=builder --chown=nextjs:nodejs /app/apps/public/.next/static ./.next/static
COPY --from=builder /app/apps/public/public ./public

USER nextjs
EXPOSE 3001
CMD HOST="0.0.0.0" node server.js
