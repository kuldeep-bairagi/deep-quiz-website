# Use official Node image
FROM node:20-slim AS builder

# Install openssl for Prisma
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Install dependencies
COPY package*.json ./
COPY prisma ./prisma/
RUN npm ci

# Copy source code
COPY . .

# Build application
RUN npx prisma generate
RUN npm run build

# Production image
FROM node:20-slim

# Install openssl for Prisma
RUN apt-get update -y && apt-get install -y openssl && rm -rf /var/lib/apt/lists/*

# Use non-root user
USER node
WORKDIR /app

# Set environment
ENV NODE_ENV production

# Copy artifacts from builder (chowned to node user)
COPY --chown=node:node --from=builder /app/node_modules ./node_modules
COPY --chown=node:node --from=builder /app/dist ./dist
COPY --chown=node:node --from=builder /app/package.json ./
COPY --chown=node:node --from=builder /app/prisma ./prisma

EXPOSE 3001

# The startup script runs migrations then starts the app
CMD ["sh", "-c", "npx prisma migrate deploy && npm run start:prod"]
