# profile-git

GitHub profile README repo for wan-ilhami. Static content plus small Bun scripts in `scripts/` (no build, no tests, no dependencies, no CI).

## Paths
- `README.md` - the profile page (HTML + markdown, badges, About Me section).
- `dev-working_rounded.gif` - header image used by the README.
- `LICENSE`.
- `scripts/projects.ts` - `make projects` regenerates the block between `<!-- projects:start/end -->` (aborts if a marker is missing or duplicated) from `~/dev-personal/projects.json` (no-op if the file is missing). Only the projects in `SHOW` that are `live` with a prod URL are listed. Local only, no CI.
- `scripts/check.ts` - `make check` / `make verify`: markers single and ordered, the projects block equals what `make projects` would write (drift fails: run `make projects`; skipped when `projects.json` is missing), local image references exist, every `<img>` has alt.
- `scripts/block.ts` (block builder and repo-root paths, so the scripts work from any directory) and `scripts/markers.ts` (marker check) are shared by both.

## Commands
Run `make` to list targets. `make projects`, `make check` (= `make verify`) plus the shared ones from `~/dev-personal/common.mk`. There is no `make dev` or `make test`.

## Conventions
- Edit `README.md` (and `scripts/`); the projects block is generated, never hand-edited; keep image references valid. Repo is `wan-ilhami/wan-ilhami`, branch `master`. Private projects (tradingje) are never listed.

## Ports
None (`~/dev-personal/PORTS.md` lists it as a profile README repo).
