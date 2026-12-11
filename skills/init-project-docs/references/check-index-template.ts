#!/usr/bin/env node
/**
 * 文档索引检查脚本
 *
 * 功能:
 * 1. 检查 docs/ + src/ 下的所有 .md 文件是否在 docs/README.md 中注册
 * 2. 检查 docs/README.md 中索引的文档路径是否有效
 *
 * 使用: node docs/check-index.ts
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const __dirname = import.meta.dirname
const docsDir = __dirname
const srcDir = join(docsDir, '..', 'src')
const repoDir = join(docsDir, '..')
const readmePath = join(docsDir, 'README.md')

const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
}

function log(color: string, ...args: string[]): void {
  console.log(color + args.join(' ') + colors.reset)
}

interface DocLink {
  text: string
  path: string
}

/** 递归获取目录下所有 .md 文件 */
function getAllMarkdownFiles(dir: string, baseDir: string = dir): string[] {
  const files: string[] = []
  try {
    const items = readdirSync(dir)
    for (const item of items) {
      const fullPath = join(dir, item)
      const stat = statSync(fullPath)
      if (stat.isDirectory()) {
        if (['node_modules', '.git', 'dist', '.workbuddy'].includes(item)) continue
        files.push(...getAllMarkdownFiles(fullPath, baseDir))
      } else if (item.endsWith('.md')) {
        files.push(relative(baseDir, fullPath).replaceAll('\\', '/'))
      }
    }
  } catch {
    /* 目录不存在则静默跳过 */
  }
  return files
}

/** 从 README.md 中提取所有文档链接 */
function extractLinksFromReadme(path: string): DocLink[] {
  const content = readFileSync(path, 'utf-8')
  const links: DocLink[] = []
  const re = /\[([^\]]+)\]\(([^)]+)\)/g
  let match: RegExpExecArray | null
  while ((match = re.exec(content)) !== null) {
    const [, text, href] = match
    if (href.endsWith('.md') && !href.startsWith('http') && !href.startsWith('#')) {
      links.push({ text, path: href })
    }
  }
  return links
}

/** 将 docs/README.md 中的链接路径转换为仓库相对路径 */
function linkToRepoRelative(linkPath: string): string {
  return relative(repoDir, join(docsDir, linkPath)).replaceAll('\\', '/')
}

/** 主检查函数 */
function checkDocIndex(): void {
  log(colors.cyan, '\n📚 开始检查文档索引...\n')

  // 1. 收集所有 .md 文件（docs/ + src/）
  const docsFiles = getAllMarkdownFiles(docsDir)
    .filter((f) => f !== 'README.md')
    .map((f) => join(docsDir, f))
  const srcFiles = getAllMarkdownFiles(srcDir).map((f) => join(srcDir, f))
  const allFiles = [...docsFiles, ...srcFiles]
    .map((f) => relative(repoDir, f).replace(/\\/g, '/'))
    .sort()

  // 2. 提取 README.md 中索引的文档
  const links = extractLinksFromReadme(readmePath)
  const indexedPaths = links.map((l) => linkToRepoRelative(l.path))

  log(colors.blue, `✓ 发现 ${allFiles.length} 个文档文件（docs/: ${docsFiles.length}, src/: ${srcFiles.length}）`)
  log(colors.blue, `✓ README.md 中索引了 ${links.length} 个文档\n`)

  // 3. 检查未注册的文档
  log(colors.cyan, '🔍 检查未注册的文档:')
  const unindexed = allFiles.filter((file) => {
    const normalized = file.replace(/\\/g, '/')
    return !indexedPaths.some(
      (indexed) => indexed.includes(normalized) || normalized.includes(indexed),
    )
  })

  if (unindexed.length === 0) {
    log(colors.green, '  ✓ 所有文档都已注册')
  } else {
    log(colors.yellow, `  ⚠ 发现 ${unindexed.length} 个未注册的文档:`)
    for (const f of unindexed) log(colors.yellow, `    - ${f}`)
  }

  // 4. 检查无效的索引
  log(colors.cyan, '\n🔍 检查无效的索引:')
  const invalid: DocLink[] = []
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
