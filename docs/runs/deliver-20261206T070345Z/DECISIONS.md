# Decisions (cross-cutting): deliver-20261206T070345Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261206T070345Z

- run=deliver-20261206T070345Z [ingest] Graph: 5 nodes (TEST-09, TEST-08, BUG-01, BUG-04, TEST-10) from 54 items (50 tracker, 4 local-only); 7 done and 42 cancelled dropped. Statuses from item-status.sh: items=54 nodes=5 done=7 to_verify=0 unmapped=42 link=0 labels-ignored=1. Tracker statuses and labels are the main session's probe; the orchestrator made no further tracker read.
- run=deliver-20261206T070345Z [ingest] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo). BUG-01 stays a todo node and is built.
- run=deliver-20261206T070345Z [ingest] unmapped=42 items ("cancelled" maps to null in reverse_status_mapping): TEST-06, TEST-07, TEST-11 to TEST-15, BUG-02, BUG-03, BUG-06, CHORE-01 to CHORE-06, CHORE-1, FEAT-2 to FEAT-26. Dropped from the graph; none is a dependency of a node.
- run=deliver-20261206T070345Z [ingest] registered=none; Feature ID write-back 0. All 50 tracker items are in project_state.json features and all have a map row, so feature_map.md was not written (validator: valid, 54 rows, 54 edges, scaffold TEST-01).
- run=deliver-20261206T070345Z [ingest] Proposal re-run: 0 wave proposals, 0 checkpoint proposals over 54 rows. Shared risk: two empty cells examined (TEST-01 finished scaffold, FEAT-18 docs-only and cancelled), no overlap inferred, nothing written.
- run=deliver-20261206T070345Z [ingest] Resume: all 5 nodes take the full lifecycle from 6.1. No feature/* branch on origin, no item artifacts, no surviving worktree.
- run=deliver-20261206T070345Z [schedule] Round 1: TEST-09 (wave 2), TEST-08 and BUG-01 (wave 3, by chain length 2 then 1) take the 3 slots. No cycles; no edge dropped.
- run=deliver-20261206T070345Z [schedule] Serialization: BUG-04 held behind TEST-08 (both flagged on frontend/src/components/LandingPage.tsx), admitted after TEST-08 merges. It was also fourth in order with 3 slots.
- run=deliver-20261206T070345Z [schedule] Serialization (conditional): TEST-09 and BUG-01 plan concurrently; their builds are serialized, TEST-09 first, only if both File Manifests list backend/app/main.py, as the map note states. Decided at the plan verdict from the manifests.
- run=deliver-20261206T070345Z [schedule] TEST-10 not ready (waits on TEST-08 and TEST-09); when admitted it is serialized against BUG-04 if that is still in flight (LandingPage.tsx).
- run=deliver-20261206T070345Z [session] Manifest defect: the session generated the first Phase B (TEST-09, BUG-01) and Phase A (TEST-08) handover manifests without --section/--run-id/--subject. The builders chose their own commit subjects and wrote tests lines without run=. The session reworded the three unpushed commits to the phase-map subjects; every later manifest carried all flags.
- run=deliver-20261206T070345Z [session] Tracker comments at 6.1: each item's thread holds 50+ framework bot posts; the session read the newest 50 and each planner paged the rest itself (TEST-08: human correction 1200230000010602; TEST-09: human clarification 1200230000073292; BUG-01: none).
- run=deliver-20261206T070345Z [merge] BUG-01 PR 1288 merged (squash), deployed-only, tracker complete + mayker:to-verify (to_verify). TEST-09 PR 1289 merged. TEST-08 PR 1290 merged. Checkpoints: BUG-01 pass at 25ee19e2, TEST-08 pass at b67380fa, TEST-09 not due.
- run=deliver-20261206T070345Z [wave W2] Follow-ups: none filed (merged items' known improvements are all OPTIONAL; no unaddressed comments).
- run=deliver-20261206T070345Z [ingest W2] Re-ingest at the wave boundary: item-status.sh items=54 nodes=2 done=9 to_verify=1 unmapped=42 link=0 labels-ignored=0; nodes=BUG-04,TEST-10. TEST-08, TEST-09 dropped as done, BUG-01 as to_verify (complete plus mayker:to-verify).
- run=deliver-20261206T070345Z [ingest W2] registered=none: all 50 tracker items are in project_state.json features and all 54 have a map row; feature-map-validate valid (54 rows, 54 edges); 0 wave and 0 checkpoint proposals; no map or registry write.
- run=deliver-20261206T070345Z [ingest W2] Shared risk: the flagged BUG-04 and TEST-10 pair stays; against main b67380fa the likely shared file is frontend/src/components/LandingPage.test.tsx (submit wiring is in NoteForm.tsx, footer in AppFooter.tsx).
- run=deliver-20261206T070345Z [schedule W2] BUG-04 (wave 3) and TEST-10 (wave 4) both ready, both resume at 6.1; plans dispatched concurrently. Build serialization decided at the plan verdicts on the union of both manifests: any shared path holds TEST-10's build until BUG-04 merges.
- run=deliver-20261206T070345Z [ingest W2] BUG-04 has an empty tracker description and no local file; the planner derives acceptance criteria from the title and records them as a scope assumption.
