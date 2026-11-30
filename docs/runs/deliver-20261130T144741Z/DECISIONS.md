# Decisions (cross-cutting): deliver-20261130T144741Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261130T144741Z

- run=deliver-20261130T144741Z ingestion: 54 items resolved (50 tracker, 4 local-only); nodes=BUG-01,BUG-04,TEST-08,TEST-09,TEST-10 per item-status.sh ([item-status] items=54 nodes=5 done=7 to_verify=0 unmapped=42 link=0 labels-ignored=1). Scaffold TEST-01 done, gate passes.
- label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo). BUG-01 stays a node and is built.
- unmapped: 42 items read "cancelled", which maps to null in reverse_status_mapping; all dropped from the graph.
- Registry and map: registered=none; feature-map-validate valid (54 rows, 54 edges, waves 1-5); 0 wave proposals, 0 checkpoint proposals; 0 shared-risk notes inferred.
- Resume: every node takes the full lifecycle from 6.1 (0 feature/* heads among 146 remote heads, no worktree, no plan artifact).
- Order: TEST-09 (wave 2), then TEST-08, BUG-01, BUG-04 (wave 3; priority not read, tie broken by chain length), then TEST-10 (wave 4, blocked by TEST-08 and TEST-09).
- Serialization: build-phase holds BUG-01 behind TEST-09 (backend/app/main.py), BUG-04 behind TEST-08 and TEST-10 behind BUG-04 (LandingPage.tsx), re-evaluated on whole-feature File Manifests. Plans only write .claude/artifacts/{ID}/ and run in parallel (Section 5 step 2), so round 1 plans TEST-09, TEST-08 and BUG-01 in the 3 slots.
- Note: FEAT-1 reads done in the tracker but backend/app/routers/server_time.py is absent from main; BUG-01's plan must recreate the endpoint.
- 2026-11-30 [run] TEST-09 and BUG-01 not serialized. Rationale: whole-feature manifests share no path (12 and 10 entries, overlap 0); TEST-09 does not touch backend/app/main.py.
- 2026-11-30 [run] BUG-01 plan self-approved; plan recreates FEAT-1's /api/time slice (absent from main). Repro class deployed-only.
- 2026-11-30 [run] Tracker comments for TEST-09, TEST-08, BUG-01 read by each planner dispatch past the session's first 50 (all framework notes), to keep the session's context; TEST-09 1 human comment, TEST-08 2, BUG-01 0.
- 2026-11-30 [run] Merged: BUG-01 #1085 (dc395f4a, to_verify: complete + mayker:to-verify, deployed-only repro), TEST-09 #1086 (c5a5eb27, done), TEST-08 #1087 (e60ccb05, done). Checkpoints: BUG-01 pass at c5a5eb27, TEST-08 pass at e60ccb05; TEST-09 not-due.
- 2026-11-30 [run] Wave boundary 2 (Section W): follow-ups none filed: known-improvements source read for BUG-01 (none), TEST-09 (2 OPTIONAL only), TEST-08 (2 RECOMMENDED both applied by the gate); unaddressed-comments source read, none.
- 2026-11-30 [run] Session error corrected before push: TEST-08 Phase A dispatched with subject "implement frontend", amended locally to the map's "implement frontend components".
- run=deliver-20261130T144741Z W.2 re-ingestion (wave 2 boundary, main e60ccb05): tracker list 901524718831 read with include_closed, count=50 has_more=false, the same 50 items the registry holds; nothing filed since the first ingestion. registered=none, no map or registry write.
- run=deliver-20261130T144741Z W.2 statuses: [item-status] items=54 nodes=2 done=9 to_verify=1 unmapped=42 link=0 labels-ignored=0; nodes=TEST-10,BUG-04. TEST-08 and TEST-09 read done, BUG-01 reads to_verify (complete plus mayker:to-verify).
- run=deliver-20261130T144741Z W.2 proposal: 54 rows, 0 wave proposals, 0 checkpoint proposals; map valid (54 rows, 54 edges, waves 1-5).
- run=deliver-20261130T144741Z W.2 serialization: BUG-04 and TEST-10 builds held serial on the map's shared-risk notes (LandingPage.tsx), provisional until TEST-10's whole-feature manifest exists; BUG-04's manifest is NoteForm.tsx, NoteForm.test.tsx, its e2e spec and UAT files only. BUG-04 plan self-approved (repro local-automated, single named test); build started in .claude/worktrees/BUG-04 at e60ccb05; merged-since base=c5a5eb27 (forced) commits=1 overlap=0 verdict=clean.
- 2026-11-30 [run] Merged: BUG-04 #1089 (b837a027, done; repro before fail -> after pass), TEST-10 #1090 (c01a1efc, done). Checkpoints pass at b837a027 and c01a1efc.
- run=deliver-20261130T144741Z final boundary re-ingestion (main c01a1efc): nodes=none. [item-status] items=54 nodes=0 done=11 to_verify=1 unmapped=42 link=0 labels-ignored=0; tracker listing count=50 has_more=false, nothing filed since the wave-2 boundary. registered=none. Follow-ups: none (BUG-04 known improvements OPTIONAL only; TEST-10's RECOMMENDED finding applied by the gate; no unanswered comment).
- run=deliver-20261130T144741Z final boundary: Section W step 3's record publish folded into Section 8's report publish (same docs/runs path, plus the root DECISIONS.md), to avoid two consecutive publish PRs of the same directory.
- run=deliver-20261130T144741Z left for a human, outside this run's scope: 5 merged feature/* heads remain on origin (BUG-01, BUG-04, TEST-08, TEST-09, TEST-10); draft PR #84 (chore/fixture-plan-review) belongs to no work item.
