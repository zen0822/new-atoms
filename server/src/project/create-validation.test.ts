import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { createCaller, createMockLlm } from '../test/helpers.js'

describe('create-validation', () => {
  const prisma = new PrismaClient()
  const { llm, counts } = createMockLlm()
  const caller = createCaller(prisma, llm)

  beforeAll(async () => {
    await prisma.$connect()
  })

  afterAll(async () => {
    await prisma.$disconnect()
  })

  it('rejects empty prompt without writing the database', async () => {
    const before = await prisma.project.count()

    await expect(caller.project.create({ prompt: '' })).rejects.toMatchObject({
      name: 'TRPCError',
      code: 'BAD_REQUEST',
    })

    await expect(caller.project.create({ prompt: '   ' })).rejects.toMatchObject({
      name: 'TRPCError',
      code: 'BAD_REQUEST',
    })

    const after = await prisma.project.count()
    expect(after).toBe(before)
    expect(counts.chat).toBe(0)
    expect(counts.files).toBe(0)
  })
})
