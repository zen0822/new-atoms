import { config } from 'dotenv'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const serverRoot = resolve(fileURLToPath(new URL('.', import.meta.url)), '..')

config({ path: resolve(serverRoot, '.env') })
