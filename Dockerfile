FROM node:22-alpine AS base
WORKDIR /app

# Dependências de compilação para better-sqlite3 e sharp
FROM base AS deps
RUN apk add --no-cache python3 make g++ vips-dev
COPY package*.json ./
RUN npm ci

# Build de produção do AdonisJS
FROM deps AS build
COPY . .
RUN npm run build

# Dependências apenas de produção
FROM base AS prod-deps
RUN apk add --no-cache python3 make g++ vips-dev
COPY package*.json ./
RUN npm ci --omit=dev

# Imagem final enxuta
FROM base AS runner
RUN apk add --no-cache vips
ENV NODE_ENV=production
ENV HOST=0.0.0.0
ENV PORT=3333

COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/build ./
COPY --from=build /app/database/migrations ./database/migrations

RUN mkdir -p /app/database /app/public/uploads /app/tmp

EXPOSE 3333

# Executa migrations pendentes e sobe o servidor
CMD ["sh", "-c", "node ace migration:run --force && node bin/server.js"]
