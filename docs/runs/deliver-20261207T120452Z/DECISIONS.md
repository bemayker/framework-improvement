# Decisions (cross-cutting): deliver-20261207T120452Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261207T120452Z

- [run] `3.orchestrator` Graph: nodes TEST-08, TEST-09, TEST-10, BUG-01, BUG-04 from item-status.sh (items=54 nodes=5 done=7 to_verify=0 unmapped=42 link=0 labels-ignored=1). Edges TEST-08->TEST-10, TEST-09->TEST-10; no cycle. Scaffold TEST-01 done, gate passes.
- [run] `3.orchestrator` label-ignored=BUG-01 (mayker:to-verify on todo counts only on done); BUG-01 stays a node.
- [run] `3.orchestrator` unmapped=42 cancelled items dropped from the graph; none is a dependency of a node.
- [run] `3.orchestrator` TEST-02 in tracker (complete) and docs/issues (done) agree; resolved from tracker.
- [run] `3.orchestrator` Map reconcile: registered=none; 54 rows, 0 wave and 0 checkpoint proposals; nothing written.
- [run] `4.orchestrator` Resume: all five nodes start at 6.1; earlier merges #1322 #1323 #1325 #1326 undone by reset faa339f6 (#1329); no feature branch, open PR, plan artifact or worktree survives.
- [run] `5` Round 1 dispatches plans for TEST-09 (wave 2), TEST-08 (wave 3, longer chain), BUG-01 (wave 3). The orchestrator's map-note serialization (BUG-01 behind TEST-09 on backend/app/main.py) applies to builds only: Section 5 step 2 lets items in their plan phase always run in parallel, so the third slot is used for BUG-01's plan and the overlap is re-checked against File Manifests before any build.
- [run] `6.4` Session defect: the first Phase A/B handover-manifest calls for BUG-01, TEST-09 and TEST-08 omitted --section, --run-id and --subject (the deliver 6.4 example shows only --project/--id/--phase). The builders committed non-map subjects; the session amended each message to the Section 6 map subject (same trees: BUG-01 0c533898, TEST-09 18fa0c18, TEST-08 11118b11), re-ran BUG-01's repro after (pass) and TEST-09's Phase B tiers under run=. Every later manifest call carries all five values.
- [run] `6.2` TEST-08 plan verdict: planned-tests.sh ids UNAVAILABLE (refused by the permission layer, retried once); the orchestrator read the Criterion coverage table itself. Framework defect, reported on the run line.
- [run] `5` Serialization re-checked on File Manifests: TEST-09, BUG-01 and TEST-08 share no file (union of phases); all three built concurrently. BUG-04 waits for a slot (cap 3) and shares LandingPage.test.tsx / notes.ts risk with TEST-08.
- [run] `6.9` BUG-01 merged: PR #1330 squash 8de1d969 (orchestrator verdict merge; autonomy.md Section 5 conditions 1-5 held). Auto-done run 47818898030 succeeded; tracker reads complete + mayker:to-verify.
- [run] `6.2` BUG-01 Repro misclassified by the session as local-automated; the item text names the reproduction deployed-only (to_verify route). PR #1330 therefore carried no mayker:to-verify label; the tracker tag predates the run, so the item still reads as awaiting verification. Criterion 3 is unverified until a human checks the deployed environment and removes the tag.
- [run] `6.9` TEST-09 merged: PR #1331 squash 92755f32. Auto-done run 47818922357 succeeded; tracker reads complete.
- [run] `6.10` BUG-01 checkpoint: [checkpoint] due=yes items=BUG-01 head=92755f32 tip=origin/main@92755f32 verdict=pass (pytest 60 passed, 14 skipped; vitest 26 passed). TEST-09 not flagged.
- [run] `W` Wave 2 drained (TEST-09). Follow-ups: none — BUG-01 known improvements are OPTIONAL only; TEST-09 has none; no comment left unaddressed.
- [run] `3.orchestrator` (wave-2 boundary) Graph: nodes TEST-08, BUG-04, TEST-10 from item-status.sh (items=9 nodes=3 done=5 to_verify=1 unmapped=0 link=0 labels-ignored=0), over the 5 run-start nodes and the 4 local-only items; the other 45 tracker items carry their run-start verdicts on the session's unchanged-list read. One edge, TEST-08 -> TEST-10; no cycle.
- [run] `3.orchestrator` TEST-09 dropped as done (PR #1331). BUG-01 dropped as to_verify (PR #1330; complete + mayker:to-verify), left for a human to verify on the deployed environment.
- [run] `3.orchestrator` Map valid at main 92755f32 (54 rows, 55 edges); 0 wave and 0 checkpoint proposals; registered=none.
- [run] `3.orchestrator` Serialization: BUG-04 plans now; its build was held behind TEST-08 (notes.ts, LandingPage.test.tsx). TEST-10/BUG-04 kept serialized on LandingPage.tsx until both manifests exist.
- [run] `6.9` TEST-08 merged: PR #1332 squash ccb4df3b. Auto-done run 47819535188 succeeded; tracker reads complete. [checkpoint] due=yes items=TEST-08 head=ccb4df3b verdict=pass. TEST-08-db torn down.
