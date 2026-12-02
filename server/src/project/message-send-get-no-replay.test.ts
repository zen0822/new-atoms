import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { createCaller, createMockLlm, createReadyProject, deleteProject } from '../test/helpers.js'

describe('message-send-get-no-replay', () => {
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

  it('get after send does not call LLM again', async () => {
    const { llm, counts } = createMockLlm()
    const caller = createCaller(prisma, llm)
    const created = await createReadyProject(caller, '做一个计数器')
    createdIds.push(created.id)

    const { project: afterSend } = await caller.message.send({
      projectId: created.id,
      content: '再改一处',
    })
    const chatAfterSend = counts.chat
    const filesAfterSend = counts.files

    const { project: firstGet } = await caller.project.get({ id: created.id })
    const { project: secondGet } = await caller.project.get({ id: created.id })

    expect(counts.chat).toBe(chatAfterSend)
    expect(counts.files).toBe(filesAfterSend)
    expect(firstGet.messages.map((m) => m.id)).toEqual(afterSend.messages.map((m) => m.id))
    expect(secondGet.messages.map((m) => m.content)).toEqual(afterSend.messages.map((m) => m.content))
    expect(secondGet.files).toEqual(afterSend.files)
  })
})
