import { randomUUID } from 'node:crypto'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { createCaller, createMockLlm, deleteProject } from '../test/helpers.js'

describe('project-get', () => {
  const prisma = new PrismaClient()
  const createdIds: string[] = []
  const { llm } = createMockLlm()
  const caller = createCaller(prisma, llm)

  beforeAll(async () => {
    await prisma.$connect()
  })

  afterEach(async () => {
    await Promise.all(createdIds.splice(0).map((id) => deleteProject(prisma, id)))
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('returns messages and files matching the database', async () => {
    const { project: created } = await caller.project.create({ prompt: '做一个计数器' })
    createdIds.push(created.id)

    const { project } = await caller.project.get({ id: created.id })
    const stored = await prisma.project.findUnique({
      where: { id: created.id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        files: { orderBy: { path: 'asc' } },
      },
    })

    expect(stored).not.toBeNull()
    expect(project.id).toBe(stored?.id)
    expect(project.messages.map((message) => message.id)).toEqual(
      stored?.messages.map((message) => message.id),
    )
    expect(project.messages.map((message) => message.content)).toEqual(
      stored?.messages.map((message) => message.content),
    )
    expect(project.files.map((file) => file.path)).toEqual(stored?.files.map((file) => file.path))
    expect(project.files.map((file) => file.content)).toEqual(
      stored?.files.map((file) => file.content),
    )
  })

  it('returns NOT_FOUND for an unknown id', async () => {
    await expect(caller.project.get({ id: randomUUID() })).rejects.toMatchObject({
      name: 'TRPCError',
      code: 'NOT_FOUND',
      message: 'NOT_FOUND',
    })
  })
})
