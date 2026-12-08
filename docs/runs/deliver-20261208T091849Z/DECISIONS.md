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
