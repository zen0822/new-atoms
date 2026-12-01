'use client'

import { useEffect, useState } from 'react'

import { getProject, type Project } from '@/lib/trpc'

import { WorkspaceShell } from './WorkspaceShell'

type WorkspacePageProps = {
  projectId: string
}

const WorkspacePage = ({ projectId }: WorkspacePageProps) => {
  const [project, setProject] = useState<Project | null>(null)
  const [error, setError] = useState('')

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

  return <WorkspaceShell project={project} error={error} />
}

export { WorkspacePage }
