import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import {
  MOCK_ASSISTANT_CONTENT,
  createCaller,
  createMockLlm,
  createReadyProject,
  deleteProject,
} from '../test/helpers.js'

describe('message-send-no-quote', () => {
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

  it('send without quote stays compatible with 0005', async () => {
    const { llm, counts, bodies } = createMockLlm()
    const caller = createCaller(prisma, llm)
    const created = await createReadyProject(caller, '做一个计数器')
    createdIds.push(created.id)

    const content = '再改一处'
    const { project } = await caller.message.send({
      projectId: created.id,
      content,
    })

    expect(counts.chat).toBe(2)
    expect(counts.files).toBe(2)
    expect(project.messages).toHaveLength(4)
    expect(project.messages[2]?.content).toBe(content)
    expect(project.messages[2]?.quote).toBeNull()
    expect(project.messages[3]?.content).toBe(MOCK_ASSISTANT_CONTENT)

    const lastChat = bodies.chat.at(-1) as {
      messages: Array<{ role: string; content: string }>
    }
    expect(lastChat.messages.at(-1)).toEqual({ role: 'user', content })

    const lastFiles = bodies.files.at(-1) as Record<string, unknown>
    expect(lastFiles.instruction).toBe(content)
    expect(lastFiles.quote).toBeUndefined()
  })
})
