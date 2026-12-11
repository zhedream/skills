#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const docsDir = import.meta.dirname
const readmePath = join(docsDir, 'README.md')

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
}

function log(color, ...args) {
  console.log(color + args.join(' ') + colors.reset)
}

function toPosix(p) {
  return p.split(sep).join('/')
}

/** 递归获取目录下所有 .md 文件（相对 docsDir 的 posix 路径） */
function getAllMarkdownFiles(dir) {
  const files = []
  const items = readdirSync(dir)
  for (const item of items) {
    const fullPath = join(dir, item)
    const stat = statSync(fullPath)
    if (stat.isDirectory()) {
      if (['node_modules', '.git', 'dist'].includes(item)) continue
      files.push(...getAllMarkdownFiles(fullPath))
    } else if (item.endsWith('.md')) {
      files.push(toPosix(relative(docsDir, fullPath)))
    }
  }
  return files
}

/** 从 README.md 中提取所有本地文档链接 */
function extractLinksFromReadme(path) {
  const content = readFileSync(path, 'utf-8')
  const links = []
  const re = /\[([^\]]+)\]\(([^)]+)\)/g
  let match
  while ((match = re.exec(content)) !== null) {
    const [, text, href] = match
    if (href.endsWith('.md') && !href.startsWith('http') && !href.startsWith('#')) {
      links.push({ text, path: href })
    }
  }
  return links
}

/** 主检查函数 */
function checkDocIndex() {
  log(colors.cyan, '\n📚 开始检查文档索引...\n')

  // 1. 收集 docs/ 下所有 .md 文件（排除 README.md 自身）
  const allFiles = getAllMarkdownFiles(docsDir)
    .filter((f) => f !== 'README.md')
    .sort()

  // 2. 提取 README.md 中索引的本地文档，归一化为相对 docs/ 的路径
  const links = extractLinksFromReadme(readmePath)
  const indexedPaths = new Set(
    links
      .filter((l) => !l.path.startsWith('../'))
      .map((l) => l.path.replace(/^\.\//, '')),
  )

  log(colors.blue, `✓ 发现 ${allFiles.length} 个文档文件`)
  log(colors.blue, `✓ README.md 中索引了 ${links.length} 个本地文档\n`)

  // 3. 检查未注册的文档
  log(colors.cyan, '🔍 检查未注册的文档:')
  const unindexed = allFiles.filter((file) => !indexedPaths.has(file))

  if (unindexed.length === 0) {
    log(colors.green, '  ✓ 所有文档都已注册')
  } else {
    log(colors.yellow, `  ⚠ 发现 ${unindexed.length} 个未注册的文档:`)
    for (const f of unindexed) log(colors.yellow, `    - ${f}`)
  }

  // 4. 检查无效的索引（指向不存在的文件）
  log(colors.cyan, '\n🔍 检查无效的索引:')
  const invalid = []
  for (const link of links) {
    if (!existsSync(join(docsDir, link.path))) {
      invalid.push(link)
    }
  }

  if (invalid.length === 0) {
    log(colors.green, '  ✓ 所有索引都有效')
  } else {
    log(colors.red, `  ✗ 发现 ${invalid.length} 个无效索引:`)
    for (const l of invalid) log(colors.red, `    - [${l.text}](${l.path})`)
  }

  // 5. 总结
  log(colors.cyan, '\n📊 检查结果:')
  const unreg = unindexed.length
  const inv = invalid.length
  log(unreg > 0 ? colors.yellow : colors.green, `  未注册: ${unreg}`)
  log(inv > 0 ? colors.red : colors.green, `  无效索引: ${inv}`)

  if (unreg > 0 || inv > 0) {
    log(colors.yellow, '\n⚠️  发现问题，请检查上述输出')
    process.exit(1)
  } else {
    log(colors.green, '\n✅ 文档索引检查通过!')
    process.exit(0)
  }
}

checkDocIndex()
