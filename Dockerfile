FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --legacy-peer-deps

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_BACKLINK
ARG NEXT_PUBLIC_BACKPUBLIC
ARG BACKLINK
ARG BACKPUBLIC
ARG API_KEY
ARG OFFICE
ENV NEXT_PUBLIC_BACKLINK=$NEXT_PUBLIC_BACKLINK
ENV NEXT_PUBLIC_BACKPUBLIC=$NEXT_PUBLIC_BACKPUBLIC
ENV BACKLINK=$BACKLINK
ENV BACKPUBLIC=$BACKPUBLIC
ENV API_KEY=$API_KEY
ENV OFFICE=$OFFICE

ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
USER nextjs
EXPOSE 5020
ENV PORT=5020
ENV HOSTNAME=0.0.0.0
CMD ["node", "server.js"]