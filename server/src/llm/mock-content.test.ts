import { describe, expect, it } from 'vitest'
import {
  buildMockBundle,
  detectAppKindFromPrompt,
  detectIntent,
  filesBodyFor,
} from './mock-content.js'

describe('mock-content exam prompts', () => {
  it('maps 2048请求 to game files', () => {
    expect(detectAppKindFromPrompt('2048请求')).toBe('game2048')
    const { files, assistantContent } = buildMockBundle({ prompt: '2048请求' })
    expect(assistantContent).toContain('2048')
    expect(files.map((file) => file.path).sort()).toEqual([
      'app.js',
      'index.html',
      'styles.css',
    ])
    expect(files.find((file) => file.path === 'index.html')?.content).toContain('data-app="2048"')
  })

  it('maps 待办任务请求 to todo files', () => {
    expect(detectAppKindFromPrompt('待办任务请求')).toBe('todo')
    const { files } = buildMockBundle({ prompt: '待办任务请求' })
    expect(files.find((file) => file.path === 'index.html')?.content).toContain('data-app="todo"')
  })

  it('maps 一次修复反馈 without switching app kind', () => {
    expect(detectIntent('一次修复反馈')).toBe('fix')
    const created = buildMockBundle({ prompt: '2048请求' })
    const fixed = buildMockBundle({
      prompt: '一次修复反馈',
      existingFiles: created.files,
    })
    expect(fixed.files.find((file) => file.path === 'index.html')?.content).toContain(
      'data-app="2048"',
    )
    expect(fixed.files.find((file) => file.path === 'index.html')?.content).toContain(
      'data-fixed="1"',
    )
  })

  it('style prompts force dark background', () => {
    expect(detectIntent('把背景改成深色')).toBe('style')
    const created = buildMockBundle({ prompt: '待办任务请求' })
    const styled = buildMockBundle({
      prompt: '样式修改：背景深色',
      existingFiles: created.files,
    })
    expect(styled.files.find((file) => file.path === 'styles.css')?.content).toContain(
      'background: #0b0c0f',
    )
  })

  it('背景色改成绿色 sets green background', () => {
    expect(detectIntent('背景色改成绿色')).toBe('style')
    expect(detectIntent('把按钮改成绿色')).toBe('create')
    const created = buildMockBundle({ prompt: '待办任务请求' })
    const styled = buildMockBundle({
      prompt: '背景色改成绿色',
      existingFiles: created.files,
    })
    expect(styled.assistantContent).toContain('绿色')
    expect(styled.files.find((file) => file.path === 'styles.css')?.content).toContain(
      'background: #dcfce7',
    )
  })

  it('filesBodyFor reads instruction and existing files', () => {
    const created = buildMockBundle({ prompt: '2048请求' })
    const body = filesBodyFor({
      instruction: '一次修复反馈',
      files: created.files,
    })
    expect(body.files.find((file) => file.path === 'index.html')?.content).toContain(
      'data-fixed="1"',
    )
  })
})
