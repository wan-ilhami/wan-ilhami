// Regenerates the projects block in README.md from ~/dev-personal/projects.json.
// No file, no change. Refuses to write unless README.md has exactly one start and one end marker, in order.
import { readFileSync, writeFileSync } from 'node:fs'
import { README, SOURCE, projectRows } from './block'
import { END, markerErrors, START } from './markers'

function fail(msg: string): never {
  console.error(`projects: ${msg}; README.md not changed`)
  process.exit(1)
}

let rows: string[] | null
try {
  rows = projectRows()
} catch (e) {
  fail((e as Error).message)
}
if (!rows) {
  console.log(`no ${SOURCE}; README projects block left as is`)
  process.exit(0)
}

const readme = readFileSync(README, 'utf8')
const markerProblems = markerErrors(readme)
if (markerProblems.length) fail(markerProblems.join('; '))
const a = readme.indexOf(START)
const b = readme.indexOf(END)

const out = `${readme.slice(0, a)}${START}\n${rows.join('\n')}\n${END}${readme.slice(b + END.length)}`
writeFileSync(README, out)
console.log(`${rows.length} projects written`)
