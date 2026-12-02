export type MockAppKind = 'counter' | 'game2048' | 'todo'
export type MockIntent = 'create' | 'style' | 'fix' | 'quote'
export type MockStyleTheme = 'dark' | 'green'

export type MockFile = { path: string; content: string }

/** 笔试原称（整词优先匹配） */
export const EXAM_2048 = ['2048请求', '2048 请求'] as const
export const EXAM_TODO = ['待办任务请求', '待办任务'] as const
export const EXAM_FIX = ['一次修复反馈', '一次修复', '修复反馈'] as const
export const EXAM_STYLE_GREEN = [
  '背景色改成绿色',
  '背景改成绿色',
  '改成绿色背景',
  '绿色背景',
  '把背景改成绿色',
] as const
export const EXAM_STYLE_DARK = [
  '深色',
  '暗色',
  'dark',
  '样式修改',
  '换个深色主题',
  '改成深色风格',
] as const

const includesAny = (text: string, needles: readonly string[]) =>
  needles.some((needle) => text.includes(needle))

const normalizePrompt = (value: string) => value.trim().toLowerCase()

export const detectAppKindFromPrompt = (prompt: string): MockAppKind => {
  const text = normalizePrompt(prompt)
  if (
    includesAny(text, EXAM_2048.map((item) => item.toLowerCase())) ||
    text.includes('2048') ||
    text.includes('create a 2048') ||
    text.includes('数字合并')
  ) {
    return 'game2048'
  }
  if (
    includesAny(text, EXAM_TODO.map((item) => item.toLowerCase())) ||
    text.includes('待办') ||
    text.includes('任务清单') ||
    text.includes('todo') ||
    text.includes('to-do') ||
    text.includes('task list')
  ) {
    return 'todo'
  }
  return 'counter'
}

export const detectAppKindFromFiles = (files: MockFile[]): MockAppKind => {
  const blob = files.map((file) => file.content).join('\n')
  if (blob.includes('data-app="2048"') || blob.includes('grid-2048')) {
    return 'game2048'
  }
  if (blob.includes('data-app="todo"') || blob.includes('todo-app')) {
    return 'todo'
  }
  return 'counter'
}

export const detectIntent = (prompt: string): MockIntent => {
  const text = normalizePrompt(prompt)
  if (
    includesAny(text, EXAM_FIX.map((item) => item.toLowerCase())) ||
    text.includes('修复') ||
    text.includes('修一下') ||
    text.includes('改一下') ||
    text.includes('点了没反应') ||
    text.includes('不好用') ||
    text.includes('报错') ||
    text.includes('fix') ||
    text.includes('repair') ||
    text.includes("doesn't work") ||
    text.includes('broken') ||
    text.includes('one-shot fix')
  ) {
    return 'fix'
  }
  if (
    includesAny(text, EXAM_STYLE_GREEN.map((item) => item.toLowerCase())) ||
    includesAny(text, EXAM_STYLE_DARK.map((item) => item.toLowerCase()))
  ) {
    return 'style'
  }
  return 'create'
}

/** 绿色背景须整句命中；「把按钮改成绿色」不走样式。 */
export const detectStyleTheme = (prompt: string): MockStyleTheme => {
  const text = normalizePrompt(prompt)
  if (includesAny(text, EXAM_STYLE_GREEN.map((item) => item.toLowerCase()))) {
    return 'green'
  }
  return 'dark'
}

const counterHtml = `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Atoms mock counter</title>
  </head>
  <body data-app="counter">
    <main class="wrap">
      <h1>计数器</h1>
      <button id="count" type="button">0</button>
    </main>
  </body>
</html>
`

const counterCss = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f4f6fb;
  color: #1a1d26;
}
.wrap {
  min-height: 100vh;
  display: grid;
  place-content: center;
  gap: 12px;
  text-align: center;
}
button {
  font-size: 24px;
  padding: 12px 20px;
  border-radius: 10px;
  border: 1px solid #c9d0e0;
  background: #fff;
  cursor: pointer;
}
`

const counterJs = `const button = document.getElementById('count')
let n = 0
button?.addEventListener('click', () => {
  n += 1
  button.textContent = String(n)
})
`

const game2048Html = `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Atoms mock 2048</title>
  </head>
  <body data-app="2048">
    <main class="wrap">
      <header>
        <h1>2048</h1>
        <p id="score">分数：0</p>
      </header>
      <div id="board" class="grid-2048" aria-label="2048 棋盘"></div>
      <p class="hint">方向键移动</p>
    </main>
  </body>
