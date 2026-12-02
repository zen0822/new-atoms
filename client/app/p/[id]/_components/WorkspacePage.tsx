'use client'

import { useEffect, useState } from 'react'

import {
  getProject,
  sendMessage,
  type MessageQuote,
  type Project,
} from '@/lib/trpc'

import { WorkspaceShell } from './WorkspaceShell'

type WorkspacePageProps = {
  projectId: string
}

const WorkspacePage = ({ projectId }: WorkspacePageProps) => {
  const [project, setProject] = useState<Project | null>(null)
  const [error, setError] = useState('')
  const [sendError, setSendError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    let cancelled = false

    getProject(projectId)
      .then(({ project: next }) => {
        if (!cancelled) {
          setProject(next)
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
    setSending(true)
    try {
      const { project: next } = await sendMessage(projectId, content, quote)
      setProject(next)
    } catch (cause: unknown) {
      const message = cause instanceof Error ? cause.message : '发送失败'
      setSendError(message || '发送失败')
    } finally {
      setSending(false)
    }
  }

  return (
    <WorkspaceShell
      project={project}
      error={error}
      sending={sending}
      sendError={sendError}
      onSend={onSend}
    />
  )
}

export { WorkspacePage }
