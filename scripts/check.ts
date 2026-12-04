// make check: README markers are single and ordered, and local image references exist.
import { existsSync, readFileSync } from 'node:fs'

const readme = readFileSync('README.md', 'utf8')
const errors: string[] = []
const count = (needle: string) => readme.split(needle).length - 1

for (const m of ['<!-- projects:start -->', '<!-- projects:end -->']) {
  if (count(m) !== 1) errors.push(`expected exactly one ${m}, found ${count(m)}`)
}
if (readme.indexOf('<!-- projects:start -->') > readme.indexOf('<!-- projects:end -->')) errors.push('projects markers out of order')

const refs = [...readme.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1])
refs.push(...[...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)\)/g)].map((m) => m[1]))
for (const r of refs) {
  if (/^(https?:)?\/\//.test(r)) continue
  if (!existsSync(r.replace(/^\.\//, ''))) errors.push(`missing local image ${r}`)
}
for (const m of readme.matchAll(/<img\b[^>]*>/g)) {
  if (!/\salt="/.test(m[0])) errors.push(`img without alt: ${m[0].slice(0, 60)}`)
}

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log('README ok')
