'use client'

import { useEffect, useRef, useState } from 'react'

import { AppChrome } from '@/app/_components/AppChrome'
import {
  generateProject,
  getProject,
  sendMessage,
  type MessageQuote,
  type Project,
  type ProjectMessage,
} from '@/lib/trpc'

import { WorkspaceShell } from './WorkspaceShell'

type WorkspacePageProps = {
  projectId: string
}

const needsGenerate = (project: Project) => {
  const last = project.messages.at(-1)
  return Boolean(last && last.role === 'user')
}

const WorkspacePage = ({ projectId }: WorkspacePageProps) => {
  const [project, setProject] = useState<Project | null>(null)
  const [error, setError] = useState('')
  const [sendError, setSendError] = useState('')
  const [sending, setSending] = useState(false)
  const generateStarted = useRef<string | null>(null)

  useEffect(() => {
    let cancelled = false
    generateStarted.current = null

    getProject(projectId)
      .then(async ({ project: next }) => {
        if (cancelled) {
          return
        }
        setProject(next)
        if (!needsGenerate(next)) {
          return
        }
        if (generateStarted.current === projectId) {
          return
        }
        generateStarted.current = projectId
        setSending(true)
        setSendError('')
        try {
          const { project: generated } = await generateProject(projectId)
          if (!cancelled) {
            setProject(generated)
          }
        } catch (cause: unknown) {
          if (cancelled) {
            return
          }
          const message = cause instanceof Error ? cause.message : '生成失败'
          setSendError(message || '生成失败')
        } finally {
          if (!cancelled) {
            setSending(false)
          }
        }
      })
      .catch((cause: unknown) => {
        if (cancelled) {
          return
        }
        const message = cause instanceof Error ? cause.message : '加载失败'
        setError(message || '加载失败')
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  const onSend = async (content: string, quote?: MessageQuote) => {
    if (sending) {
      return
    }
    setSendError('')

    const optimistic: ProjectMessage = {
      id: `optimistic-${Date.now()}`,
      role: 'user',
      content,
      quote: quote ?? null,
    }

    setProject((prev) =>
      prev
        ? {
            ...prev,
            messages: [...prev.messages, optimistic],
          }
        : prev,
    )
    setSending(true)

    try {
      const { project: next } = await sendMessage(projectId, content, quote)
      setProject(next)
    } catch (cause: unknown) {
      setProject((prev) =>
        prev
          ? {
              ...prev,
              messages: prev.messages.filter((message) => message.id !== optimistic.id),
            }
          : prev,
      )
      const message = cause instanceof Error ? cause.message : '发送失败'
      setSendError(message || '发送失败')
    } finally {
      setSending(false)
    }
  }

  const title =
    project?.messages.find((message) => message.role === 'user')?.content?.slice(0, 32) ||
    '工作区'

  return (
    <AppChrome title={title}>
      <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden">
        <WorkspaceShell
          project={project}
          error={error}
          sending={sending}
          sendError={sendError}
          onSend={onSend}
        />
      </div>
    </AppChrome>
  )
}

export { WorkspacePage }
