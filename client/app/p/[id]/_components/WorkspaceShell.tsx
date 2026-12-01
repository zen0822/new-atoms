'use client'

import { useMemo, useState } from 'react'

import type { Project } from '@/lib/trpc'

import styles from './workspace.module.css'

type TabId = 'code' | 'preview'

type WorkspaceShellProps = {
  project: Project | null
  error?: string
}

const htmlFile = (project: Project | null) =>
  project?.files.find((file) => file.path === 'index.html') ??
  project?.files.find((file) => file.path.endsWith('.html'))

const WorkspaceShell = ({ project, error }: WorkspaceShellProps) => {
  const [tab, setTab] = useState<TabId>('preview')
  const file = useMemo(() => htmlFile(project), [project])

  return (
    <main className={styles.shell} data-testid="workspace-shell">
      {error ? (
        <p className={`${styles.status} ${styles.error}`} role="alert">
          {error}
        </p>
      ) : null}
      {!project && !error ? <p className={styles.status}>加载中…</p> : null}

      <section className={styles.messages} data-testid="workspace-messages">
        {project?.messages.map((message) => (
          <div
            key={message.id}
            className={`${styles.row} ${
              message.role === 'user' ? styles.rowUser : styles.rowAssistant
            }`}
          >
            <div
              className={`${styles.bubble} ${
                message.role === 'user' ? styles.bubbleUser : styles.bubbleAssistant
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.pane}>
        <div className={styles.tabs} role="tablist" aria-label="工作区页签">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'code'}
            className={`${styles.tab} ${tab === 'code' ? styles.tabActive : ''}`}
            data-testid="workspace-tab-code"
            onClick={() => setTab('code')}
          >
            代码
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'preview'}
            className={`${styles.tab} ${tab === 'preview' ? styles.tabActive : ''}`}
            data-testid="workspace-tab-preview"
            onClick={() => setTab('preview')}
          >
            预览
          </button>
        </div>

        <div className={styles.stage}>
          <iframe
            className={`${styles.preview} ${tab === 'preview' ? '' : styles.hidden}`}
            data-testid="workspace-preview"
            title="预览"
            srcDoc={file?.content ?? ''}
            sandbox="allow-scripts"
          />
          <div
            className={`${styles.codeWrap} ${tab === 'code' ? '' : styles.hidden}`}
            data-testid="workspace-code"
          >
            {file ? <div className={styles.codeHeader}>{file.path}</div> : null}
            <pre className={styles.code}>
              <code className={styles.codeBody}>{file?.content ?? ''}</code>
            </pre>
          </div>
        </div>
      </section>
    </main>
  )
}

export { WorkspaceShell }
