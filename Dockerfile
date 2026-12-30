# ── Build stage ──────────────────────────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Install dependencies (scripts must run — esbuild needs its postinstall)
COPY package*.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# ── Runtime stage ─────────────────────────────────────────────────────────────
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy only the built output and runtime deps
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/*.json ./
COPY --from=builder /app/server.prod.mjs ./
RUN npm ci --omit=dev

EXPOSE 3000

# server.prod.mjs serve os estáticos de dist/client (cache/compressão)
# e passa o resto ao handler SSR de dist/server/server.js.
# A porta vem de $PORT (Render/Fly definem-na); 3000 é só o valor por omissão.
CMD ["node", "server.prod.mjs"]
