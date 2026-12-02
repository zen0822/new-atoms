/** FE contract fixtures for exam quick prompts (e2e). Markers match server mock-content. */

export type ExamAppKind = 'counter' | 'game2048' | 'todo'

export const detectExamKind = (prompt: string): ExamAppKind => {
  const text = prompt.trim().toLowerCase()
  if (text.includes('2048') || text.includes('数字合并')) {
    return 'game2048'
  }
  if (
    text.includes('待办') ||
    text.includes('todo') ||
    text.includes('to-do') ||
    text.includes('任务清单')
  ) {
    return 'todo'
  }
  return 'counter'
}

export const examProjectIdForKind = (kind: ExamAppKind) => {
  if (kind === 'game2048') {
    return 'e2e-mock-2048'
  }
  if (kind === 'todo') {
    return 'e2e-mock-todo'
  }
  return 'e2e-mock-counter'
}

export const examKindFromProjectId = (id: string): ExamAppKind | null => {
  if (id === 'e2e-mock-2048') {
    return 'game2048'
  }
  if (id === 'e2e-mock-todo') {
    return 'todo'
  }
  if (id === 'e2e-mock-counter') {
    return 'counter'
  }
  return null
}

const counterHtml = `<!DOCTYPE html>
<html lang="zh-CN">
  <head><meta charset="utf-8" /><title>Atoms mock counter</title></head>
  <body data-app="counter">
    <main class="wrap"><h1>计数器</h1><button id="count" type="button">0</button></main>
  </body>
</html>
`

const counterCss = `body { margin: 0; background: #f4f6fb; color: #1a1d26; }
.wrap { min-height: 100vh; display: grid; place-content: center; gap: 12px; text-align: center; }
`

const counterJs = `const button = document.getElementById('count')
let n = 0
button?.addEventListener('click', () => { n += 1; button.textContent = String(n) })
`

const game2048Html = `<!DOCTYPE html>
<html lang="zh-CN">
  <head><meta charset="utf-8" /><title>Atoms mock 2048</title></head>
  <body data-app="2048">
    <main class="wrap">
      <header><h1>2048</h1><p id="score">分数：0</p></header>
      <div id="board" class="grid-2048" aria-label="2048 棋盘"></div>
    </main>
  </body>
</html>
`

const game2048Css = `body { margin: 0; background: #faf8ef; color: #776e65; }
.grid-2048 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
`

const game2048Js = `document.getElementById('board')?.setAttribute('data-ready', '1')
`

const todoHtml = `<!DOCTYPE html>
<html lang="zh-CN">
  <head><meta charset="utf-8" /><title>Atoms mock todo</title></head>
  <body data-app="todo">
    <main class="wrap todo-app"><h1>待办清单</h1>
      <form id="todo-form"><input id="todo-input" type="text" /><button type="submit">添加</button></form>
      <ul id="todo-list"></ul>
    </main>
  </body>
</html>
`

const todoCss = `body { margin: 0; background: #f7f8fc; color: #1f2430; }
.wrap { max-width: 480px; margin: 32px auto; padding: 0 16px; text-align: left; }
form input { flex: 1; }
ul { list-style: none; margin: 0; padding: 0; }
li { display: flex; align-items: center; justify-content: flex-start; gap: 8px; text-align: left; }
li input[type="checkbox"] { flex: none; width: 16px; height: 16px; margin: 0; }
li button { margin-left: auto; }
`

const todoJs = `document.getElementById('todo-form')?.addEventListener('submit', (e) => e.preventDefault())
`

const assistantForKind = (kind: ExamAppKind) => {
  if (kind === 'game2048') {
    return '已根据你的描述生成可预览的 2048 游戏（index.html / styles.css / app.js）。'
  }
  if (kind === 'todo') {
    return '已根据你的描述生成可预览的待办清单（index.html / styles.css / app.js）。'
  }
  return '已根据你的描述生成一个可预览的计数器页面（index.html / styles.css / app.js）。'
}

export const filesForExamKind = (kind: ExamAppKind) => {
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

export const buildExamProject = (prompt: string, id?: string) => {
  const kind = detectExamKind(prompt)
  const projectId = id ?? examProjectIdForKind(kind)
  return {
    id: projectId,
    createdAt: new Date(0).toISOString(),
    messages: [
      {
        id: `${projectId}-user`,
        role: 'user' as const,
        content: prompt,
        quote: null,
      },
      {
        id: `${projectId}-assistant`,
        role: 'assistant' as const,
        content: assistantForKind(kind),
        quote: null,
      },
    ],
    files: filesForExamKind(kind),
  }
}
