// make check: README markers are single and ordered, the projects block matches ~/dev-personal/projects.json
// (run `make projects` when it drifts), and local image references exist.
import { existsSync, readFileSync } from 'node:fs'
import { README, ROOT, projectRows } from './block'
import { END, markerErrors, START } from './markers'

const readme = readFileSync(README, 'utf8')
const errors: string[] = []
const markerProblems = markerErrors(readme)
errors.push(...markerProblems)

if (markerProblems.length === 0) {
  try {
    const rows = projectRows()
    if (rows) {
      const actual = readme.slice(readme.indexOf(START) + START.length, readme.indexOf(END)).trim()
      if (actual !== rows.join('\n')) errors.push('projects block differs from ~/dev-personal/projects.json: run make projects')
    } else {
      console.log('no projects.json: projects block not compared')
    }
  } catch (e) {
    errors.push(`projects block not checked: ${(e as Error).message}`)
  }
}

const refs = [...readme.matchAll(/<img[^>]*\ssrc=(?:"([^"]+)"|'([^']+)'|([^\s"'>]+))/g)].map((m) => m[1] ?? m[2] ?? m[3])
refs.push(...[...readme.matchAll(/!\[[^\]]*\]\(\s*([^)\s]+)(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g)].map((m) => m[1]))
for (const r of refs) {
  if (/^(https?:)?\/\//.test(r)) continue
  if (!existsSync(`${ROOT}${r.replace(/^\.\//, '')}`)) errors.push(`missing local image ${r}`)
}
for (const m of readme.matchAll(/<img\b[^>]*>/g)) {
  if (!/\salt=(?:"[^"]*\S[^"]*"|'[^']*\S[^']*'|[^\s"'>]+)/.test(m[0])) errors.push(`img without alt: ${m[0].slice(0, 60)}`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('README ok')
