import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { randomUUID } from 'node:crypto'
import { PrismaClient } from '@prisma/client'
import { createCaller, createMockLlm } from '../test/helpers.js'

describe('message-send-not-found', () => {
  const prisma = new PrismaClient()

  beforeAll(async () => {
    await prisma.$connect()
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('rejects unknown projectId with NOT_FOUND', async () => {
    const { llm, counts } = createMockLlm()
    const caller = createCaller(prisma, llm)

    await expect(
      caller.message.send({ projectId: randomUUID(), content: 'hello' }),
    ).rejects.toMatchObject({
      code: 'NOT_FOUND',
      message: 'NOT_FOUND',
    })
    expect(counts.chat).toBe(0)
    expect(counts.files).toBe(0)
  })
})
