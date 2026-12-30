FROM docker.io/library/node:26-bookworm-slim AS deps
WORKDIR /app/web
RUN npm install -g pnpm@11.25.0
COPY web/package.json web/pnpm-lock.yaml web/pnpm-workspace.yaml ./
ENV CI=true

FROM deps AS builder
RUN pnpm install --frozen-lockfile
COPY docs/vi-du/bai-giam-gia.json /app/docs/vi-du/bai-giam-gia.json
COPY web/tsconfig.json web/vite.config.ts ./
COPY web/src/ ./src/
COPY web/static/ ./static/
RUN pnpm build

FROM deps AS production-deps
# Exclude the optional embedded PostgreSQL binary from the runtime image.
RUN pnpm install --frozen-lockfile --prod --no-optional

FROM docker.io/library/node:26-bookworm-slim AS runtime
WORKDIR /app/web
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=production-deps /app/web/node_modules ./node_modules
COPY web/package.json ./
COPY --from=builder /app/web/build ./build
# Node 26 runs the TypeScript maintenance scripts directly.
COPY web/drizzle/ ./drizzle/
COPY web/scripts/migrate.ts web/scripts/seed.ts ./scripts/
COPY web/src/lib/server/db.ts ./src/lib/server/db.ts
COPY web/src/lib/server/content/ ./src/lib/server/content/
COPY docs/vi-du/bai-giam-gia.json /app/docs/vi-du/bai-giam-gia.json
USER node
EXPOSE 3000
CMD ["node", "build"]
