# Decisions (cross-cutting): deliver-20261205T175937Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261205T175937Z

- [ingest] run=deliver-20261205T175937Z nodes=BUG-04,BUG-01,TEST-10,TEST-09,TEST-08 from item-status.sh (items=54 nodes=5 done=7 to_verify=0 unmapped=42 link=0 labels-ignored=1); unscoped.
- [ingest] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo). BUG-01 stays a node and is built.
- [ingest] unmapped=42 items ("cancelled" maps to null in reverse_status_mapping): TEST-06, TEST-07, BUG-02, TEST-11, BUG-03, CHORE-01..06, TEST-12..15, FEAT-2..26, CHORE-1, BUG-06. Dropped from the graph.
- [ingest] feature_map.md unchanged: every node has a row, 0 wave and 0 checkpoint proposals over 54 rows. registered=none, so no register publish before the first dispatch.
- [resume] BUG-04 (#1237) and TEST-10 (#1238) were merged by run deliver-20261205T170129Z, but #1241 (4c935303) reset the code and the tracker reads "to do"; no feature/ branch, open PR or plan artifact exists for any node. All five resume at Section 6.1.
- [schedule] Ready: TEST-09 (wave 2), then TEST-08, BUG-01, BUG-04 (wave 3, ordered by chain 2, 1, 0). Round 1 takes TEST-09, TEST-08 and BUG-01 at the cap of 3. BUG-04 is held behind TEST-08 (shared LandingPage.tsx); TEST-10 is blocked by TEST-08 and TEST-09 and serialized after BUG-04 (same file).
- [schedule] TEST-09 and BUG-01 may plan concurrently; BUG-01's build is serialized behind TEST-09's only if both File Manifests list backend/app/main.py. Decided at the build dispatch from the manifests.
- run=deliver-20261205T175937Z wave boundary 2, step 1: follow-ups filed none; known-improvements read for BUG-01, TEST-09, TEST-08 (every RECOMMENDED finding applied by the refactor gate, none listed unapplied); unaddressed-comments read (none at merge).
- run=deliver-20261205T175937Z re-ingestion (Section W step 2, wave 2 drained): nodes=BUG-04,TEST-10 from item-status.sh (items=54 nodes=2 done=9 to_verify=1 unmapped=42 link=0 labels-ignored=0). TEST-09 and TEST-08 dropped as done, BUG-01 as to_verify (complete plus mayker:to-verify); main at 81c04418.
- No new tracker item: list 901524718831 read with closed items included returns 50 items, all in the registry; registered=none, no feature_map.md or project_state.json write, 0 wave and 0 checkpoint proposals, map valid (54 rows, 54 edges).
- unmapped=42: every item at "cancelled" maps to null in reverse_status_mapping and is dropped from the graph, unchanged from the first ingestion.
- TEST-10 became ready: its depends_on TEST-08 and TEST-09 are done. BUG-04 and TEST-10 both resume at Section 6.1 (no remote branch, no open PR, no plan artifact, no worktree).
- BUG-04 and TEST-10: plans dispatched concurrently, builds conditionally serialized. The map flags both rows on LandingPage.tsx (inferred), so the builds run concurrently only if the two approved File Manifest unions are disjoint; on any shared path BUG-04 (wave 3) builds and merges first and TEST-10 (wave 4) builds from the new main.
- Remote heads feature/BUG-01-server-time-edge-cache, feature/TEST-08-footer-app-version and feature/TEST-09-version-build-commit remain on origin after their merges; they belong to no node and were not acted on.
- run=deliver-20261205T175937Z wave-2 publish #1245: merged; the main ruleset requires pr-tests, so the check was required at merge time.
- run=deliver-20261205T175937Z round 3: BUG-04 and TEST-10 plans self-approved; manifest unions disjoint, so both built concurrently with no hold. TEST-10 merged #1246 (13ba2d37), BUG-04 merged #1247 (f7663c06); both auto-Done runs succeeded, and both checkpoints passed (head 13ba2d37, head f7663c06).
- run=deliver-20261205T175937Z final boundary, step 1: follow-ups filed none. known-improvements read for TEST-10 (OPTIONAL only) and BUG-04 (its one RECOMMENDED finding was applied by the gate); unaddressed-comments read for both (none at merge).
- run=deliver-20261205T175937Z ingestion (final boundary): graph drained, nodes=0. item-status.sh items=54 nodes=0 done=11 to_verify=1 unmapped=42 link=0 labels-ignored=0; TEST-10 and BUG-04 read done on the tracker and are dropped. Nothing to dispatch; the run proceeds to its report.
- run=deliver-20261205T175937Z ingestion (final boundary): unmapped=42, every one at tracker status "cancelled", which reverse_status_mapping maps to null.
- run=deliver-20261205T175937Z ingestion (final boundary): feature_map.md and project_state.json left untouched; registered=none, so no register publish. Map valid (54 rows, 54 edges), 0 wave and 0 checkpoint proposals.
- run=deliver-20261205T175937Z ingestion (final boundary): five merged feature heads remain on origin (BUG-01, BUG-04, TEST-08, TEST-09, TEST-10) and draft PR 84 (chore/fixture-plan-review) is open; none belongs to a node and none was acted on.
- run=deliver-20261205T175937Z framework defect: inside TEST-10's plan-verdict dispatch, `planned-tests.sh ids` was refused by the permission layer (UNAVAILABLE), so criterion coverage was read by eye. Reported in the run report, not filed in the project tracker.
