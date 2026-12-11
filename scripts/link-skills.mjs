#!/usr/bin/env node
/**
 * Cross-platform (Windows / macOS / Linux) Skill symlink manager for zhedream/skills.
 *
 * Strategy (aligned with t3-team-hub):
 *   - POSIX: standard directory symlink ('dir')
 *   - Windows: prefer standard directory SymbolicLink ('dir'), which works without Admin
 *     when Developer Mode is enabled; fall back to 'junction' only on EPERM / EACCES.
 *
 * Usage:
 *   node scripts/link-skills.mjs                  # Link all skills into ~/.agents/skills
 *   node scripts/link-skills.mjs --status         # Show current link status
 *   node scripts/link-skills.mjs --force          # Replace existing copies or upgrade fallback junctions
 *   node scripts/link-skills.mjs --unlink         # Unlink only links pointing to this repo
 *   node scripts/link-skills.mjs --target <dir>   # Custom target skills directory
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, '..');
const SKILLS_SOURCE = path.join(REPO_ROOT, 'skills');

function normPathKey(p) {
  const resolved = path.resolve(p);
  return process.platform === 'win32' ? resolved.toLowerCase() : resolved;
}

function parseArgs(argv) {
  const opts = {
    targetRoot: path.join(os.homedir(), '.agents', 'skills'),
    statusOnly: false,
    forceReplace: false,
    unlink: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--status' || arg === '-s') {
      opts.statusOnly = true;
    } else if (arg === '--force' || arg === '-f') {
      opts.forceReplace = true;
    } else if (arg === '--unlink' || arg === '-u') {
      opts.unlink = true;
    } else if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--target' || arg === '-t') {
      const next = argv[i + 1];
      if (!next) {
        throw new Error(`Missing value for ${arg}`);
      }
      opts.targetRoot = path.resolve(next);
      i += 1;
    } else {
      throw new Error(`Unknown option: ${arg}`);
    }
  }
  return opts;
}

function printHelp() {
  console.log(`Usage: node scripts/link-skills.mjs [options]

Options:
  -s, --status          Show install/link status for all skills in this repo
  -f, --force           Replace existing real directories or recreate links (e.g. upgrade junction -> symlink)
  -u, --unlink          Remove only links that point to this repo (never deletes repo source)
  -t, --target <dir>    Target skills root directory (default: ~/.agents/skills)
  -h, --help            Show this help message`);
}

function listRepoSkills() {
  if (!fs.existsSync(SKILLS_SOURCE)) {
    throw new Error(`Skills source directory not found: ${SKILLS_SOURCE}`);
  }
  return fs
    .readdirSync(SKILLS_SOURCE, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(SKILLS_SOURCE, entry.name, 'SKILL.md')))
    .map((entry) => ({
      name: entry.name,
      src: path.join(SKILLS_SOURCE, entry.name),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function safeUnlinkOnly(targetPath) {
  // Unlinks ONLY the symlink/junction itself — NEVER deletes source directory contents.
  try {
    fs.unlinkSync(targetPath);
  } catch {
    fs.rmdirSync(targetPath);
  }
}

function createDirectoryLink(src, dst) {
  if (process.platform !== 'win32') {
    fs.symlinkSync(src, dst, 'dir');
    return { linkKind: 'symlink', warning: null };
  }
  try {
    fs.symlinkSync(src, dst, 'dir');
    return { linkKind: 'symlink', warning: null };
  } catch (err) {
    const code = err?.code;
    if (code !== 'EPERM' && code !== 'EACCES') {
      throw err;
    }
    fs.symlinkSync(src, dst, 'junction');
    return {
      linkKind: 'junction',
      warning:
        'Windows 未开启开发者模式且无管理员权限，已回退为 Junction；建议开启「开发者模式」后重跑 --force 升级为 SymbolicLink。',
    };
  }
}

function inspectTarget(dst, expectedSrc) {
  let lstat = null;
  try {
    lstat = fs.lstatSync(dst);
  } catch {
    return { state: 'missing', resolved: null };
  }

  if (lstat.isSymbolicLink()) {
    try {
      const resolved = fs.realpathSync(dst);
      const matches = normPathKey(resolved) === normPathKey(expectedSrc);
      return { state: matches ? 'linked' : 'linked_other', resolved };
    } catch {
      return { state: 'broken_link', resolved: fs.readlinkSync(dst) };
    }
  }

  return { state: 'dir_copy', resolved: null };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const skills = listRepoSkills();

  if (opts.statusOnly) {
    console.log(`Target root: ${opts.targetRoot}`);
    for (const s of skills) {
      const dst = path.join(opts.targetRoot, s.name);
      const info = inspectTarget(dst, s.src);
      const detail = info.resolved ? ` -> ${info.resolved}` : '';
      console.log(`${s.name.padEnd(28)} ${info.state.padEnd(13)}${detail}`);
    }
    return;
  }

  if (opts.unlink) {
    let removed = 0;
    for (const s of skills) {
      const dst = path.join(opts.targetRoot, s.name);
      const info = inspectTarget(dst, s.src);
      if (info.state === 'linked') {
        safeUnlinkOnly(dst);
        console.log(`[UNLINKED] ${s.name}`);
        removed += 1;
      } else if (info.state !== 'missing') {
        console.log(`[SKIP]     ${s.name} (${info.state}, not managed by this repo)`);
      }
    }
    console.log(`Done. Removed ${removed} link(s).`);
    return;
  }

  fs.mkdirSync(opts.targetRoot, { recursive: true });
  let fallbackWarned = false;

  for (const s of skills) {
    const dst = path.join(opts.targetRoot, s.name);
    const info = inspectTarget(dst, s.src);

    if (info.state === 'linked' && !opts.forceReplace) {
      console.log(`[OK]       ${s.name} -> ${s.src}`);
      continue;
    }

    if (info.state === 'linked' || info.state === 'linked_other' || info.state === 'broken_link') {
      safeUnlinkOnly(dst);
    } else if (info.state === 'dir_copy') {
      if (!opts.forceReplace) {
        console.warn(`[SKIP]     ${s.name} already exists as a real directory at ${dst} (use --force to replace)`);
        continue;
      }
      fs.rmSync(dst, { recursive: true, force: true });
    }

    const res = createDirectoryLink(s.src, dst);
    if (res.linkKind === 'junction') {
      console.warn(`[FALLBACK] ${s.name} (junction -> ${s.src})`);
      if (!fallbackWarned && res.warning) {
        console.warn(`           ${res.warning}`);
        fallbackWarned = true;
      }
    } else {
      console.log(`[LINKED]   ${s.name} (symlink -> ${s.src})`);
    }
  }
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
