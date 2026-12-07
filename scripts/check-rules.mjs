import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = join(ROOT, 'src')

function walk(dir) {
  const files = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const stat = statSync(full)
    if (stat.isDirectory()) {
      files.push(...walk(full))
    } else if (/\.(ts|tsx|css)$/.test(entry)) {
      files.push(full)
    }
  }
  return files
}

const files = walk(SRC_DIR)
const failures = []

for (const file of files) {
  const rel = relative(ROOT, file).replace(/\\/g, '/')
  const content = readFileSync(file, 'utf8')
  const isTokensCss = rel === 'src/styles/tokens.css'
  const isClientFile = rel.endsWith('.client.tsx')

  if (/<Image[^>]*\bpriority\b/.test(content)) {
    failures.push(`${rel}: forbidden deprecated "priority" prop on <Image> (use preload)`)
  }
  if (!isTokensCss && /\b[a-z-]+-\[#[0-9A-Fa-f]{3,8}\]/.test(content)) {
    failures.push(`${rel}: arbitrary hex color utility outside tokens.css`)
  }
  if (!isTokensCss && /#[0-9A-Fa-f]{3,6}\b/.test(content) && !rel.endsWith('opengraph-image.tsx') && !rel.endsWith('site.ts') && !rel.endsWith('fabric-explorer/data.ts')) {
    // Allow CSS/OG hex only if strictly guarded; flag raw hex in UI components
    if (rel.endsWith('.tsx') || rel.endsWith('.css')) {
      failures.push(`${rel}: raw hex color found outside tokens.css`)
    }
  }
  if (/\bz-\[/.test(content)) {
    failures.push(`${rel}: arbitrary z-[...] class forbidden (use semantic z-* utilities)`)
  }
  if (isClientFile && /\bmotion\.\w+/.test(content)) {
    failures.push(`${rel}: motion.* used inside *.client.tsx (must use m.* under LazyMotion strict)`)
  }
  if (/<[a-z][a-z0-9]*\s[^>]*\btitle=/.test(content)) {
    failures.push(`${rel}: native HTML title="" attribute forbidden (use Tooltip)`)
  }
  if (/\b(?:window\.)?(?:alert|confirm)\s*\(/.test(content)) {
    failures.push(`${rel}: window.alert/confirm forbidden`)
  }
  if (/<select[\s>]/.test(content)) {
    failures.push(`${rel}: native <select> forbidden (use Base UI Select wrapper)`)
  }
}

if (failures.length > 0) {
  console.error('SOVA rule check failed:\n' + failures.map((f) => ` - ${f}`).join('\n'))
  process.exit(1)
}

console.log(`SOVA rule check passed across ${files.length} files.`)
