'use client'

import { Alert, Button, Chip, Textarea } from '@atoms/components'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent, type KeyboardEvent } from 'react'

import { createProject } from '@/lib/trpc'

import styles from './home.module.css'

const QUICK_PROMPTS = [
  { id: 'counter', label: '做一个计数器', testId: 'home-quick-counter' },
  { id: 'game2048', label: '创建2048游戏', testId: 'home-quick-2048' },
  { id: 'todo', label: '创建待办任务', testId: 'home-quick-todo' },
] as const

const HomeCreateForm = () => {
  const router = useRouter()
  const [prompt, setPrompt] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const canSubmit = prompt.trim().length > 0 && !pending

  const submitPrompt = async (raw: string) => {
    const next = raw.trim()
    if (!next || pending) {
      return
    }

    setError('')
    setPending(true)
    try {
      const { project } = await createProject(next)
      router.push(`/p/${project.id}`)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '创建失败'
      setError(message || '创建失败')
      setPending(false)
    }
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    await submitPrompt(prompt)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) {
      return
    }
    event.preventDefault()
    event.currentTarget.form?.requestSubmit()
  }

  return (
    <div className={styles.stack}>
      <h1 className={styles.headline}>准备好今天就发布了吗？</h1>
      <form className={styles.form} onSubmit={onSubmit} data-testid="home-create-form">
        <div className={styles.composer}>
          <Textarea
            variant="plain"
            aria-label="一句话描述"
            placeholder="一句话描述…"
            rows={3}
            value={prompt}
            disabled={pending}
            onChange={(event) => setPrompt(event.target.value)}
            onKeyDown={onKeyDown}
          />
          <div className={styles.composerFooter}>
            <div className={styles.quickRow} role="group" aria-label="快捷发送">
              {QUICK_PROMPTS.map((item) => (
                <Chip
                  key={item.id}
                  data-testid={item.testId}
                  disabled={pending}
                  onClick={() => {
                    setPrompt(item.label)
                    void submitPrompt(item.label)
                  }}
                >
                  {item.label}
                </Chip>
              ))}
            </div>
            <Button
              type="submit"
              variant="icon"
              aria-label="提交"
              disabled={!canSubmit}
            >
              {pending ? '…' : '↑'}
            </Button>
          </div>
        </div>
        {error ? (
          <Alert data-testid="home-error" className="text-center">
            {error}
          </Alert>
        ) : null}
      </form>
    </div>
  )
}

export { HomeCreateForm }
