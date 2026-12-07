// The README projects block markers, and the one check shared by projects.ts (before it writes) and check.ts.
export const START = '<!-- projects:start -->'
export const END = '<!-- projects:end -->'

const count = (s: string, needle: string) => s.split(needle).length - 1

/** Problems with the markers: each must appear exactly once, start before end. Empty list = fine. */
export function markerErrors(readme: string): string[] {
  const errors: string[] = []
  for (const m of [START, END]) {
    if (count(readme, m) !== 1) errors.push(`expected exactly one ${m}, found ${count(readme, m)}`)
  }
  if (errors.length === 0 && readme.indexOf(START) > readme.indexOf(END)) errors.push('projects markers out of order')
  return errors
}
