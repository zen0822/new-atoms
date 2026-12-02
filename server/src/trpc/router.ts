import { initTRPC } from '@trpc/server'
import { z } from 'zod'
import {
  createProject,
  generateReply,
  getProject,
  listProjects,
  sendMessage,
} from '../project/service.js'
import type { AppContext } from './context.js'

const t = initTRPC.context<AppContext>().create()

const messageQuoteSchema = z.object({
  messageId: z.string().min(1),
  text: z.string().trim().min(1),
})

export const appRouter = t.router({
  project: t.router({
    create: t.procedure
      .input(
        z.object({
          prompt: z.string().trim().min(1),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const project = await createProject(ctx.prisma, input.prompt)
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
    generate: t.procedure
      .input(
        z.object({
          id: z.string().min(1),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const project = await generateReply(ctx.prisma, ctx.llm, input.id)
        return { project }
      }),
    list: t.procedure.query(async ({ ctx }) => {
      const projects = await listProjects(ctx.prisma)
      return { projects }
    }),
  }),
  message: t.router({
    send: t.procedure
      .input(
        z.object({
          projectId: z.string().min(1),
          content: z.string().trim().min(1),
          quote: messageQuoteSchema.optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const project = await sendMessage(ctx.prisma, ctx.llm, input)
        return { project }
      }),
  }),
})

export type AppRouter = typeof appRouter
