# Decisions (cross-cutting): deliver-20261205T170129Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261205T170129Z

- [run] Ingestion: 54 items resolved (50 tracker, 4 local-only: TEST-01, TEST-03, TEST-04, TEST-05); 5 nodes (BUG-01, BUG-04, TEST-08, TEST-09, TEST-10), per item-status.sh. TEST-02 resolved from the tracker (hybrid: tracker first), status done.
- [run] BUG-01 carries mayker:to-verify on a todo item; the label counts only on done, so BUG-01 stays a todo node and is built.
- [run] 42 items unmapped (cancelled maps to null in reverse_status_mapping) and dropped from the graph; none is a dependency of a node.
- [run] registered=none; no registry entry or map row added; 0 wave and 0 checkpoint proposals; no cycle, no edge dropped.
- [run] BUG-01 depends on FEAT-1 (done in tracker) but backend/app/routers/server_time.py is absent from main; BUG-01's plan must recreate the router, hence the serialization against TEST-09 on backend/app/main.py.
- [run] Advisory serialization holds from shared_risk_notes: TEST-09/BUG-01 (backend/app/main.py), TEST-08/BUG-04 and BUG-04/TEST-10 (frontend/src/components/LandingPage.tsx); re-checked against whole-feature File Manifests once plans exist. Plans may run in parallel.
- [run] Dispatch order: wave ascending, then priority (none set), then chain length (TEST-08:2, BUG-01:1, BUG-04 none), then ID.
- [run] Merged: BUG-01 (#1233 → f0df7127, complete + tag mayker:to-verify, deployed-only repro), TEST-09 (#1234 → e7595b5d, complete), TEST-08 (#1235 → 8760b8af, complete). Checkpoints: BUG-01 pass on f0df7127, TEST-08 pass on 8760b8af, TEST-09 not-due.
- [run] Section W boundary (wave 2 drained): Follow-ups filed: none. Sources read for BUG-01, TEST-09, TEST-08: known-improvements (TEST-09's one RECOMMENDED finding R1 was discharged in its refactor gate; every remaining entry is OPTIONAL) and unaddressed-comments (none at any of the three merges). Rationale: Section W step 1 files only RECOMMENDED unapplied findings and unanswered comments.
- [run] Section W re-ingest (main at 8760b8af): graph is now BUG-04 and TEST-10, both todo and ready; TEST-09 and TEST-08 dropped as done, BUG-01 as to_verify (item-status.sh); 42 cancelled items unmapped and dropped. registered=none; 0 wave, 0 checkpoint, 0 shared-risk writes; map validates (54 rows).
- [run] Dispatch order: BUG-04 (wave 3) before TEST-10 (wave 4). TEST-10 serialized after BUG-04's merge. Rationale: both map rows flag frontend/src/components/LandingPage.tsx (renders NoteForm and AppFooter) and LandingPage.test.tsx mocks both clients; no File Manifest yet proves the sets disjoint.
