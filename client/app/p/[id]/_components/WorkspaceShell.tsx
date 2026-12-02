'use client'

import { Alert, Button, Tabs, Textarea, TopProgress } from '@atoms/components'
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

import styles from './workspace.module.css'

type TabId = 'code' | 'preview'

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

const htmlFile = (project: Project | null) =>
  project?.files.find((file) => file.path === 'index.html') ??
  project?.files.find((file) => file.path.endsWith('.html'))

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
  const messagesRef = useRef<HTMLDivElement>(null)
  const file = useMemo(() => htmlFile(project), [project])
  const canSend = Boolean(onSend) && draft.trim().length > 0 && !sending && Boolean(project)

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
    await onSend(content, quote)
    setDraft('')
    setComposerQuote(null)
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
                  <div className={styles.bubbleBody}>{message.content}</div>
                </div>
              </div>
            )
          })}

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
                <div className={styles.codeWrap}>
                  {file ? <div className={styles.codeHeader}>{file.path}</div> : null}
                  <pre className={styles.code}>
                    <code className={styles.codeBody}>{file?.content ?? ''}</code>
                  </pre>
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
                  srcDoc={file?.content ?? ''}
                  sandbox="allow-scripts"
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
