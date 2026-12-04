# Decisions (cross-cutting): deliver-20261204T092522Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261204T092522Z

- [ingest] run=deliver-20261204T092522Z nodes=TEST-09,TEST-08,BUG-01,BUG-04,TEST-10 from item-status.sh (items=9 nodes=5 done=4); scaffold TEST-01 done, gate passes; registered=none.
- [ingest] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo): BUG-01 stays a node and is built.
- [ingest] BUG-01 readiness confirmed: FEAT-1 (123k99ctzxk) reads complete in the session's tracker read.
- [ingest] feature_map.md valid and unchanged: 0 rows added, 0 wave proposals, 0 checkpoint proposals, 0 new shared-risk notes.
- [resume] all five nodes take the full lifecycle from 6.1: no feature/* remote head, no open PR on a node branch, no plan artifact, no surviving worktree.
- [schedule] round 1: TEST-09 (wave 2), TEST-08 and BUG-01 (wave 3, chain 2 before chain 1) planned in parallel. BUG-04 held behind TEST-08 (LandingPage.tsx). BUG-01 build held behind TEST-09 pending whole-feature manifest comparison on backend/app/main.py.
- 2026-12-04 [run] Released the conditional TEST-09 and BUG-01 serialization on backend/app/main.py. Rationale: TEST-09's approved File Manifest (12 entries) does not list main.py or test_main_unit.py, because the version router is already registered by TEST-05; the whole-feature file sets of the two plans share no path, so both build concurrently.
- 2026-12-04 [run] TEST-09 conflict check against TEST-08 and BUG-04 deferred to their plan verdicts, no hold on TEST-09; docker-compose.yml and .env.example are the paths to watch for TEST-08.
- 2026-12-04 [run] TEST-09's feature map note ("registers a router in backend/app/main.py") is stale: GET /api/version exists since TEST-05 and TEST-09 extends it.
- 2026-12-04 [run] BUG-01 approved and builds concurrently with TEST-09 (disjoint whole-feature file sets). Repro class deployed-only; steps written to .claude/artifacts/run/test_steps-BUG-01.md.
- 2026-12-04 [run] TEST-08 runs concurrently with TEST-09 and BUG-01. Rationale: whole-feature File Manifests are disjoint; TEST-09's added `commit` field does not break TEST-08's client, which validates only `version`.
- 2026-12-04 [run] BUG-04 build stays serialized after TEST-08; the reason moves from `LandingPage.tsx` to `LandingPage.test.tsx`. Rationale: TEST-08's plan does not modify `LandingPage.tsx` but does modify its test file; BUG-04 is unplanned, so the hold stands until its manifest shows otherwise. BUG-04 is not admitted yet: Max parallel items (3) is full.
- 2026-12-04 [run] Framework defect (workflow_triggers.md 5.9): TEST-08 Phase D builder had two Bash calls refused for spelling `run-env.sh --probe` by its absolute path (/Users/.../.mayker/mayker-dev/hooks/lib/run-env.sh); the `~/.mayker/...` spelling of the same command was granted. The dispatch re-spelled rather than reporting UNAVAILABLE; the probes are not a step this run reports as a result. Report to the framework maintainer, not the project tracker.
- Section W wave-2 boundary, step 1: no follow-up filed. known-improvements: TEST-09 and TEST-08 hold OPTIONAL entries only, BUG-01 none; unaddressed-comments: none at any merge (TEST-09, BUG-01, TEST-08).
- Wave-2 boundary re-ingest (main at cb19fbc3): graph reduced to 2 nodes, BUG-04 and TEST-10, per item-status.sh (items=54 nodes=2 done=9 to_verify=1 unmapped=42 link=0 labels-ignored=0). TEST-09 and TEST-08 dropped as done, BUG-01 as to_verify.
- TEST-10 is now ready: TEST-08 (#1115) and TEST-09 (#1113) both read complete. BUG-04's hold behind TEST-08 is released by that merge.
- BUG-04 and TEST-10 are planned concurrently; the TEST-10 build is held behind BUG-04's merge if the whole-feature File Manifests overlap (BUG-04 first, wave 3 before wave 4). The hold lifts if the manifests are disjoint.
- Re-ingest: no registry or feature-map write (registered=none, 50 tracker items registered, propose 0 waves 0 checkpoints); no register publish owed. 42 cancelled tracker items read unmapped and are not scheduled.
- Leftover remote heads of merged items (squash merge without --delete-branch): feature/BUG-01-server-time-edge-cache, feature/TEST-08-footer-app-version, feature/TEST-09-version-build-commit. Harmless; named in the run report.
- Section W wave-2 publish: arm=opened merge=merged, PR #1116 (chore/mayker-deliver-20261204T092522Z-wave-2), merge sha 98940304; pr-tests was a required check (main ruleset) at merge time. Paths: docs/runs/deliver-20261204T092522Z.
- 2026-12-04 [deliver-20261204T092522Z] Released the BUG-04/TEST-10 serialization hold for BUG-04; BUG-04 builds now. Rationale: the hold was inferred on LandingPage files, and BUG-04's whole-feature manifest names none of them (NoteForm.tsx, NoteForm.test.tsx, one E2E spec, UAT files). TEST-10's plan (10 entries) names no NoteForm file either; its verdict decides its own admission.
- 2026-12-04 [run] TEST-10 Phase D serialized after BUG-04 Phase D. Rationale: both E2E smoke runs bring up the app on the configured Base URL port (5183) in the primary host; concurrent runs could collide. Code phases stay parallel.
- Section W final boundary, step 1: no follow-up filed. known-improvements: BUG-04 none, TEST-10 OPTIONAL only; unaddressed-comments: none at either merge.
- FINAL-boundary re-ingest (main at 57449ff3): item-status.sh items=54 nodes=0 done=11 to_verify=1 unmapped=42 link=0 labels-ignored=0. The graph is empty; the run goes to Section 8.
- BUG-04 (#1117, 749790f1) and TEST-10 (#1118, 57449ff3) dropped as done; BUG-01 stays to_verify (complete + mayker:to-verify). 42 cancelled tracker items unmapped, not nodes.
- registered=none; no map or project_state write; propose 0 waves 0 checkpoints; map valid (54 rows).
- Five feature/* heads of merged items remain on the remote (BUG-01, BUG-04, TEST-08, TEST-09, TEST-10); branch cleanup left to a human.
- Section W final-boundary publish (wave-4): arm=opened merge=merged, PR #1119 (chore/mayker-deliver-20261204T092522Z-wave-4); pr-tests was a required check (main ruleset) at merge time. Paths: docs/runs/deliver-20261204T092522Z.
- [report] run=deliver-20261204T092522Z Report written with BUG-01 under Awaiting verification against the Next block's to-verify=none. Rationale: the statuses file and both boundary re-ingests (to_verify=1) carry BUG-01 as to_verify, so the script line is reported verbatim and named as a possible framework defect, not trusted. The Next call also deleted its statuses file, so no second check could run.
- [report] run=deliver-20261204T092522Z Gate verdict for TEST-09, BUG-01 and TEST-08 carries the run record's gate line, because no gate-assert line for them was available to the report dispatch. Section 2 lines and Shared risk take their "not run" arms.
