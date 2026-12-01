# Expects CI to have already built Next standalone into client/.next
FROM node:22-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --chown=nextjs:nodejs client/.next/standalone ./
COPY --chown=nextjs:nodejs client/.next/static ./.next/static

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
