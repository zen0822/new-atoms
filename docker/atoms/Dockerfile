# Expects CI to have already built Next standalone into client/.next
# Rush/pnpm 会在 standalone/node_modules 留下指向 ../../common/temp/... 的软链；
# 把 WORKDIR 放在 /app，并挂上同路径的 pnpm store，软链即可解析。
FROM node:22-alpine AS runner

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

WORKDIR /app

COPY --chown=nextjs:nodejs client/.next/standalone ./
COPY --chown=nextjs:nodejs client/.next/static ./.next/static
COPY --chown=nextjs:nodejs common/temp/node_modules/.pnpm /common/temp/node_modules/.pnpm

USER nextjs
EXPOSE 3000

CMD ["node", "server.js"]