</html>
`

const game2048Css = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #faf8ef;
  color: #776e65;
}
.wrap {
  max-width: 420px;
  margin: 24px auto;
  padding: 0 12px;
}
header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}
.grid-2048 {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  background: #bbada0;
  padding: 8px;
  border-radius: 8px;
}
.cell {
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  background: #cdc1b4;
  border-radius: 6px;
  font-size: 22px;
  font-weight: 700;
}
.cell[data-v="2"] { background: #eee4da; }
.cell[data-v="4"] { background: #ede0c8; }
.cell[data-v="8"] { background: #f2b179; color: #f9f6f2; }
.hint { color: #8f7a66; font-size: 13px; }
`

const game2048Js = `const size = 4
let score = 0
let board = Array.from({ length: size }, () => Array(size).fill(0))
const boardEl = document.getElementById('board')
const scoreEl = document.getElementById('score')

const spawn = () => {
  const empty = []
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!board[r][c]) empty.push([r, c])
    }
  }
  if (!empty.length) return
  const [r, c] = empty[Math.floor(Math.random() * empty.length)]
  board[r][c] = Math.random() < 0.9 ? 2 : 4
}

const render = () => {
  if (!boardEl || !scoreEl) return
  boardEl.innerHTML = ''
  scoreEl.textContent = '分数：' + score
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const v = board[r][c]
      const cell = document.createElement('div')
      cell.className = 'cell'
      if (v) {
        cell.dataset.v = String(v)
        cell.textContent = String(v)
      }
      boardEl.appendChild(cell)
    }
  }
}

const slide = (row) => {
  const nums = row.filter(Boolean)
  for (let i = 0; i < nums.length - 1; i += 1) {
    if (nums[i] === nums[i + 1]) {
      nums[i] *= 2
      score += nums[i]
      nums.splice(i + 1, 1)
    }
  }
  while (nums.length < size) nums.push(0)
  return nums
}

const move = (dir) => {
  const prev = JSON.stringify(board)
  if (dir === 'left' || dir === 'right') {
    board = board.map((row) => {
      const next = dir === 'left' ? slide(row) : slide([...row].reverse()).reverse()
      return next
    })
  } else {
    for (let c = 0; c < size; c += 1) {
      const col = board.map((row) => row[c])
      const next = dir === 'up' ? slide(col) : slide([...col].reverse()).reverse()
      for (let r = 0; r < size; r += 1) board[r][c] = next[r]
    }
  }
  if (JSON.stringify(board) !== prev) {
    spawn()
    render()
  }
}

document.addEventListener('keydown', (event) => {
  const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }
  const dir = map[event.key]
  if (!dir) return
  event.preventDefault()
  move(dir)
})

spawn()
spawn()
render()
`

const todoHtml = `<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <title>Atoms mock todo</title>
  </head>
  <body data-app="todo">
    <main class="wrap todo-app">
      <h1>待办清单</h1>
      <form id="todo-form">
        <input id="todo-input" type="text" placeholder="添加任务…" autocomplete="off" />
        <button type="submit">添加</button>
      </form>
      <ul id="todo-list"></ul>
    </main>
  </body>
</html>
`

