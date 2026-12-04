// Regenerates the projects block in README.md from ~/dev-personal/projects.json.
// No file, no change. Only the projects in SHOW are listed (tradingje dashboard is private).
// Refuses to write unless README.md has exactly one start and one end marker, in order.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'

interface Project {
  name: string
  status: string
  summary?: string
  public_repo?: string | null
  urls?: { prod?: string | null }
}

const START = '<!-- projects:start -->'
const END = '<!-- projects:end -->'
const SHOW = ['inviteje', 'resumeje', 'travelje', 'portfolio']

function fail(msg: string): never {
  console.error(`projects: ${msg}; README.md not changed`)
  process.exit(1)
}

const count = (s: string, needle: string) => s.split(needle).length - 1

const src = `${homedir()}/dev-personal/projects.json`
if (!existsSync(src)) {
  console.log(`no ${src}; README projects block left as is`)
  process.exit(0)
}
const data = JSON.parse(readFileSync(src, 'utf8'))
const list: unknown = Array.isArray(data) ? data : data?.projects
if (!Array.isArray(list)) fail('projects.json has no project list')

const isProject = (p: unknown): p is Project =>
  typeof p === 'object' && p !== null && typeof (p as Project).name === 'string' && typeof (p as Project).status === 'string'

const rows = list
  .filter(isProject)
  .filter((p) => SHOW.includes(p.name) && p.status === 'live' && typeof p.urls?.prod === 'string' && p.urls.prod)
  .map((p) => {
    const prod = p.urls?.prod as string
    const repo = p.public_repo ? ` · [source](https://github.com/${p.public_repo})` : ''
    // drop a trailing "(internal note)" from the registry summary
    const desc = p.summary?.replace(/\s*\([^)]*\)\s*$/, '').trim()
    return `- **${p.name}** — ${desc ? `${desc}. ` : ''}[${prod.replace('https://', '')}](${prod})${repo}`
  })
if (rows.length === 0) fail('no live projects to list')

const readme = readFileSync('README.md', 'utf8')
if (count(readme, START) !== 1 || count(readme, END) !== 1) {
  fail(`need exactly one ${START} and one ${END} in README.md`)
}
const a = readme.indexOf(START)
const b = readme.indexOf(END)
if (a > b) fail('end marker comes before start marker')

const out = `${readme.slice(0, a)}${START}\n${rows.join('\n')}\n${END}${readme.slice(b + END.length)}`
writeFileSync('README.md', out)
console.log(`${rows.length} projects written`)
