'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

import { createProject } from '@/lib/trpc'

const HomeCreateForm = () => {
  const router = useRouter()
  const [prompt, setPrompt] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const canSubmit = prompt.trim().length > 0 && !pending

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!prompt.trim()) {
      return
    }

    setError('')
    setPending(true)
    try {
      const { project } = await createProject(prompt.trim())
      router.push(`/p/${project.id}`)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '创建失败'
      setError(message || '创建失败')
      setPending(false)
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      style={{
        display: 'grid',
        justifyItems: 'center',
        gap: 12,
        width: 'min(480px, 100%)',
      }}
    >
      <input
        aria-label="一句话描述"
        placeholder="一句话描述…"
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          padding: '10px 12px',
          fontSize: 16,
        }}
      />
      <button type="submit" disabled={!canSubmit}>
        {pending ? '提交中…' : '提交'}
      </button>
      {error ? (
        <p role="alert" data-testid="home-error" style={{ margin: 0, color: '#b42318' }}>
          {error}
        </p>
      ) : null}
    </form>
  )
}

export { HomeCreateForm }
