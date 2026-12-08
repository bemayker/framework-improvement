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
