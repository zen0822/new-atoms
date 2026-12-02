'use client'

import { TopProgress } from '@atoms/components'
import { useMemo, useState, type FormEvent, type KeyboardEvent } from 'react'

import type { Project } from '@/lib/trpc'

import styles from './workspace.module.css'

type TabId = 'code' | 'preview'

type WorkspaceShellProps = {
  project: Project | null
  error?: string
  sending?: boolean
  sendError?: string
  onSend?: (content: string) => Promise<void> | void
}

const htmlFile = (project: Project | null) =>
  project?.files.find((file) => file.path === 'index.html') ??
  project?.files.find((file) => file.path.endsWith('.html'))

const WorkspaceShell = ({
  project,
  error,
  sending = false,
  sendError = '',
  onSend,
}: WorkspaceShellProps) => {
  const [tab, setTab] = useState<TabId>('preview')
  const [draft, setDraft] = useState('')
  const file = useMemo(() => htmlFile(project), [project])
  const canSend = Boolean(onSend) && draft.trim().length > 0 && !sending && Boolean(project)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const content = draft.trim()
    if (!content || !onSend || sending) {
      return
    }
    await onSend(content)
    setDraft('')
  }

  const onComposerKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) {
      return
    }
    event.preventDefault()
    event.currentTarget.form?.requestSubmit()
  }

  const loading = !project && !error

  return (
    <main className={styles.shell} data-testid="workspace-shell">
      <TopProgress
        active={loading || sending}
        label={sending ? '发送中' : '加载中'}
        data-testid="workspace-top-progress"
      />
      {error ? (
        <p className={`${styles.banner} ${styles.error}`} role="alert">
          {error}
        </p>
      ) : null}

      <section className={styles.chat} aria-label="对话">
        <div className={styles.messages} data-testid="workspace-messages" aria-live="polite">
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
        </div>

        <form className={styles.composer} data-testid="workspace-composer" onSubmit={onSubmit}>
          <label className={styles.composerLabel} htmlFor="workspace-composer-input">
            继续描述
          </label>
          <textarea
            id="workspace-composer-input"
            className={styles.composerInput}
            data-testid="workspace-composer-input"
            aria-label="继续描述"
            aria-describedby="workspace-composer-hint"
            placeholder="继续描述要改的地方…"
            rows={2}
            value={draft}
            disabled={!project || sending}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={onComposerKeyDown}
          />
          <div className={styles.composerActions}>
            <div className={styles.composerMeta}>
              <p id="workspace-composer-hint" className={styles.composerHint}>
                Enter 发送 · Shift+Enter 换行
              </p>
              {sendError ? (
                <p className={styles.composerError} role="alert" data-testid="workspace-send-error">
                  {sendError}
                </p>
              ) : null}
            </div>
            <button
              type="submit"
              className={styles.sendButton}
              data-testid="workspace-send"
              disabled={!canSend}
            >
              {sending ? '发送中…' : '发送'}
            </button>
          </div>
        </form>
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
