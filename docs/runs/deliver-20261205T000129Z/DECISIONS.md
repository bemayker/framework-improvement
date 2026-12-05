# Decisions (cross-cutting): deliver-20261205T000129Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261205T000129Z

- [ingest] run=deliver-20261205T000129Z nodes=5 (BUG-01, BUG-04, TEST-08, TEST-09, TEST-10) of 54 items resolved (50 tracker, 4 local-only); done=7, unmapped=42, link=0. Node set taken from item-status.sh, not from a reading of statuses.
- [ingest] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo). BUG-01 is a todo node and is built; the label stays on the tracker item for a human to remove.
- [ingest] unmapped=42 items (cancelled maps to null in reverse_status_mapping): BUG-02, BUG-03, BUG-06, CHORE-01 to CHORE-06, CHORE-1, FEAT-2 to FEAT-26, TEST-06, TEST-07, TEST-11 to TEST-15. Dropped from the graph; none is a dependency of a node.
- [ingest] registered=none; feature_map.md not written. No Section L register publish needed before the first dispatch.
- [ingest] feature-map-propose.sh: 54 rows, 0 wave proposals, 0 checkpoint proposals.
- [ingest] shared-risk re-run: 4 empty cells (FEAT-17, FEAT-18, FEAT-22, FEAT-23), all cancelled, no overlap inferred, nothing written.
- [schedule] serialize at build time TEST-09 and BUG-01 (backend/app/main.py router registration), TEST-08 and BUG-04, and TEST-10 and BUG-04 (frontend/src/components/LandingPage.tsx), to be confirmed against the File Manifests.
- [schedule] round 1 plans TEST-09, TEST-08 and BUG-01 in parallel (Max parallel items 3): Section 5 step 2 lets items in their plan phase always run in parallel, since plans only write .claude/artifacts/{ID}/. The build-time serialization above still holds. Order: wave ascending (TEST-09 at 2), then chain within wave 3 (TEST-08:2, BUG-01:1, BUG-04:0); BUG-04 waits for a free slot.
- [resume] all 5 nodes take Section 6.1: 0 feature/* heads on origin, no artifact directory, no worktree.
- [ingest] FEAT-1 reads done in the tracker but its code is absent from main after reset c5a6e64; BUG-01's plan must recreate server_time.py and its registration.
- [plan] TEST-09, BUG-01 and TEST-08 plans self-approved on first pass by the orchestrator; rationale and residual doubts in each item's decisions.md.
- [schedule] TEST-09 and BUG-01 not serialized: whole-manifest comparison (all phases) shows no shared path; TEST-09 does not touch backend/app/main.py, so the conditional shared risk does not apply. Both build concurrently.
- [schedule] TEST-08 builds beside both: frontend-only manifest, disjoint from the two backend items. BUG-04 stays held: TEST-08's manifest lists frontend/src/api/notes.ts and frontend/src/components/LandingPage.test.tsx, which BUG-04 plausibly touches; its plan waits for a free slot (Max parallel items 3, all in flight).
- [repro] BUG-01 classified deployed-only (edge cache exists only on the deployed host; no Test environments row). Its PR takes mayker:to-verify at handover.
- [merged-since] TEST-09, BUG-01, TEST-08: base=864ddf0b (forced) ref=origin/main@864ddf0b commits=0 overlap=0 verdict=clean.
- [merge] BUG-01 PR #1168 squash-merged (f3f6d2db) on the orchestrator's merge verdict; auto-done run 47453403803 succeeded; tracker now complete with tag mayker:to-verify (deployed-only, awaiting human verification on the deployed host).
- [merge] TEST-09 PR #1169 squash-merged (8b358399) on the orchestrator's merge verdict, after pr-mergeable re-read CLEAN once BUG-01 landed; auto-done run 47453637812 succeeded; tracker complete. TEST-09-db test container torn down.
- [checkpoint] BUG-01 test_checkpoint: due=yes head=8b358399 verdict=pass (pytest 59 passed 14 skipped; vitest 26 passed). TEST-09: not-due.
- [schedule] BUG-04 plan admitted into the freed slot on plan base 8b358399; its build stays held until TEST-08 (PR #1170) merges because of the notes.ts / LandingPage.test.tsx overlap. TEST-10 now waits only on TEST-08.
- [schedule] TEST-10 admitted for its plan phase after TEST-08 (#1170) and TEST-09 (#1169) merged, out of wave order (wave 4 while wave 3 holds BUG-04): no lower-wave item was ready for the free slot; wave is an ordering key, not a gate (deliver Section 5 step 2).
- [schedule] TEST-10 build serialized after BUG-04's merge; plans run in parallel. Both map rows flag frontend/src/components/LandingPage.tsx; the hold may lift early only if TEST-10's whole-feature manifest proves disjoint from BUG-04's (NoteForm.tsx, NoteForm.test.tsx, UAT files).
- [BUG-04] Build hold on TEST-08 released at 785fc3cb. Plan base 8b358399 predates that merge; the merged-since check runs at 6.4 with the base forced.
- [plan] BUG-04 plan self-approved on first pass by the orchestrator (criteria derived from the empty item's title; client-side guard only; E2E spec declined as non-discriminating). Rationale and residual doubts in the item's decisions.md. Repro class local-automated.
- [wave-boundary] Wave 2 drained (TEST-09 merged). Section W step 1: no follow-up filed; the three merged PRs (#1168, #1169, #1170) list only OPTIONAL known improvements, and no comment was unaddressed at merge.
- [ingest] Wave-2 boundary re-ingest: 54 items resolved (50 tracker, 4 local-only), nodes=TEST-10,BUG-04 per item-status.sh. TEST-08, TEST-09 dropped as done; BUG-01 as to_verify (complete with mayker:to-verify). 42 cancelled items dropped as unmapped. No reconcile write; feature-map-propose.sh returned 0 wave and 0 checkpoint proposals over 54 rows; map valid. registered=none.
- [ingest] BUG-04 tracker status reads on hold (ready_for_build): written by the session right after the approve verdict returned, which the ingestion dispatch observed before that verdict reached it; no ordering anomaly in fact.
