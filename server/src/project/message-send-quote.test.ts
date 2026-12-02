import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { quoteAssistantContent } from '../llm/mock-content.js'
import { createCaller, createMockLlm, deleteProject } from '../test/helpers.js'

describe('message-send-quote', () => {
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

  it('persists quote and forwards quote context to chat and files', async () => {
    const { llm, bodies } = createMockLlm()
    const caller = createCaller(prisma, llm)
    const { project: created } = await caller.project.create({ prompt: '做一个计数器' })
    createdIds.push(created.id)

    const quoted = created.messages[1]
    expect(quoted?.role).toBe('assistant')
    const quoteText = '可预览的计数器页面'
    const content = '把这句话改得更短'

    const { project } = await caller.message.send({
      projectId: created.id,
      content,
      quote: {
        messageId: quoted!.id,
        text: quoteText,
      },
    })

    const userMsg = project.messages[2]
    expect(userMsg?.role).toBe('user')
    expect(userMsg?.content).toBe(content)
    expect(userMsg?.quote).toEqual({
      messageId: quoted!.id,
      text: quoteText,
    })
    expect(project.messages[3]?.content).toBe(quoteAssistantContent(quoteText))
    const html = project.files.find((file) => file.path === 'index.html')?.content ?? ''
    expect(html).toContain(quoteText)
    expect(html).toContain('data-quote="1"')

    const { project: again } = await caller.project.get({ id: created.id })
    expect(again.messages[2]?.quote).toEqual({
      messageId: quoted!.id,
      text: quoteText,
    })

    const lastChat = bodies.chat.at(-1) as {
      messages: Array<{ role: string; content: string }>
    }
    const lastUser = lastChat.messages.at(-1)
    expect(lastUser?.role).toBe('user')
    expect(lastUser?.content).toContain(quoteText)
    expect(lastUser?.content).toContain(content)

    const lastFiles = bodies.files.at(-1) as {
      instruction: string
      quote?: { messageId: string; text: string }
    }
    expect(lastFiles.instruction).toBe(content)
    expect(lastFiles.quote).toEqual({
      messageId: quoted!.id,
      text: quoteText,
    })
  })
})
