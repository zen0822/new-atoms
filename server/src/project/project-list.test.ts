import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { PrismaClient } from '@prisma/client'
import { createCaller, createMockLlm, deleteProject } from '../test/helpers.js'

describe('project-list', () => {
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

  it('lists projects newest first with title from first user message', async () => {
    const { llm } = createMockLlm()
    const caller = createCaller(prisma, llm)

    const older = await caller.project.create({ prompt: '做一个计数器' })
    createdIds.push(older.project.id)
    const newer = await caller.project.create({ prompt: '创建2048游戏' })
    createdIds.push(newer.project.id)

    const { projects } = await caller.project.list()
    const ours = projects.filter((item) => createdIds.includes(item.id))
    expect(ours.length).toBeGreaterThanOrEqual(2)
    expect(ours[0]?.id).toBe(newer.project.id)
    expect(ours[0]?.title).toContain('2048')
    expect(ours.some((item) => item.title.includes('计数器'))).toBe(true)
  })
})
