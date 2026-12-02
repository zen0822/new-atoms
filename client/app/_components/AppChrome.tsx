'use client'

import { Button, Drawer } from '@atoms/components'
import { usePathname, useRouter } from 'next/navigation'
import { useCallback, useEffect, useState, type ReactNode } from 'react'

import { listProjects, type ProjectListItem } from '@/lib/trpc'

import styles from './app-chrome.module.css'

type AppChromeProps = {
  children: ReactNode
  title?: string
}

const AppChrome = ({ children, title = 'Atoms' }: AppChromeProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [projects, setProjects] = useState<ProjectListItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const activeId = pathname?.startsWith('/p/') ? pathname.slice(3).split('/')[0] : ''

  const loadList = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const { projects: next } = await listProjects()
      setProjects(next)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '加载失败'
      setError(message || '加载失败')
      setProjects([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!open) {
      return
    }
    void loadList()
  }, [open, loadList])

  return (
    <div className={styles.root}>
      <header className={styles.topbar} data-testid="app-topbar">
        <Button
          type="button"
          variant="ghost"
          className={styles.menuButton}
          aria-label="打开工作区列表"
          data-testid="app-menu-button"
          onClick={() => setOpen(true)}
        >
          <span className={styles.menuIcon} aria-hidden>
            ☰
          </span>
        </Button>
        <div className={styles.brand} data-testid="app-topbar-title">
          {title}
        </div>
      </header>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        title="工作区"
        aria-label="工作区列表"
      >
        <Button
          type="button"
          variant="primary"
          className={styles.newWorkspace}
          data-testid="app-drawer-new"
          onClick={() => {
            setOpen(false)
            router.push('/')
          }}
        >
          <svg
            className={styles.newWorkspaceIcon}
            viewBox="0 0 16 16"
            width="14"
            height="14"
            aria-hidden
          >
            <path
              fill="currentColor"
              d="M8 2a.75.75 0 0 1 .75.75v4.5h4.5a.75.75 0 0 1 0 1.5h-4.5v4.5a.75.75 0 0 1-1.5 0v-4.5h-4.5a.75.75 0 0 1 0-1.5h4.5v-4.5A.75.75 0 0 1 8 2Z"
            />
          </svg>
          创建工作区
        </Button>
        {loading ? (
          <p className={styles.drawerHint} data-testid="app-drawer-loading">
            加载中…
          </p>
        ) : null}
        {error ? (
          <p className={styles.drawerError} data-testid="app-drawer-error">
            {error}
          </p>
        ) : null}
        {!loading && !error && projects.length === 0 ? (
          <p className={styles.drawerHint} data-testid="app-drawer-empty">
            暂无工作区
          </p>
        ) : null}
        <ul className={styles.list} data-testid="app-drawer-list">
          {projects.map((project) => {
            const active = project.id === activeId
            return (
              <li key={project.id}>
                <button
                  type="button"
                  className={`${styles.item} ${active ? styles.itemActive : ''}`}
                  data-testid={`app-drawer-item-${project.id}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    setOpen(false)
                    router.push(`/p/${project.id}`)
                  }}
                >
                  <span className={styles.itemTitle}>{project.title}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </Drawer>

      <div className={styles.body}>{children}</div>
    </div>
  )
}

export { AppChrome }
