import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import {
  MOCK_ASSISTANT_CONTENT,
  MOCK_FILES,
  createCaller,
  createMockLlm,
  createReadyProject,
  deleteProject,
} from '../test/helpers.js'

describe('message-send', () => {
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

  it('rejects empty content without calling LLM', async () => {
    const { llm, counts } = createMockLlm()
    const caller = createCaller(prisma, llm)
    const { project } = await caller.project.create({ prompt: '做一个计数器' })
    createdIds.push(project.id)
    counts.chat = 0
    counts.files = 0

    await expect(caller.message.send({ projectId: project.id, content: '' })).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    })
    await expect(
      caller.message.send({ projectId: project.id, content: '   ' }),
    ).rejects.toMatchObject({
      code: 'BAD_REQUEST',
    })
    expect(counts.chat).toBe(0)
    expect(counts.files).toBe(0)
  })

  it('appends user+assistant, upserts files, and sends context to both mocks', async () => {
    const { llm, counts, bodies } = createMockLlm()
    const caller = createCaller(prisma, llm)
    const created = await createReadyProject(caller, '做一个计数器')
    createdIds.push(created.id)

    const beforeChat = counts.chat
    const beforeFiles = counts.files
    const content = '把按钮改成绿色'

    const { project } = await caller.message.send({
      projectId: created.id,
      content,
    })

    expect(counts.chat).toBe(beforeChat + 1)
    expect(counts.files).toBe(beforeFiles + 1)

    expect(project.messages).toHaveLength(4)
    expect(project.messages[2]?.role).toBe('user')
    expect(project.messages[2]?.content).toBe(content)
    expect(project.messages[3]?.role).toBe('assistant')
    expect(project.messages[3]?.content).toBe(MOCK_ASSISTANT_CONTENT)
    expect(project.files.map((file) => file.path).sort()).toEqual(
      MOCK_FILES.map((file) => file.path).sort(),
    )
    for (const expected of MOCK_FILES) {
      expect(project.files.find((file) => file.path === expected.path)?.content).toBe(
        expected.content,
      )
    }

    const lastChat = bodies.chat.at(-1) as {
      messages: Array<{ role: string; content: string }>
    }
    expect(lastChat.messages).toEqual([
      { role: 'user', content: '做一个计数器' },
      { role: 'assistant', content: MOCK_ASSISTANT_CONTENT },
      { role: 'user', content },
    ])

    const lastFiles = bodies.files.at(-1) as {
      instruction: string
      files: Array<{ path: string; content: string }>
    }
    expect(lastFiles.instruction).toBe(content)
    expect(lastFiles.files.some((file) => file.path === 'index.html')).toBe(true)
  })
})