const todoCss = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f7f8fc;
  color: #1f2430;
}
.wrap {
  max-width: 480px;
  margin: 32px auto;
  padding: 0 16px;
  text-align: left;
}
form {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
form input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid #d0d5e2;
  border-radius: 8px;
}
button {
  padding: 10px 14px;
  border: 0;
  border-radius: 8px;
  background: #5b6cff;
  color: #fff;
  cursor: pointer;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
li {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 8px;
  padding: 10px 0;
  border-bottom: 1px solid #e6e9f2;
  text-align: left;
}
li input[type="checkbox"] {
  flex: none;
  width: 16px;
  height: 16px;
  margin: 0;
  padding: 0;
  border: 0;
  accent-color: #5b6cff;
}
li span {
  flex: 0 1 auto;
  text-align: left;
}
li button {
  margin-left: auto;
}
li.done span {
  text-decoration: line-through;
  color: #8b909c;
}
`

const todoJs = `const form = document.getElementById('todo-form')
const input = document.getElementById('todo-input')
const list = document.getElementById('todo-list')
const tasks = []

const render = () => {
  if (!list) return
  list.innerHTML = ''
  tasks.forEach((task, index) => {
    const li = document.createElement('li')
    if (task.done) li.className = 'done'
    const check = document.createElement('input')
    check.type = 'checkbox'
    check.checked = task.done
    check.addEventListener('change', () => {
      tasks[index].done = check.checked
      render()
    })
    const span = document.createElement('span')
    span.textContent = task.text
    const remove = document.createElement('button')
    remove.type = 'button'
    remove.textContent = '删除'
    remove.addEventListener('click', () => {
      tasks.splice(index, 1)
      render()
    })
    li.append(check, span, remove)
    list.appendChild(li)
  })
}

form?.addEventListener('submit', (event) => {
  event.preventDefault()
  const text = input?.value.trim()
  if (!text) return
  tasks.push({ text, done: false })
  if (input) input.value = ''
  render()
})
`

const filesForKind = (kind: MockAppKind): MockFile[] => {
  if (kind === 'game2048') {
    return [
      { path: 'index.html', content: game2048Html },
      { path: 'styles.css', content: game2048Css },
      { path: 'app.js', content: game2048Js },
    ]
  }
  if (kind === 'todo') {
    return [
      { path: 'index.html', content: todoHtml },
      { path: 'styles.css', content: todoCss },
      { path: 'app.js', content: todoJs },
    ]
  }
  return [
    { path: 'index.html', content: counterHtml },
    { path: 'styles.css', content: counterCss },
    { path: 'app.js', content: counterJs },
  ]
}

const assistantForKind = (kind: MockAppKind) => {
  if (kind === 'game2048') {
    return '已根据你的描述生成可预览的 2048 游戏（index.html / styles.css / app.js）。'
  }
  if (kind === 'todo') {
    return '已根据你的描述生成可预览的待办清单（index.html / styles.css / app.js）。'
  }
  return '已根据你的描述生成一个可预览的计数器页面（index.html / styles.css / app.js）。'
}

const applyBodyBackground = (
  files: MockFile[],
  theme: MockStyleTheme,
): MockFile[] =>
  files.map((file) => {
    if (file.path !== 'styles.css') {
      return file
    }
    const withoutBodyBg = file.content.replace(/body\s*\{[\s\S]*?\}\n?/, '')
    const body =
      theme === 'green'
        ? `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #dcfce7;
  color: #14532d;
}
`
        : `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0b0c0f;
  color: #e8eaef;
}
`
    return {
      path: file.path,
      content: `${body}${withoutBodyBg}`,
    }
  })

const applyFix = (kind: MockAppKind, files: MockFile[]): MockFile[] => {
  const base = files.length ? files : filesForKind(kind)
  return base.map((file) => {
    if (file.path === 'index.html') {
      if (file.content.includes('data-fixed="1"')) {
        return file
      }
      return {
        path: file.path,
        content: file.content.replace(
          /<main([^>]*)>/,
          '<main$1><p data-fixed="1" class="fix-banner">已根据一次修复反馈更新</p>',
        ),
      }
    }
    if (file.path === 'styles.css' && !file.content.includes('.fix-banner')) {
      return {
        path: file.path,
        content: `${file.content}
