# profile-git — README-only repo; standard targets come from ~/dev-personal/common.mk.

VERIFY = bun scripts/check.ts

projects: ## regenerate the README projects block from ~/dev-personal/projects.json (no-op when absent)
	bun scripts/projects.ts

check: ## validate README markers, local image references and img alt text
	bun scripts/check.ts

-include $(HOME)/dev-personal/common.mk
