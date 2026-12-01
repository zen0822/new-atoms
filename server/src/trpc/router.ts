import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import { createProject, getProject } from '../project/service.js'
import type { AppContext } from './context.js'

const t = initTRPC.context<AppContext>().create()

export const appRouter = t.router({
  project: t.router({
    create: t.procedure
      .input(
        z.object({
          prompt: z.string().trim().min(1),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const project = await createProject(ctx.prisma, ctx.llm, input.prompt)
        return { project }
      }),
    get: t.procedure
      .input(
        z.object({
          id: z.string().min(1),
        }),
      )
      .query(async ({ ctx, input }) => {
        const project = await getProject(ctx.prisma, input.id)
        return { project }
      }),
  }),
})

export type AppRouter = typeof appRouter
