'use client'

import {
  Alert,
  Button,
  MarkdownContent,
  Tabs,
  Textarea,
  TopProgress,
} from '@atoms/components'
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from 'react'

import {
  asMessageQuote,
  type MessageQuote,
  type Project,
} from '@/lib/trpc'

import { buildPreviewSrcDoc } from './previewSrcDoc'
import styles from './workspace.module.css'

type TabId = 'code' | 'preview'

const CODE_FILE_ORDER = ['index.html', 'styles.css', 'app.js'] as const

type SelectionAsk = {
  messageId: string
  text: string
  top: number
  left: number
}

type WorkspaceShellProps = {
  project: Project | null
  error?: string
  sending?: boolean
  sendError?: string
  onSend?: (content: string, quote?: MessageQuote) => Promise<void> | void
}

const sortedProjectFiles = (project: Project | null) => {
  const files = project?.files ?? []
  return [...files].sort((left, right) => {
    const leftRank = CODE_FILE_ORDER.indexOf(
      left.path as (typeof CODE_FILE_ORDER)[number],
    )
    const rightRank = CODE_FILE_ORDER.indexOf(
      right.path as (typeof CODE_FILE_ORDER)[number],
    )
    const safeLeft = leftRank === -1 ? CODE_FILE_ORDER.length : leftRank
    const safeRight = rightRank === -1 ? CODE_FILE_ORDER.length : rightRank
    if (safeLeft !== safeRight) {
      return safeLeft - safeRight
    }
    return left.path.localeCompare(right.path)
  })
}

const messageRootFromNode = (node: Node | null): HTMLElement | null => {
  let current: Node | null = node
  while (current) {
    if (current instanceof HTMLElement && current.dataset.messageId) {
      return current
    }
    current = current.parentNode
  }
  return null
}

