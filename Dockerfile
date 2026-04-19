# -- Stage 1: Build --
FROM node:22-slim AS builder
WORKDIR /app

COPY package.json package-lock.json* ./
COPY patches/ ./patches/
RUN npm install

COPY . .
RUN npm run build

# -- Stage 2: Production --
FROM node:22-slim
WORKDIR /app

COPY package.json package-lock.json* ./
COPY patches/ ./patches/
RUN npm install --omit=dev

COPY --from=builder /app/dist ./dist
COPY docs/ ./docs/

# Data & uploads volumes
RUN mkdir -p /app/data /app/uploads
VOLUME ["/app/data", "/app/uploads"]

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://localhost:3000/api/health').then(r=>{if(!r.ok)throw r.status}).catch(()=>process.exit(1))"

CMD ["node", "dist/index.js"]
