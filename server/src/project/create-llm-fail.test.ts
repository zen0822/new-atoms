import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { LLM_FAILED } from '../llm/client.js'
import { createCaller, createMockLlm, deleteProject } from '../test/helpers.js'

describe('create-llm-fail', () => {
  const prisma = new PrismaClient()
  const createdIds: string[] = []

  beforeAll(async () => {
    await prisma.$connect()
  })

  afterEach(async () => {
    await Promise.all(createdIds.splice(0).map((id) => deleteProject(prisma, id)))
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('throws LLM_FAILED and leaves the user message queryable', async () => {
    const { llm, counts } = createMockLlm({ failChat: true })
    const caller = createCaller(prisma, llm)
    const prompt = '做一个计数器'
    const beforeIds = new Set((await prisma.project.findMany({ select: { id: true } })).map((row) => row.id))

    await expect(caller.project.create({ prompt })).rejects.toMatchObject({
      name: 'TRPCError',
      code: 'INTERNAL_SERVER_ERROR',
      message: LLM_FAILED,
    })

    expect(counts.chat).toBe(1)
    expect(counts.files).toBe(0)

    const created = await prisma.project.findFirst({
      where: { id: { notIn: [...beforeIds] } },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        files: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    expect(created).not.toBeNull()
    if (!created) {
      return
    }
    createdIds.push(created.id)

    expect(created.messages).toHaveLength(1)
    expect(created.messages[0]?.role).toBe('user')
    expect(created.messages[0]?.content).toBe(prompt)
    expect(created.files).toHaveLength(0)

    const { project } = await caller.project.get({ id: created.id })
    expect(project.messages).toHaveLength(1)
    expect(project.messages[0]?.content).toBe(prompt)
  })
})
