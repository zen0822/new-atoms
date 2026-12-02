type ProjectFile = {
  path: string
  content: string
}

/** Compose multi-file project into a single srcDoc for iframe preview. */
const buildPreviewSrcDoc = (files: ProjectFile[]): string => {
  const html =
    files.find((file) => file.path === 'index.html')?.content ??
    files.find((file) => file.path.endsWith('.html'))?.content ??
    ''
  const css = files.find((file) => file.path === 'styles.css')?.content ?? ''
  const js = files.find((file) => file.path === 'app.js')?.content ?? ''

  if (!css && !js) {
    return html
  }

  let next = html
  if (css) {
    const styleTag = `<style>\n${css}\n</style>`
    next = next.includes('</head>')
      ? next.replace('</head>', `${styleTag}\n</head>`)
      : `${styleTag}\n${next}`
  }
  if (js) {
    const scriptTag = `<script>\n${js}\n</script>`
    next = next.includes('</body>')
      ? next.replace('</body>', `${scriptTag}\n</body>`)
      : `${next}\n${scriptTag}`
  }
  return next
}

export { buildPreviewSrcDoc }
export type { ProjectFile }
