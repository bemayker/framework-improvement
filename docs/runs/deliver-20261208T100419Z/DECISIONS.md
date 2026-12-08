# Decisions (cross-cutting): deliver-20261208T100419Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261208T100419Z

- [run] Ingest: 54 items resolved (50 tracker, 4 local-only: TEST-01, TEST-03, TEST-04, TEST-05); item-status nodes=5 done=7 to_verify=0 unmapped=42 link=0. TEST-02 resolved from the tracker (hybrid).
- [run] label-ignored=BUG-01 (mayker:to-verify on a todo item counts only on done); BUG-01 is built.
- [run] 42 cancelled items map to null in reverse_status_mapping and are dropped from the graph.
- [run] Resume: TEST-08, TEST-09, TEST-10, BUG-01, BUG-04 all start fresh at 6.1: #1359 (cea85733) reset the code of merged PRs #1351-#1356, tracker reads to do, no feature/* branch, worktree or artifact unit exists.
- [run] Map reconcile: registered=none, 0 wave and 0 checkpoint proposals; map valid (54 rows, 55 edges).
- [run] Serialized pairs (shared risk): TEST-09/BUG-01 (backend/app/main.py), TEST-08/BUG-04 and TEST-10/BUG-04 (frontend/src/components/LandingPage.tsx). Plans run in parallel regardless; builds are serialized.
- [run] Round 1 dispatch order: plan TEST-09 (wave 2), TEST-08 (wave 3, longer chain), BUG-01 (wave 3, ID) using the 3 slots; BUG-04 waits for a slot. TEST-10 waits on TEST-08 and TEST-09.
- [run] Plans self-approved first pass, no re-plan: BUG-01, TEST-09, TEST-08, BUG-04. Conflict rule on whole manifests: BUG-01/TEST-09/TEST-08 pairwise disjoint (the map's main.py and LandingPage.tsx flags did not apply), built concurrently; BUG-04 disjoint from TEST-08 and TEST-10's map row.
- [run] BUG-01 recreated FEAT-1's GET /api/time (absent from main after #1359) and added Cache-Control: no-store; repro class local-automated (before fail -> after pass). Merged #1360 (1db1b76f); auto-done run 48038352307 succeeded; tracker complete with the pre-existing mayker:to-verify tag kept, because criterion 3 is a human check on the deployed environment. Checkpoint pass at 1db1b76f.
- [run] TEST-09: first CI run red on a psycopg UniqueViolation (pg_type_typname_nsp_index), a concurrent CREATE TABLE race in the notes tests TEST-09 does not touch; classified flake. `gh run rerun --failed` refused ("Resource not accessible by personal access token"), so CI was re-triggered with commit 902ff8fd per the rerun-checks fallback; it went green. Merged #1361 (8b782f62); auto-done run 48038872902 succeeded.
- [run] TEST-08 merged #1362 (577e2597); auto-done run 48038967071 succeeded; checkpoint pass at 577e2597. Tracker correction comment answered again on the item, superseding the reset PR #25 reply's states.
- [run] BUG-01 Phase G commit subject amended in the worktree before its first push to the documented `test(BUG-01): add UAT scenarios and manual script`; the handover manifest had been generated with a shorter subject.
- [run] Wave 2 boundary: follow-ups filed none (known improvements on #1360, #1361 all OPTIONAL; #1362 none; no unanswered comments). Re-ingest: registered=none, nodes BUG-04 (6.4) and TEST-10 (6.1), 0 wave and 0 checkpoint proposals, map valid.
- TEST-10 merged: PR #1365 squash c4a39c88 on the orchestrator's merge verdict (all five autonomy.md Section 5 conditions held; residuals: criterion 2 pending/failure reading is the plan's assumption, LandingPage.test.tsx changed outside the manifest, refactor-gate Verify line substituted by green CI and a passing handover rebuild). Auto-done run 48041681068 succeeded; tracker read back complete. Checkpoint at c4a39c88: pass (pytest 62 passed 14 skipped; vitest 41 passed).
- Final Section W boundary: follow-ups filed none (sources read: BUG-04 and TEST-10 known improvements are OPTIONAL only or applied; 0 unanswered PR or tracker comments at merge).
- Final Section W re-ingest (run=deliver-20261208T100419Z): `[item-status] items=54 nodes=0 done=11 to_verify=1 unmapped=42 link=0 labels-ignored=0`. The graph is empty, nothing is dispatchable, and the backlog is drained; the run proceeds to its report.
- No item was filed since the run started (50 tracker items, all registered, plus 5 local files); registered=none, Feature ID write-back 0, map not written (0 wave and 0 checkpoint proposals; map valid, 54 rows, 55 edges).
- Left for a human, unchanged by this run: draft PR #84 (`chore/fixture-plan-review`, a fixture with no work item) and five merged `feature/*` branches still on the remote (BUG-01, BUG-04, TEST-08, TEST-09, TEST-10).
- [run] Report: Run statistics embedded from stats_summary.md (the run facts file reads Statistics: ENABLED and the summary exists, against the dispatch prompt's "not configured"); Gate verdict carried per push from the run records, TEST-09's final head 902ff8fd being verdict=skipped (non-code diff), so CI is that push's only authority.
- [run] Awaiting verification computed over all 54 map items (54 with a known status): `to-verify=BUG-01 (merged, awaiting verification on the deployed environment; depends on it: CHORE-06)`. Run ended: complete.
