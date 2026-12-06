---
id: BUILD-012
title: game/setup.sh: playwright browser install hangs at archive extraction (node 26)
area: build, testing
status: open
created: 2026-12-05
---

# BUILD-012: game/setup.sh: playwright browser install hangs at archive extraction (node 26)

## Summary

`game/setup.sh` step 2 (`node_modules/.bin/playwright install chromium`) hangs indefinitely on reyy. The browser archive downloads completely (size matches `total bytes`, `pw:install SUCCESS downloading`), then extraction stalls: a few MB written, the out-of-process downloader (`oopDownloadBrowserMain.js`) idle at 0% CPU with no open sockets, no error, no exit. Without the headless shell, every e2e test in `//game/web:e2e_test` fails with "Executable doesn't exist at .../chromium_headless_shell-1217/...".

## Current State

Reproduced three times on 2026-12-05 (two `install chromium` runs, one `DEBUG=pw:install install chromium-headless-shell` run): hang each time at `pw:install extracting archive`, for 70+ minutes.

Environment: macOS arm64, node v26.4.0, playwright-core 1.59.1, chromium-headless-shell v1217 (Chrome for Testing 147.0.7727.15).

Root cause **not confirmed**. Hypothesis: Playwright's bundled zip extraction misbehaving under node 26.x (setup.sh only requires node >= 18; nothing pins a version). Unchecked alternatives: filesystem/AV interference, a corrupt-but-correctly-sized archive (contradicted: `ditto` extracts the same file cleanly and the binary runs).

Manual workaround that worked:

1. While the installer is hung, copy the downloaded zip out of `$TMPDIR/playwright-download-*/` (logged under `DEBUG=pw:install` as "to location").
2. Stop the installer; remove the partial `~/Library/Caches/ms-playwright/chromium_headless_shell-1217` and any `__dirlock`.
3. `ditto -x -k <zip> ~/Library/Caches/ms-playwright/chromium_headless_shell-1217`
4. `touch ~/Library/Caches/ms-playwright/chromium_headless_shell-1217/INSTALLATION_COMPLETE` (marker name from `playwright-core/lib/server/registry/index.js`).

After that, `bazel test //game/web/...` passed 47/47, e2e included.

Note: setup.sh installs `chromium`, but the e2e run only needs the headless shell; installing `chromium` also pulls the full Chrome build (~165 MB), which then gets removed as "unused" by a later headless-only install.

## Goals / acceptance criteria

- Root cause identified (reproduce on node 26 vs an LTS node, e.g. 22/24, same playwright-core).
- One of: pin a working node version (and say so in setup.sh's prerequisites), bump playwright to a version that extracts cleanly, or have setup.sh detect the stall and fall back to a platform extractor — whichever the root cause supports.
- setup.sh installs only what e2e needs (`chromium-headless-shell`) if that is sufficient.
- A fresh `bash game/setup.sh` on reyy completes without manual steps.
- Check whether the Buildkite agent (redistricting-sim-ci) uses the same node; if so it would hit this on a cold browser cache.

## References

- `game/setup.sh:81-83` — the `playwright install chromium` step
- `game/setup.sh:18` — "node >= 18" prerequisite (no upper bound / pin)
- `game/node_modules/playwright-core/lib/server/registry/index.js:1316` — `INSTALLATION_COMPLETE` marker
- `game/node_modules/playwright-core/lib/server/registry/oopDownloadBrowserMain.js` — the process that hangs
