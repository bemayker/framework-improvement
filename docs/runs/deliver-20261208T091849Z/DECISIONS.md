# Decisions (cross-cutting): deliver-20261208T091849Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261208T091849Z

- [run] Ingestion: 5 graph nodes (TEST-09, TEST-08, BUG-01, BUG-04, TEST-10) from item-status.sh nodes= line; 7 items dropped as done (TEST-01..05, FEAT-1, BUG-05); cancelled tracker items map to null and are not nodes. registered=none.
- [run] BUG-01 label-ignored: mayker:to-verify on a todo item counts only on done, so BUG-01 is a todo node and is built.
- [run] Hybrid resolution: TEST-02 exists in tracker and docs/issues/; tracker status (complete) used.
- [run] No cycle, no edge dropped; live edges TEST-08->TEST-10 and TEST-09->TEST-10. Open PR #84 (chore/fixture-plan-review) is a fixture on no node's branch and is ignored.
- [run] BUG-01 depends on FEAT-1 (complete in tracker) whose router code is absent from main; readiness holds on status, the map's risk note tells the plan to recreate and register the router.
- [run] Priorities unset in the listing: priority tiebreak treated as equal.
- [run] Round 1 dispatch order: TEST-09 (wave 2), TEST-08 (wave 3, chain 2), BUG-01 (wave 3, chain 1) to plan. BUG-04 held: cap 3 reached and serialized behind TEST-08 (LandingPage.tsx). TEST-10 not ready (TEST-08, TEST-09). BUG-01 build conditionally held behind TEST-09 if both manifests list backend/app/main.py.
- [run] Merged: BUG-01 #1351 (b2bf2c4e, auto-done succeeded, tracker complete + mayker:to-verify), TEST-09 #1352 (ae3084fc, auto-done succeeded, complete), TEST-08 #1353 (8af56b8c, auto-done succeeded, complete). Checkpoints: BUG-01 pass (head ae3084fc), TEST-08 pass (head 8af56b8c), TEST-09 not-due.
- [run] BUG-01 repro misclassified at 6.2 as local-automated; the item names a deployed-only reproduction (to_verify route). Corrected post-merge: tracker tag mayker:to-verify kept, merged PR #1351 relabelled mayker:to-verify. Item awaits a human's deployed verification.
- [run] Wave-2 boundary: follow-ups filed none (sources read: known-improvements of BUG-01, TEST-09, TEST-08 hold only OPTIONAL findings, TEST-08's two RECOMMENDED were applied by its gate; unaddressed-comments: none).
- [run] Wave-2 boundary re-ingestion: 50 tracker tasks, all registered; registered=none; nodes BUG-04 (wave 3), TEST-10 (wave 4); 42 cancelled items unmapped and not scheduled.
- [run] BUG-04 plan approved; TEST-08 hold lifted (merged, no shared file). BUG-04 building from main 8af56b8c. TEST-10 planning concurrently; builds compared on whole-feature manifest unions at TEST-10's verdict.
- [run] Run publish wave-2: arm=opened merge=merged, PR #1354 (https://github.com/bemayker/framework-improvement/pull/1354), merge c2a8bad2; pr-tests was a required check at merge time (ruleset on main requires pr-tests). Primary checkout handed back on main.
- [run] TEST-10 plan approved; builds concurrently with BUG-04, no serialization: whole-feature File Manifest unions compared across all phases, overlap = 0 files (TEST-10 footer/version files + TEST-08 spec; BUG-04 NoteForm files); CHORE-02 is cancelled.
- [run] BUG-04 merged: PR #1355 squash at e1ae80ab (orchestrator MERGE, all autonomy.md Section 5 conditions). Repro before fail -> after pass. Auto-Done run 48033146244 succeeded; tracker complete. Checkpoint on main 150f9399 pass (pytest 60 passed 14 skipped, vitest 39 passed). BUG-04-db torn down, worktree removed.
- [run] TEST-10 merged: PR #1356 squash at 7ab9be2b (orchestrator MERGE; criterion 2 met under plan assumption A1, residual doubt logged). merged-since base=8af56b8c (forced) ref=origin/main@150f9399 commits=2 overlap=0 verdict=clean. Auto-Done run 48033511049 succeeded; tracker complete. Checkpoint on main 43e4bb19 pass. Worktree removed (no TEST-10-db container existed).
- [run] standards-provenance.sh not found at ~/.mayker/mayker-dev/hooks/lib/ (exit 127, "No such file or directory") at BUG-04's 6.10; provenance not recorded for BUG-04 or TEST-10. Framework defect, reported in the run report; nothing substituted.
- [run] Final boundary: follow-ups filed none (sources read: known-improvements of BUG-04 and TEST-10 hold only OPTIONAL findings, BUG-04's RECOMMENDED applied by its gate; unaddressed-comments: none on either PR or tracker item).
- [ingest, final boundary] run=deliver-20261208T091849Z: tracker listing (50 tasks) plus 4 local items resolved; item-status.sh items=54 nodes=0 done=11 to_verify=1 unmapped=42 link=0 labels-ignored=0. BUG-04 (#1355) and TEST-10 (#1356) now read complete and drop from the graph. No node remains, so nothing is dispatched and the run proceeds to its report.
- [ingest, final boundary] unmapped=42: every item at tracker status "cancelled" maps to null in reverse_status_mapping and is not a graph node. BUG-06 carries mayker:to-verify but is cancelled, so it is neither done nor to_verify.
- [ingest, final boundary] BUG-01 stays to_verify (complete with mayker:to-verify): merged, awaiting human verification on the deployed environment.
- [ingest, final boundary] registered=none; feature_map.md valid (54 rows, 55 edges) and unchanged; 0 wave proposals, 0 checkpoint proposals; shared-risk re-read of FEAT-18, FEAT-22, FEAT-23 (cancelled) found no overlap.
- [ingest, final boundary] observation: feature/* heads of merged items remain on origin (BUG-01, BUG-04, TEST-08, TEST-09, TEST-10) with no open PR.