.fix-banner {
  margin: 0 0 12px;
  padding: 8px 10px;
  border-radius: 8px;
  background: rgba(124, 147, 255, 0.18);
  color: inherit;
  font-size: 13px;
}
`,
      }
    }
    return file
  })
}

const escapeHtml = (value: string) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const lastUserContent = (body: unknown): string => {
  const messages = (body as { messages?: Array<{ role?: string; content?: unknown }> }).messages
  if (!Array.isArray(messages)) {
    return ''
  }
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index]
    if (message?.role === 'user' && typeof message.content === 'string') {
      return message.content
    }
  }
  return ''
}

const instructionFromBody = (body: unknown): string => {
  const instruction = (body as { instruction?: unknown }).instruction
  if (typeof instruction === 'string' && instruction.trim()) {
    return instruction
  }
  return lastUserContent(body)
}

const filesFromBody = (body: unknown): MockFile[] => {
  const files = (body as { files?: unknown }).files
  if (!Array.isArray(files)) {
    return []
  }
  return files.flatMap((file) => {
    const path = (file as { path?: unknown }).path
    const content = (file as { content?: unknown }).content
    if (typeof path !== 'string' || typeof content !== 'string') {
      return []
    }
    return [{ path, content }]
  })
}

/** Quote text from files `quote.text`, or from chat user content `引用：\\n…\\n\\n`. */
export const extractQuoteText = (body: unknown): string => {
  const quoteText = (body as { quote?: { text?: unknown } }).quote?.text
  if (typeof quoteText === 'string' && quoteText.trim()) {
    return quoteText.trim()
  }

  const content = lastUserContent(body)
  const matched = content.match(/^引用：\n([\s\S]*?)\n\n/)
  return matched?.[1]?.trim() ?? ''
}

export const quoteAssistantContent = (quoteText: string) =>
  `已按你引用的原文更新了页面：「${quoteText}」。`

export const buildMockBundle = (input: {
  prompt: string
  existingFiles?: MockFile[]
  quoteText?: string
}): { assistantContent: string; files: MockFile[] } => {
  const prompt = input.prompt
  const existing = input.existingFiles ?? []
  const intent = input.quoteText ? 'quote' : detectIntent(prompt)
  const kindFromPrompt = detectAppKindFromPrompt(prompt)
  const kindFromFiles = detectAppKindFromFiles(existing)
  const kind =
    intent === 'fix' || intent === 'style' || intent === 'quote'
      ? existing.length
        ? kindFromFiles
        : kindFromPrompt
      : kindFromPrompt

  if (intent === 'quote' && input.quoteText) {
    const base = existing.length ? existing : filesForKind(kind)
    const files = base.map((file) => {
      if (file.path !== 'index.html') {
        return file
      }
      if (file.content.includes('data-quote="1"')) {
        return file
      }
      return {
        path: file.path,
        content: file.content.replace(
          /<main([^>]*)>/,
          `<main$1><p data-quote="1" class="fix-banner">引用原文：${escapeHtml(input.quoteText!)}</p>`,
        ),
      }
    })
    return { assistantContent: quoteAssistantContent(input.quoteText), files }
  }

  if (intent === 'style') {
    const base = existing.length ? existing : filesForKind(kind)
    const theme = detectStyleTheme(prompt)
    if (theme === 'green') {
      return {
        assistantContent: '已将背景改为绿色（#dcfce7）。',
        files: applyBodyBackground(base, 'green'),
      }
    }
    return {
      assistantContent: '已将背景改为深色（#0b0c0f）。',
      files: applyBodyBackground(base, 'dark'),
    }
  }

  if (intent === 'fix') {
    const base = existing.length ? existing : filesForKind(kind)
    return {
      assistantContent: '已根据一次修复反馈更新了页面。',
      files: applyFix(kind, base),
    }
  }

  return {
    assistantContent: assistantForKind(kind),
    files: filesForKind(kind),
  }
}

export const MOCK_ASSISTANT_CONTENT = assistantForKind('counter')
export const MOCK_FILES = filesForKind('counter')
export const MOCK_INDEX_HTML =
  MOCK_FILES.find((file) => file.path === 'index.html')?.content ?? counterHtml

export const mockChatCompletionsBody = {
  id: 'chatcmpl-mock',
  object: 'chat.completion',
  choices: [
    {
      index: 0,
      message: {
        role: 'assistant',
        content: MOCK_ASSISTANT_CONTENT,
      },
      finish_reason: 'stop',
    },
  ],
}

export const mockFilesBody = {
  files: MOCK_FILES,
}

export const chatCompletionsBodyFor = (request: unknown) => {
  const quoteText = extractQuoteText(request)
  const prompt = instructionFromBody(request) || lastUserContent(request)
  const { assistantContent } = buildMockBundle({
    prompt,
    existingFiles: filesFromBody(request),
    quoteText: quoteText || undefined,
  })
  return {
    ...mockChatCompletionsBody,
    choices: [
      {
        index: 0,
        message: {
          role: 'assistant',
          content: assistantContent,
        },
        finish_reason: 'stop',
      },
    ],
  }
}

export const filesBodyFor = (request: unknown) => {
  const quoteText = extractQuoteText(request)
  const prompt = instructionFromBody(request) || lastUserContent(request)
  const { files } = buildMockBundle({
    prompt,
    existingFiles: filesFromBody(request),
    quoteText: quoteText || undefined,
  })
  return { files }
}
