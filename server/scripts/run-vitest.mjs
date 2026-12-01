import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const vitestCli = require.resolve('vitest/vitest.mjs')
const filters = process.argv.slice(2).filter((arg) => arg !== '--')

const child = spawn(process.execPath, [vitestCli, 'run', ...filters], {
  stdio: 'inherit',
})

child.on('exit', (code) => {
  process.exit(code ?? 1)
})
