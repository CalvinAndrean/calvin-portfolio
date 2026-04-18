# Production image for Next.js 14
# Build must be done on host first: npm run build

FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy pre-built standalone output
COPY .next/standalone/ ./

# Install sharp for image optimization
RUN npm install sharp --production

# Create .next/cache directory for image optimization
RUN mkdir -p .next/cache && chown -R nextjs:nodejs .next/cache

RUN chown -R nextjs:nodejs .

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
