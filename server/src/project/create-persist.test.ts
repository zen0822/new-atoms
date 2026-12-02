import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import {
  MOCK_ASSISTANT_CONTENT,
  MOCK_FILES,
  createCaller,
  createMockLlm,
  deleteProject,
} from '../test/helpers.js'

describe('create-persist', () => {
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

  it('persists project, messages, files and calls chat then files once', async () => {
    const { llm, counts } = createMockLlm()
    const caller = createCaller(prisma, llm)
    const prompt = '做一个计数器'

    const { project } = await caller.project.create({ prompt })
    createdIds.push(project.id)

    expect(counts.chat).toBe(1)
    expect(counts.files).toBe(1)

    const stored = await prisma.project.findUnique({
      where: { id: project.id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
        files: true,
      },
    })

    expect(stored).not.toBeNull()
    expect(stored?.messages).toHaveLength(2)
    expect(stored?.messages[0]?.role).toBe('user')
    expect(stored?.messages[0]?.content).toBe(prompt)
    expect(stored?.messages[1]?.role).toBe('assistant')
    expect(stored?.messages[1]?.content).toBe(MOCK_ASSISTANT_CONTENT)
    expect(stored?.files.map((file) => file.path).sort()).toEqual(
      MOCK_FILES.map((file) => file.path).sort(),
    )
    for (const expected of MOCK_FILES) {
      expect(stored?.files.find((file) => file.path === expected.path)?.content).toBe(
        expected.content,
      )
    }

    expect(project.messages).toHaveLength(2)
    expect(project.files.some((file) => file.path === 'index.html')).toBe(true)
  })
})
