// 检查 docs/README.md 中引用的文件是否都存在
import { readFileSync, existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const rootDir = resolve(__dirname, '..')

const readmePath = resolve(__dirname, 'README.md')
if (!existsSync(readmePath)) {
  console.error('ERROR: docs/README.md not found')
  process.exit(1)
}

const content = readFileSync(readmePath, 'utf-8')
const linkPattern = /\[([^\]]+)\]\(([^)]+)\)/g
let errors = 0
let match

console.log('check-index: scanning docs/README.md for broken links...\n')

while ((match = linkPattern.exec(content)) !== null) {
  const [_, label, href] = match
  // 跳过外部链接
  if (href.startsWith('http://') || href.startsWith('https://')) continue

  const targetPath = resolve(dirname(readmePath), href)
  if (!existsSync(targetPath)) {
    console.log(`  MISSING  [${label}](${href}) -> ${targetPath}`)
    errors++
  } else {
    console.log(`  OK       [${label}](${href})`)
  }
}

if (errors > 0) {
  console.log(`\n${errors} broken link(s) found.`)
  process.exit(1)
} else {
  console.log('\nAll links valid.')
}
