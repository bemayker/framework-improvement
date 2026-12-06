# Decisions (cross-cutting): deliver-20261206T000116Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261206T000116Z

- [ingest] run=deliver-20261206T000116Z scope=none items=54 (50 tracker, 4 local) nodes=5 (TEST-09, TEST-08, BUG-01, BUG-04, TEST-10) done=7 to_verify=0 unmapped=42 link=0; statuses and node verdicts from item-status.sh.
- [ingest] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo). BUG-01 stays a todo node and is built.
- [ingest] unmapped: 42 tracker items at "cancelled", which maps to null in reverse_status_mapping; dropped from the graph, not scheduled, not written to.
- [ingest] registered=none: all 50 tracker tasks are in project_state.json features and have a map row; no register publish before the first dispatch.
- [ingest] feature_map.md not written: 0 wave and 0 checkpoint proposals over 54 rows; the map validates (54 rows, 54 edges, scaffold TEST-01). No cycle; edges among nodes: TEST-08 to TEST-10, TEST-09 to TEST-10.
- [schedule] order: wave ascending, then longer chain, then ID: TEST-09 (wave 2), TEST-08 (wave 3, chain 2), BUG-01 (wave 3, chain 1), BUG-04 (wave 3). Round 1 plans TEST-09, TEST-08 and BUG-01 concurrently (plans write only .claude/artifacts/{ID}/, so the conflict rule does not hold them); BUG-04 waits for a free slot (Max parallel items 3). Builds of flagged pairs (TEST-09/BUG-01 on backend/app/main.py, TEST-08/BUG-04 on LandingPage.tsx) are serialized only if their File Manifests overlap.
- [run] tracker comments: the main session read the two newest pages (50 comments) of TEST-09, TEST-08 and BUG-01; all are "mayker-dev:" framework notes. The full thread read is delegated to each planner (the established practice of the previous runs, whose plans record 77 to 81 comments over 4 pages each) to keep framework-note bulk out of the scheduling session.
- [merge] BUG-01 PR #1261 bee4040a (deployed-only repro, mayker:to-verify); TEST-09 PR #1262 527d3d92; TEST-08 PR #1263 125ce040. Checkpoint suite on main 125ce040: BUG-01 pass, TEST-08 pass (backend 64 passed / 14 skipped, frontend 34 passed); TEST-09 not-due (unflagged). Worktrees removed.
- [schedule] next round: TEST-10 is ready now that TEST-08 and TEST-09 have merged. BUG-04 (wave 3) and TEST-10 (wave 4) are planned concurrently from base 125ce040; their builds are serialized if the manifests overlap (shared risk on LandingPage.tsx). [context] ctx=65445 window=1000000 pct=6 bound=continue.
- [plan] BUG-04 self-approved (repro local-automated: NoteForm.test.tsx); TEST-10 self-approved.
- 2026-12-06 [run] TEST-10 and BUG-04 scheduled concurrently. Rationale: the union-of-phases File Manifests share no file (BUG-04: NoteForm and its tests; TEST-10: version client, AppFooter, LandingPage.test.tsx, TEST-08 spec). Re-check if BUG-04 is re-planned. Phase D smoke-run hold applies.
- TEST-10 Phase D held behind BUG-04: smoke run ports
- [merge] TEST-10 PR #1264 squash a12bc9c1; BUG-04 PR #1265 squash 326d1965. Auto-Done succeeded for both (runs 47588976824, 47589126280); both re-read as complete. Checkpoints: TEST-10 pass at a12bc9c1, BUG-04 pass at 326d1965 (backend 64 passed / 14 skipped, frontend 42 passed). BUG-04-db torn down; worktrees removed.
- [wave] final boundary, Section W step 1: follow-ups filed none. known-improvements was read on PRs #1261 to #1265 and listed 0 RECOMMENDED entries (all applied by the refactor gates; the remainder are OPTIONAL). unaddressed-comments was read and listed 0 entries (no PR comment or reviews, and no human tracker comment after 6.1 on any item).
- run=deliver-20261206T000116Z Section W step 2 re-ingest at main 326d1965: 54 items read (50 tracker, 4 local); `item-status.sh` returned nodes=0 done=11 to_verify=1 unmapped=42 link=0 labels-ignored=0. The graph is empty and nothing is dispatchable, so the run goes to its report.
- BUG-01 reads to_verify (tracker complete plus label mayker:to-verify). It is dropped from the graph as merged and awaiting verification on the deployed environment, and left for a human to verify.
- TEST-09, TEST-08, TEST-10 and BUG-04 read done on the live tracker and are dropped. The 42 cancelled tracker items map to null and are not nodes. registered=none, Feature ID write-back 0, no map row added. The map validated without a write (54 rows, 54 edges), with 0 wave and 0 checkpoint proposals.
