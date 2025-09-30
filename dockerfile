# --- STAGE 1: Builder ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY prisma ./prisma/

RUN npx prisma generate

COPY . .

# --- STAGE 2: Production ---
FROM node:20-alpine AS production

WORKDIR /app

COPY package*.json ./
COPY --from=builder /app/node_modules ./node_modules

COPY --from=builder /app /app
COPY --from=builder /app/package.json ./

EXPOSE 3000

CMD [ "node", "index.js" ]