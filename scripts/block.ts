// The README projects block, built from ~/dev-personal/projects.json. Shared by projects.ts (writes it) and check.ts (compares it).
// Only the projects in SHOW are listed (tradingje dashboard is private).
import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

/** The repo root, whatever directory the script is started from (README.md and images are resolved against it). */
export const ROOT = fileURLToPath(new URL('..', import.meta.url))
export const README = `${ROOT}README.md`
export const SOURCE = `${homedir()}/dev-personal/projects.json`

interface Project {
  name: string
  status: string
  summary?: string
  public_repo?: string | null
  urls?: { prod?: string | null }
}

const SHOW = ['inviteje', 'resumeje', 'travelje', 'portfolio']

const isProject = (p: unknown): p is Project =>
  typeof p === 'object' && p !== null && typeof (p as Project).name === 'string' && typeof (p as Project).status === 'string'

/** The block's lines, null when the registry file is missing, throws when it is unusable. */
export function projectRows(): string[] | null {
  if (!existsSync(SOURCE)) return null
  const data = JSON.parse(readFileSync(SOURCE, 'utf8'))
  const list: unknown = Array.isArray(data) ? data : data?.projects
  if (!Array.isArray(list)) throw new Error('projects.json has no project list')
  const shown = list
    .filter(isProject)
    .filter((p) => SHOW.includes(p.name) && p.status === 'live' && typeof p.urls?.prod === 'string' && p.urls.prod)
  const missing = SHOW.filter((n) => !shown.some((p) => p.name === n))
  if (missing.length) throw new Error(`not live with a prod URL in projects.json: ${missing.join(', ')}`)
  const rows = shown
    .map((p) => {
      const prod = p.urls?.prod as string
      const repo = p.public_repo ? ` · [source](https://github.com/${p.public_repo})` : ''
      // drop a trailing "(internal note)" from the registry summary
      const desc = p.summary?.replace(/\s*\([^)]*\)\s*$/, '').trim()
      return `- **${p.name}** — ${desc ? `${desc}. ` : ''}[${prod.replace('https://', '')}](${prod})${repo}`
    })
  if (rows.length === 0) throw new Error('no live projects to list')
  return rows
}
