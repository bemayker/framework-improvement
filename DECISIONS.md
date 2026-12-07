# Decisions (cross-cutting)

Autonomous-run decisions that affect more than one item (`autonomy.md` Section 3). Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

- 2026-09-03 [run deliver-20260903T125824Z] Added the edge TEST-08 depends_on TEST-05 to `.claude/feature_map.md` (row now `[TEST-04, TEST-05]`). Rationale: the TEST-08 plan consumes `GET /api/version`, which TEST-05 shipped, so it is a direct runtime dependency the schema's "direct dependencies only" rule wants recorded; TEST-05 is done, so the edge changes no readiness and no schedule.
- 2026-09-03 [run deliver-20260903T125824Z] Dispatched TEST-07 and TEST-08 concurrently in round 1 with no serialization hold. Rationale: TEST-07's whole-feature file set is under `backend/` and the union of every phase of TEST-08's File Manifest is under `frontend/src/`, `e2e/` and `.claude/artifacts/TEST-08/`; the only flagged pair involving TEST-07 is TEST-06, which is merged (PR #23), so nothing live overlaps.
- 2026-09-03 [run deliver-20260903T125824Z] Kept the `test_checkpoint` flags as written (TEST-07 and TEST-08 both `✅`, no new candidates). Rationale: the two are the graph's only sinks, no remaining item unblocks three or more rows, and a `✅` is never cleared by a recomputation.
- 2026-09-03 [run deliver-20260903T125824Z] TEST-07 merged first (PR #26 → ffbfc12); its test_checkpoint fired and passed (79 backend, 26 frontend tests on main), so admission stays open; readiness recomputed: no item newly unblocked (TEST-08 already in flight at 6.9, nothing else remains). Rationale: deliver 6.10 step 3 and Section 5.
- 2026-09-03 [run deliver-20260903T125824Z] TEST-08 merged second (PR #25 → a9695cc); its test_checkpoint fired on the integrated main (both merges present). Graph empty: no item remains, run proceeds to the report. Rationale: deliver 6.10 and Section 8.

- 2026-09-14 [deliver-20260914T095103Z] Run started under Autonomy `autonomous`; graph nodes FEAT-1, TEST-07, TEST-08 (all other items Done). Rationale: Section 2 skipped, `.claude/project_state.json` already present; rule stamps, status mapping and feature map all validated clean at Load Context.
- 2026-09-14 [run] Serialize TEST-07's build after FEAT-1's merge; dispatch TEST-07's plan concurrently. Rationale: both register a router in backend/app/main.py and edit backend/tests/unit/test_main_unit.py (whole-manifest union, MDF-048); a plan writes only its artifact directory so the plan phase carries no overlap.
- 2026-09-14 [run] Resolved FEAT-1 as plan_review rather than in_review despite the shared "to test" tracker status. Rationale: the branch carries plan commits only and PR #36 is a green draft; the read-back collision is tolerated by design and branch state is the disambiguator.
- 2026-09-14 [run] Dispatch order wave-ascending among ready items: FEAT-1 and TEST-07 (wave 2) then TEST-08 (wave 3); TEST-08 dispatched in the same round because no lower-wave item was ready for a build slot (TEST-07 held by the serialization above). Wave is an ordering key, never a gate.
- 2026-09-14 [TEST-07] Precondition in the 2026-09-07 tracker comment ("do not run /deliver until the revert has merged") verified satisfied: revert 0ac6818 (#29) is on main. Comment is a process note, not a feature change.
- 2026-09-14 [TEST-08] Tracker correction comment overrides acceptance criterion 2: the version is fetched from the backend at runtime via the existing GET /api/version (shipped by TEST-05), never from package.json. Carried into the planner dispatch verbatim.

## Run deliver-20261207T111922Z

- [run] ingestion: nodes=BUG-04,BUG-01,TEST-10,TEST-09,TEST-08 from item-status.sh (items=12 nodes=5 done=7 to_verify=0 unmapped=0). Scope: whole backlog; local TEST-01, TEST-03, TEST-04, TEST-05 are done.
- [run] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo). BUG-01 is a node and is built.
- [run] registered=none: every node already has a registry entry and a map row; feature_map.md valid (54 rows, 55 edges); no register publish due.
- [run] Resume: all five nodes start at Section 6.1; no feature/* remote branch, no PR, no plan artifact and no surviving worktree.
- [run] Round 1: TEST-09 ∥ TEST-08 ∥ BUG-01 (cap 3), wave 2 first, then wave 3 by longer chain (TEST-08 chain=2, BUG-01 chain=1, BUG-04 none).
- [run] BUG-04 held: fourth against cap 3, and serialized behind TEST-08 on the unconditional shared-risk note (LandingPage.tsx). The same note serializes BUG-04 against TEST-10.
- [run] TEST-09 and BUG-01 planned concurrently: shared-risk note conditional on both manifests listing backend/app/main.py; re-check before either build, TEST-09 first on overlap.
- [run] TEST-10 not ready: blocked by TEST-08 and TEST-09.
- [run] Round 1 builds: BUG-01 ∥ TEST-09 ∥ TEST-08 — whole-manifest file sets disjoint (orchestrator plan verdicts), so no serialization; the conditional main.py note did not fire (TEST-09 does not list main.py).
- [run] Merged: BUG-01 #1321 (62abbaf7, to_verify: deployed-only repro), TEST-09 #1322 (532190a6), TEST-08 #1323 (70851f61). Checkpoints: BUG-01 pass at head=62abbaf7; TEST-08 pass at head=70851f61 (merged=TEST-09,TEST-08).
- [run] BUG-04 admitted to planning after BUG-01 freed a slot (plans always parallel); build still held behind TEST-08 until the manifests were compared.
- [run] wave-boundary=2 follow-ups: none filed — no RECOMMENDED finding left unapplied (TEST-08's was applied by its gate), no comment unaddressed at merge; OPTIONAL findings stay on their PRs.
- [run] wave-boundary=2 ingest: nodes=BUG-04,TEST-10; registered=none; map valid (54 rows, 55 edges), 0 proposals. BUG-04 resumes at 6.2. TEST-10 admitted to planning beside BUG-04 (deps TEST-08, TEST-09 done; wave 4 taken because nothing lower is waiting). Build serialization of BUG-04/TEST-10 decided on the whole-feature manifests, BUG-04 first on overlap.
- [run] Publish wave-2: https://github.com/bemayker/framework-improvement/pull/1324 merged (class framework; pr-tests docs-only, tiers skipped).
- [run] BUG-04 and TEST-10 built concurrently: whole-feature manifests disjoint (BUG-04 NoteForm only; TEST-10 version client, AppFooter, LandingPage.test); the map's LandingPage.tsx note did not fire.
- [run] Merged: BUG-04 #1325 (69d26ad8; Repro: before fail -> after pass), TEST-10 #1326 (7471a57b). Checkpoints: BUG-04 pass at head=69d26ad8; TEST-10 pass at head=7471a57b.
- [run] Final boundary (waves 3-4 drained): follow-ups none filed (BUG-04's two RECOMMENDED findings applied by its gate; no comment unaddressed at merge). Re-ingest: nodes=0 done=11 to_verify=1 (BUG-01) unmapped=42 (cancelled); registered=none; map valid, 0 proposals. Run proceeds to Section 8.
