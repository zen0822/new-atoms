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

  it('generate throws LLM_FAILED and leaves the user message queryable', async () => {
    const { llm, counts } = createMockLlm({ failChat: true })
    const caller = createCaller(prisma, llm)
    const prompt = '做一个计数器'

    const { project: shell } = await caller.project.create({ prompt })
    createdIds.push(shell.id)
    expect(counts.chat).toBe(0)

    await expect(caller.project.generate({ id: shell.id })).rejects.toMatchObject({
      name: 'TRPCError',
      code: 'INTERNAL_SERVER_ERROR',
      message: LLM_FAILED,
    })

    expect(counts.chat).toBe(1)
    expect(counts.files).toBe(0)

    const { project } = await caller.project.get({ id: shell.id })
    expect(project.messages).toHaveLength(1)
    expect(project.messages[0]?.role).toBe('user')
    expect(project.messages[0]?.content).toBe(prompt)
    expect(project.files).toHaveLength(0)
  })
})