const WorkspaceShell = ({
  project,
  error,
  sending = false,
  sendError = '',
  onSend,
}: WorkspaceShellProps) => {
  const [tab, setTab] = useState<TabId>('preview')
  const [draft, setDraft] = useState('')
  const [composerQuote, setComposerQuote] = useState<MessageQuote | null>(null)
  const [selectionAsk, setSelectionAsk] = useState<SelectionAsk | null>(null)
  const [activeFilePath, setActiveFilePath] = useState('index.html')
  const messagesRef = useRef<HTMLDivElement>(null)
  const files = useMemo(() => sortedProjectFiles(project), [project])
  const activeFile =
    files.find((file) => file.path === activeFilePath) ?? files[0] ?? null
  const previewSrcDoc = useMemo(() => buildPreviewSrcDoc(files), [files])
  const canSend = Boolean(onSend) && draft.trim().length > 0 && !sending && Boolean(project)

  useEffect(() => {
    if (!files.length) {
      return
    }
    if (!files.some((file) => file.path === activeFilePath)) {
      setActiveFilePath(files[0]?.path ?? 'index.html')
    }
  }, [files, activeFilePath])

  const messageCount = project?.messages.length ?? 0
  const lastMessageId = project?.messages.at(-1)?.id ?? ''

  useEffect(() => {
    const root = messagesRef.current
    if (!root) {
      return
    }
    root.scrollTop = root.scrollHeight
  }, [messageCount, lastMessageId, sending, project?.id])

  const clearSelectionAsk = () => setSelectionAsk(null)

  const syncSelectionAsk = () => {
    const root = messagesRef.current
    const selection = window.getSelection()
    if (!root || !selection || selection.rangeCount === 0 || selection.isCollapsed) {
      clearSelectionAsk()
      return
    }

    const text = selection.toString().replace(/\s+/g, ' ').trim()
    if (!text) {
      clearSelectionAsk()
      return
    }

    const startRoot = messageRootFromNode(selection.anchorNode)
    const endRoot = messageRootFromNode(selection.focusNode)
    if (!startRoot || !endRoot || startRoot !== endRoot || !root.contains(startRoot)) {
      clearSelectionAsk()
      return
    }

    const messageId = startRoot.dataset.messageId
    if (!messageId) {
      clearSelectionAsk()
      return
    }

    const range = selection.getRangeAt(0)
    const rect = range.getBoundingClientRect()
    const host = root.getBoundingClientRect()
    setSelectionAsk({
      messageId,
      text,
      top: rect.bottom - host.top + root.scrollTop + 8,
      left: Math.min(
        Math.max(rect.left - host.left + root.scrollLeft, 8),
        Math.max(host.width - 120, 8),
      ),
    })
  }

  useEffect(() => {
    const onDocMouseDown = (event: globalThis.MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) {
        return
      }
      if (target.closest('[data-testid="quote-ask-button"]')) {
        return
      }
      if (messagesRef.current?.contains(target)) {
        return
      }
      clearSelectionAsk()
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [])

  const onMessagesMouseUp = () => {
    // Defer so selection is settled after mouseup.
    window.requestAnimationFrame(syncSelectionAsk)
  }

  const onAskThis = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.stopPropagation()
    if (!selectionAsk) {
      return
    }
    setComposerQuote({
      messageId: selectionAsk.messageId,
      text: selectionAsk.text,
    })
    clearSelectionAsk()
    window.getSelection()?.removeAllRanges()
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const content = draft.trim()
    if (!content || !onSend || sending) {
      return
    }
    const quote = composerQuote ?? undefined
    setDraft('')
    setComposerQuote(null)
    await onSend(content, quote)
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
        active={loading}
        label="加载中"
        data-testid="workspace-top-progress"
      />
      {error ? (
        <Alert className={styles.banner} data-testid="workspace-error">
          {error}
        </Alert>
      ) : null}

      <section className={styles.chat} aria-label="对话">
        <div
          ref={messagesRef}
          className={styles.messages}
          data-testid="workspace-messages"
          aria-live="polite"
          onMouseUp={onMessagesMouseUp}
        >
          {project?.messages.map((message) => {
            const quote = asMessageQuote(message.quote)
            return (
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
                  data-message-id={message.id}
                  data-testid={`message-${message.id}`}
                >
                  {quote ? (
                    <blockquote className={styles.quoteBlock} data-testid="message-quote">
                      {quote.text}
                    </blockquote>
                  ) : null}
                  <div
                    className={`${styles.bubbleBody} ${
                      message.role === 'user' ? styles.bubbleBodyPlain : ''
                    }`}
                  >
                    {message.role === 'assistant' ? (
                      <MarkdownContent content={message.content} />
                    ) : (
                      message.content
                    )}
                  </div>
                </div>
              </div>
            )
          })}

          {sending ? (
            <div className={`${styles.row} ${styles.rowAssistant}`}>
              <div
                className={`${styles.bubble} ${styles.bubbleAssistant} ${styles.bubblePending}`}
                data-testid="message-assistant-pending"
                aria-busy="true"
                aria-label="生成中"
              >
                <span className={styles.pendingSpinner} aria-hidden />
                <span className={styles.pendingLabel}>生成中…</span>
              </div>
            </div>
          ) : null}

          {selectionAsk ? (
            <button
              type="button"
              className={styles.quoteAsk}
              data-testid="quote-ask-button"
              style={{ top: selectionAsk.top, left: selectionAsk.left }}
              onMouseDown={(event) => event.preventDefault()}
              onClick={onAskThis}
            >
              追问这段
            </button>
          ) : null}
        </div>

        <form className={styles.composer} data-testid="workspace-composer" onSubmit={onSubmit}>
          {composerQuote ? (
            <div className={styles.quoteBar} data-testid="composer-quote-bar">
              <div className={styles.quoteBarText}>
                <span className={styles.quoteBarLabel}>引用</span>
                <span className={styles.quoteBarBody}>{composerQuote.text}</span>
              </div>
              <Button
                variant="ghost"
                data-testid="composer-quote-clear"
                onClick={() => setComposerQuote(null)}
              >
                清除
              </Button>
            </div>
          ) : null}
          <label className={styles.composerLabel} htmlFor="workspace-composer-input">
            继续描述
          </label>
          <Textarea
            id="workspace-composer-input"
            variant="boxed"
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
                <Alert className="text-xs" data-testid="workspace-send-error">
                  {sendError}
                </Alert>
              ) : null}
            </div>
            <Button type="submit" variant="primary" data-testid="workspace-send" disabled={!canSend}>
              {sending ? '发送中…' : '发送'}
            </Button>
          </div>
        </form>
      </section>

      <section className={styles.pane}>
        <Tabs
          aria-label="工作区页签"
          value={tab}
          onChange={(id) => setTab(id as TabId)}
          className="h-full"
          items={[
            {
              id: 'code',
              label: '代码',
              tabTestId: 'workspace-tab-code',
              panelTestId: 'workspace-code',
              panel: (
                <div className={styles.codeWrap} data-testid="workspace-code-files">
                  <ul className={styles.fileTree} aria-label="项目文件">
                    {files.map((file) => {
                      const selected = file.path === activeFile?.path
                      return (
                        <li key={file.path}>
                          <button
                            type="button"
                            className={`${styles.fileTreeItem} ${
                              selected ? styles.fileTreeItemActive : ''
                            }`}
                            data-testid={`workspace-file-${file.path}`}
                            aria-current={selected ? 'page' : undefined}
                            onClick={() => setActiveFilePath(file.path)}
                          >
                            {file.path}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                  <div className={styles.codeMain}>
                    {activeFile ? (
                      <div className={styles.codeHeader}>{activeFile.path}</div>
                    ) : null}
                    <pre className={styles.code}>
                      <code className={styles.codeBody}>{activeFile?.content ?? ''}</code>
                    </pre>
                  </div>
                </div>
              ),
            },
            {
              id: 'preview',
              label: '预览',
              tabTestId: 'workspace-tab-preview',
              panelTestId: 'workspace-preview-panel',
              panel: (
                <iframe
                  className={styles.preview}
                  data-testid="workspace-preview"
                  title="预览"
                  srcDoc={previewSrcDoc}
                  sandbox="allow-scripts allow-forms allow-same-origin"
                />
              ),
            },
          ]}
        />
      </section>
    </main>
  )
}

export { WorkspaceShell }
