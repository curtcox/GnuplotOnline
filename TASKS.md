# Gnuplot Online: work

The work list for this repository, in [Tasklines](https://github.com/curtcox/todo/blob/v0.1.0/docs/formats/tasklines.md):
the only record of what is done and what is left. [todo/master_plan.md](todo/master_plan.md) holds the
design and the implementation findings. Agents: see "Work tracking" in [AGENTS.md](AGENTS.md).

Published at https://gnuplot.hashbin.page/.

- @curt Owner can:decide,review,release,secrets,ops,legal
- @claude Coding agent can:js,css,html,tests,docs
- @hashbin HashBin, in ../hashbin.org

## Phases

From the master plan's "Phases" and its "Implementation status — 2026-10-24". Commits went straight
to `main`, at the owner's request.

- [x] Skeleton and deploy: vendored WASM engine, worker and client, Pages workflow ^skeleton done:2026-10-24
- [x] Editor core: Ace mode and autocomplete, live rendering, diagnostics, splitter, preview controls, exports ^editor done:2026-10-24
- [x] Sharing: document links, shortener, QR, SVG and PNG downloads ^sharing done:2026-10-24
- [x] Data files: upload, drop, edit, rename, remove, validation, persistence and sharing ^data-files done:2026-10-24
- [x] HashBin: document, store, panel, verified CID loading, Publish saves, registered client ID ^hashbin done:2026-10-25
- [x] Mobile layout: phone tabs, More, touch pan and pinch ^mobile done:2026-10-24
- [x] Gallery: sixteen original samples, search and tags, generated covers, fingerprint checks ^gallery done:2026-10-24
- [x] Offline/PWA: atomic precache, update and retry status, manifest, icons ^offline done:2026-10-24
- [x] Tests and CI: Node tests, cross-browser Playwright suite, README, AGENTS.md ^ci done:2026-10-24

## Open

- [x] Isolate the editor's worker, which HashBin's app safety report flags as its only advisory ^worker-isolation done:2026-12-14
  Also tracked in hashbin.org as `^B13-gnuplot`.
  Done 2026-10-30 (2d09b70): plotting runs in createSandbox({ origin: 'opaque' }); HashBin's live safety report on 2026-12-14 has no worker advisory

## Ecosystem principles

One task per declared deviation's plan (AGENTS.md, "Deviations"). When a task is done, remove
its deviation from AGENTS.md in the same commit.

- [ ] Generate the CSP in `index.html` and `gallery.html` from `fragment-kit.config.json` ^csp-config
  §3.2.1. It hard-codes `https://ai.hashbin.page` and the content hosts, so a fork must edit HTML.
- [ ] Audit §5.3, §5.5, §6.2, §6.3, §7.1, §10.1 and §11 ^audit-rest
