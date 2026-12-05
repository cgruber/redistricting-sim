---
id: BUILD-011
title: gen-assets: migrate API-key lookup off ~/.config/gen-sprites/keys (or retire the local copy)
area: build, tooling
status: open
created: 2026-12-05
---

# BUILD-011: gen-assets: migrate API-key lookup off ~/.config/gen-sprites/keys (or retire the local copy)

## Summary

`tools/gen-assets.main.kts` (this repo's local copy of the asset generator) still auto-searches API keys under the retired per-provider directory `~/.config/gen-sprites/keys/{provider}`. The operator has moved all developer API keys to `~/.config/geekinasuit/keys/{vendor}` — one file per vendor (`google`, `xai`, `openai`, `anthropic`), not per model or provider — and infra's deployed `gen-assets.main.kts` already reads there (infra INFRA-167, geekinasuit/infra#603, 2026-11-20). The old directory can only be removed once every repo stops reading it. Filed from an infra-session triage drop.

## Current State

Four references to the old path in `tools/gen-assets.main.kts`:

- `:47` header doc — `Auto: ~/.config/gen-sprites/keys/{provider}`
- `:769` — key auto-search `add("~/.config/gen-sprites/keys/$provider")`
- `:994` — `expandHome("~/.config/gen-sprites/keys/gemini")` (Gemini vision creds for `--reference-image`)
- `:1062` — key auto-search `add("~/.config/gen-sprites/keys/$prov")`

The operator chose (2026-11-20) to leave this for now; the old directory stays on disk until all readers migrate.

## Goals / Acceptance Criteria

Pick one:

- [ ] **Migrate:** auto-search `~/.config/geekinasuit/keys/{vendor}` with provider→vendor mapping (gemini→`google`, grok→`xai`), matching infra's `scripts/agent-tools/lib/KeyLocation.kts` search order; optionally keep the old path as a one-release fallback; update the `:47` header doc.
- [ ] **Or retire the local copy:** confirm infra's deployed `gen-assets.main.kts` (on PATH) covers this repo's uses — `--system-prompt-file F` replaces the built-in Peptide sprite prompt, `--output-dir` is required with a custom prompt — then delete `tools/gen-assets.main.kts` and repoint references (e.g. GAME-065's) to the deployed tool.
- [ ] Either way: no reference to `~/.config/gen-sprites/keys` remains in this repo.
- [ ] Tell the operator this repo is off the old path (the directory is removable once geekinasuit/peptide's sibling copy also migrates).

## Test Coverage

- Migrate path: a dry run (`--dry-run`) with only `~/.config/geekinasuit/keys/{google,xai}` present resolves the key for both providers.
- Retire path: one representative generation (dry run) through the deployed tool with this repo's prompt/output-dir flags.

## References

- `tools/gen-assets.main.kts:47`, `:769`, `:994`, `:1062`
- infra `scripts/agent-tools/lib/KeyLocation.kts` — vendor mapping + search order
- geekinasuit/infra#603 (INFRA-167)
- Sibling copy with the same issue: geekinasuit/peptide `tools/gen-assets.main.kts`
- `thoughts/shared/tickets/GAME-065-character-sprite-art-refinement.md` — references the local tool
