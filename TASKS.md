# Gnuplot Online: work

The work list for this repository, in [Tasklines](https://github.com/curtcox/todo/blob/v0.2.0/docs/formats/tasklines.md):
the only record of what is done and what is left. [todo/master_plan.md](todo/master_plan.md) holds the
design and the implementation findings. Agents: see "Work tracking" in [AGENTS.md](AGENTS.md).

Published at https://gnuplot.hashbin.page/.

- @curt Owner can:decide,review,release,secrets,ops,legal
- @claude Coding agent can:js,css,html,tests,docs
- @hashbin HashBin, in ../hashbin.org
- @fragmentkit Fragment Kit, in ../Tools-for-pages-with-state-in-URL-fragments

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

- [x] Generate the CSP in `index.html` and `gallery.html` from `fragment-kit.config.json` ^csp-config done:2026-12-31
  §3.2.1. It hard-codes `https://ai.hashbin.page` and the content hosts, so a fork must edit HTML.
  Done 2026-12-31: scripts/csp.mjs writes both policies from scripts/csp.json and the hosts in fragment-kit.config.json; `npm run check` refuses a stale page.
- [ ] Audit §5.3, §5.5, §6.2, §6.3, §7.1, §10.1 and §11 ^audit-rest

## Architecture

From the 2026-12-20 review of DRY and declarative structure. Each task gives one source of truth
for something that is now repeated or kept in step by hand.

- [ ] One `supersede()` in `src/app.js` that every entry point calls to cancel stale work and bump the revision ^supersede
  changed(), apply(), loadUrl() and Cancel each cancel a different subset of revision, scheduler, client, hashbin, library, urlState, shareClient and aiUI
- [ ] One `openDocument(doc, origin)` replacing the six copies of apply, refreshShare and library opened ^open-document after:supersede
  The example branch is duplicated in loadUrl and the QR onLoad; the origins differ only in run, address and library record
- [ ] One declarative plot settings schema used by the core, the document type, URL readers and the HTML controls ^settings-schema
  Key, URL alias (w, h, bg), default, range and presets; 800, 600, white and 100 to 4096 now live in gnuplot-core, isDefault, index.html and loadUrl
- [x] One data file policy: gnuplot-core uses the DataFiles name rules, and limit messages come from the constants ^file-policy done:2026-12-31
  gnuplot-core.js validName and data-files.js validName differ (only DataFiles reserves __proto__, constructor, prototype); errors hard-code 2 MiB and 5 MiB
  Done 2026-12-31: DataFiles has the only name rules (the sandbox loads it too), and its messages are built from its limits; a test holds the help text and README to them.
- [x] One gnuplot keyword table for the Ace completer and the highlighting rules ^keywords done:2026-12-31
  The completer list in app.js and the regexes in mode-gnuplot.js disagree
  Done 2026-12-31: ace/mode/gnuplot_words in src/mode-gnuplot.js feeds both the colours and the completions.
- [ ] Generate `src/examples.js` from `examples/` and name the default by catalog id ^examples-generate
  Today a test only checks that the copies match, and defaultSource repeats the first sample
- [ ] Make the editor state explicit instead of loose flags in the `src/app.js` closure ^app-state after:supersede,open-document
  aiHold, pendingQrSave, applying, autorun, saved and revision are about fifteen mutable lets
- [ ] Replace implicit globals and compatibility shims with imports ^globals after:app-state
  HashBinDocuments and LZString shims in app.js; GnuplotCore, DataFiles, GnuplotExamples and PlotExport reach app.js as globals. Keep CommonJS exports for engine modules
- [ ] Stop deleting `index.html` markup and editing Fragment Kit internal DOM from `src/app.js` ^kit-dom
  Removes header, mobile tabs, More, HashBin and QR markup; rewrites .fk-brand, .fk-more and .fk-tabs. If the kit lacks options for this, request them upstream rather than editing vendor/
- [ ] Define the AI document description in one place ^type-ai
  fragment-config.mjs overwrites type.ai at the end of the file; ai-client.js configureAi has its own default
- [x] Remove other apps knowledge from `src/domain-migration.js` ^migration-scope who:curt done:2026-12-29
  It holds other apps storage keys and gripeline validation. Owner decides: trim to gnuplot, or move the shared version into the kit
  Curt chose “Keep the HashBin generator and emit only the rules for each app.” The decision is complete. Gnuplot still needs to adopt the generated script.
- [x] Remove the unreferenced Fragment Kit v0.3.5 to v0.7.0 copies from `vendor/` ^vendor-prune who:claude needs:js,tests done:2026-12-30
  About 80 MB; nothing outside vendor/ references them. Pin changes go on main, so the owner confirms
  Curt chose “Approve and delegate removal of those four unused versions.” Scope is Fragment Kit 0.3.5, 0.4.3, 0.5.0, and 0.7.0. Check the offline manifest and run the browser checks before landing.
  Removed 557 files (80,786,374 bytes) in the four approved versions. Active kit integrity, 33 unit tests and gallery checks passed. The offline manifest regenerated byte-for-byte. App browser checks passed in Chromium, WebKit and local Firefox 159. The local iPhone report-error contract reproduced its blob-URL assertion on the untouched baseline.
- [ ] HashBin emits app-specific migration scripts (its ^app-scoped-migration) ^migration-generator who:hashbin #external
- [ ] Adopt the Gnuplot-only draft migration script ^migration-app-script who:claude needs:js,tests after:migration-generator
  Keep legacy draft restore behavior and regenerate the offline manifest when the generated script changes.

## Tooling

Checks that would have flagged the Architecture findings, run by `npm run check`, CI and the
deployment gate.

- [ ] Choose tools that would have flagged the architecture findings, and record the choice in a plan in `todo/` ^tooling-survey
  Candidates: jscpd (copies), ESLint complexity and no-restricted-globals or syntax rules, dependency-cruiser (module boundaries), knip or a reference check (unused files), Prettier (one statement per line)
- [ ] Record a baseline so existing findings are allowed and new ones fail ^tool-baseline after:tooling-survey
  Each finding fixed by an Architecture task is removed from the baseline in the same commit
- [ ] Add copy and paste detection to `npm run check` ^tool-duplication after:tool-baseline
- [ ] Add module boundary rules to `npm run check`: no Fragment Kit internal classes, no new globals, no reaching across engine and UI ^tool-boundaries after:tool-baseline
- [ ] Add complexity, function length and line length budgets to `npm run check` ^tool-complexity after:tool-baseline
- [ ] Add an unused file and unreferenced vendor check to `npm run check` ^tool-unused after:tool-baseline
- [ ] Add a single source check for declared constants: settings defaults and ranges, reserved filenames, size limits, keywords and CSP hosts ^tool-sources after:tool-baseline
  A small script in scripts/ that fails when a declared constant appears outside its source
- [ ] Run the new checks in CI and the Pages deployment gate ^tool-release after:tool-duplication,tool-boundaries,tool-complexity,tool-unused,tool-sources
  Change the workflow, not the Pages settings
- [ ] Describe the new checks in `AGENTS.md` and README ^tool-agents after:tool-release

## Diagnostics

- [x] Fragment Kit releases "Report a problem" (its ^diag-kit) ^diag-ready who:fragmentkit #external done:2026-12-27
  Fragment Kit v0.12.0 is released (2026-12-23) with it
  Finished in Tools-for-pages-with-state-in-URL-fragments as ^diag-kit on 2026-12-23 (tasklines audit --fix)
- [x] "Report a problem": send a diagnostic log through SubEtha ^diagnostics needs:tests who:claude after:diag-ready done:2026-12-23
  Owner decisions 2026-12-22. An app sends a log only when the person agrees: they press "Report a problem", or accept the offer made after an error. They see exactly what will be sent first. Tokens, keys and message contents are always removed. Reports are encrypted on the sender's device; only the topic's owner, and agents the owner gives a read-only key, can read them. Everyone can report, signed in or not. An unpaid user can send 5 reports an hour and 20 a day from one device; a report sent in parts counts once.
  Take it from the pinned Fragment Kit release, set this app's topic in its configuration (none in a fork until its owner sets one), and record this app's own steps and errors. Leave out the script and data unless the person adds them. Test that reporting works signed out, that planted secrets are removed, and that nothing is sent without agreement. Disclose it where the app says what it sends.
  Claimed with --force: ^diag-ready is external and stays open here, but Fragment Kit v0.12.0 is released
  Fragment Kit v0.12.0: button, offer after errors, steps (opened, rendered, exported, script errors as a count), docs/problem-reports.md. The kit's contract tests and tests/browser/problem-reports.cjs run signed out against a fake relay: a planted script, data file, its name, key and address are absent, nothing is sent before Send, no button without a topic. Chromium and phone size here; CI runs the rest. Off until the owner makes a topic (subetha reports init @you/gnuplot-reports) and sets feedback.problemReports in fragment-kit.config.json.
  CI passed on 31ebabe in Chromium, Firefox and WebKit. Its Pages deploy failed because GitHub listed no artifact a second after storing it, and a rerun then found two; the same step failed on 3936485, before any app change.
  Now on Fragment Kit v0.12.1: an error's message is left out of a report when the open document cannot be read.
