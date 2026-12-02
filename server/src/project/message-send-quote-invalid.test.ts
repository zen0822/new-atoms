import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import { createCaller, createMockLlm, createReadyProject, deleteProject } from '../test/helpers.js'

describe('message-send-quote-invalid', () => {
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

  it('rejects empty quote text and unknown messageId', async () => {
    const { llm, counts } = createMockLlm()
    const caller = createCaller(prisma, llm)
    const project = await createReadyProject(caller, '做一个计数器')
    createdIds.push(project.id)
    counts.chat = 0
    counts.files = 0

    await expect(
      caller.message.send({
        projectId: project.id,
        content: '追问',
        quote: { messageId: project.messages[0]!.id, text: '' },
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' })

    await expect(
      caller.message.send({
        projectId: project.id,
        content: '追问',
        quote: { messageId: project.messages[0]!.id, text: '   ' },
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' })

    await expect(
      caller.message.send({
        projectId: project.id,
        content: '追问',
        quote: { messageId: randomUUID(), text: '某段原文' },
      }),
    ).rejects.toMatchObject({ code: 'BAD_REQUEST' })

    expect(counts.chat).toBe(0)
    expect(counts.files).toBe(0)

    const stored = await prisma.message.count({
      where: { projectId: project.id },
    })
    expect(stored).toBe(2)
  })
})
