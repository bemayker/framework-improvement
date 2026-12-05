# Decisions (cross-cutting): deliver-20261205T100723Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261205T100723Z

- [ingest] Graph has 5 nodes (TEST-08, TEST-09, TEST-10, BUG-01, BUG-04) of 54 items: 7 done, 42 cancelled (unmapped), no mayker:link item. registered=none, so no register publish.
- [ingest] BUG-01 carries mayker:to-verify while todo; the label counts only on done, so it is built.
- [resume] All five nodes start the full lifecycle at 6.1: reset db7ed11a (#1211) removed their code and artifacts from main. Their remote branches (PRs #1204, #1205, #1206, #1208 merged; #1210 closed) predate the reset and are not resumed from.
- [schedule] Serialize builds TEST-09/BUG-01 (backend/app/main.py), TEST-08/BUG-04 and TEST-10/BUG-04 (LandingPage.tsx), from shared_risk_notes; re-checked against plan manifests.
- [schedule] Round 1 plans TEST-09 (wave 2), TEST-08 (wave 3, longest chain), BUG-01 (wave 3, ID order) in parallel; plans may run concurrently despite the build conflicts. BUG-04 waits for a slot.
- [run] Tracker comment threads hold 50+ framework PR-opened notes per item; the human comments are paged out of the first read, so each planner pages its own item's full thread and records the non-framework comments in its plan's Re-Plan Feedback section (6.1 step 1 delegated to keep this session's context bounded).
- [run] Stale remote branches of BUG-01, TEST-08 and TEST-09 deleted (PRs #1204, #1206, #1205 merged, no open PR on them; commits preserved on the PR refs) and their stale local branches force-reset to origin/main, so 6.3 cuts each branch fresh from main and 6.6 pushes without a force.
- [schedule] Plans approved: BUG-01, TEST-08, TEST-09 (first pass each). Their File Manifests are disjoint (TEST-09 leaves backend/app/main.py alone; TEST-08 leaves LandingPage.tsx alone), so all three build in parallel at the cap of 3. BUG-04 waits for a slot; TEST-10 waits for TEST-08 and TEST-09.
- [merged-since] BUG-01, TEST-08, TEST-09: base=db7ed11a (forced) ref=origin/main@db7ed11a commits=0 overlap=0 verdict=clean
- [run] Session error: the first phase manifests (BUG-01 B, TEST-08 A, TEST-09 B) were generated without --section and --subject, so "Commit subject to produce" was blank. Builders chose subjects; TEST-08 and TEST-09 were amended locally to the build-feature Section 6 map (feat({ID}): implement frontend components / feat({ID}): implement backend) before any push; BUG-01's already matched. Every later manifest passes both flags.
- [run] Phase B builders for BUG-01 and TEST-09 ran the backend tiers without provisioning the Postgres backing service (DB-backed notes tests skipped or not run); the new tests need no database. The push gate's full suite is the observation of record for the DB-backed tier.
- [run] TEST-08 Phase D smoke run: UNAVAILABLE (refused: Permission to use Bash with command bash /Users/florianserneels/.mayker/mayker-dev/hooks/lib/run-env.sh --probe 5183 has been denied.; same for --probe 8010 and the run-env.sh --log TEST-08-backend / TEST-08-frontend server starts). Specs committed (0f867f59) but unrun locally; CI's E2E job is their first execution.
- [run] TEST-08 e2e-smoke tests line: UNAVAILABLE (refused: Permission to use Bash with command bash /Users/florianserneels/.mayker/mayker-dev/hooks/lib/run-dir.sh append-run .claude/artifacts/run handover/TEST-08-run.md '- tests: run=deliver-20261205T100723Z tier=e2e-smoke ...' has been denied.), refused in the dispatch and again on the session's one identical retry. Framework defect: shipped run-env.sh / run-dir.sh append-run calls refused under the shipped grants; reported for the framework maintainer, not the project tracker.
- [run] BUG-01 and TEST-09 documentation checks: no change (no endpoint lists, no new top-level dirs; README already names BUILD_COMMIT).

### Scheduling, and the Section W boundary for wave 3

- **TEST-10 admitted to 6.1 planning** after TEST-08 merged (scheduling round):
  - both `depends_on` are done (TEST-08 #1214, TEST-09 #1213);
  - 1 of 3 slots was in use;
  - no lower-wave item was ready.
  - TEST-10 is wave 4 and was taken while wave 3's BUG-04 was still in flight. Wave is an ordering key; planning writes only TEST-10's own artifacts.
- **TEST-10's build hold was lifted at its 6.2 plan verdict.** TEST-10 built concurrently with BUG-04 because:
  - the whole-feature File Manifest unions are disjoint;
  - BUG-04's branch diff touched none of TEST-10's files;
  - the graph's TEST-10/BUG-04 LandingPage.tsx pair did not apply, since neither plan edits that file.
- **Section W step 1 (follow-ups): none filed.** Both sources were read for the four items merged since the run started (TEST-09 #1213, BUG-01 #1212, TEST-08 #1214, BUG-04 #1215):
  - known-improvements: no unapplied RECOMMENDED finding. TEST-09's and TEST-08's gates applied theirs; BUG-01 and BUG-04 had none. The remaining entries are OPTIONAL or notes.
  - unaddressed-comments: none. Every PR had 0 comments, and the tracker threads hold framework notes only.
- **Section W step 2 (re-ingest, 3.orchestrator):** 54 items, identical to the first ingestion's set.
  - `registered=none`
  - `[item-status] items=54 nodes=1 done=10 to_verify=1 unmapped=42 link=0 labels-ignored=0`
  - `[propose] 54 rows, 0 wave proposals, 0 checkpoint proposals`
  - `[feature-map] valid (54 rows ...)`
  - No registry or map write.
  - The graph is reduced to TEST-10, which is in flight at 6.7 (PR #1216).
- **Section W step 3:** this wave-3 record is published as `docs/runs/deliver-20261205T100723Z`. The `pr-tests` requirement state at merge is recorded on the publish line.

### Final boundary (wave 4), Section W

- **Wave-3 record publish (Section L):**
  - Result: `[publish] arm=opened branch=chore/mayker-deliver-20261205T100723Z-wave-3 base=main head-was=main pr=https://github.com/bemayker/framework-improvement/pull/1217 policy=auto merge=merged remote=origin superseded=none`. It merged.
  - The publish line does not report whether `pr-tests` was a required check at merge time.
- **TEST-10:**
  - Merged as #1216 under the orchestrator's `merge` verdict.
  - The auto-Done run 47510999163 succeeded.
  - The checkpoint passed at 1bbb1297.
- **Section W step 1 (follow-ups):** none filed for TEST-10. Its review returned recommended=0, its refactor gate had no findings, and its PR and tracker have no human comment.
- **Section W step 2 (final re-ingest, 3.orchestrator):**
  - The re-read returned the same 54 items as the wave-3 re-ingest, none new: 50 tracker items on one page (`has_more=false`) plus 5 `docs/issues/` files, with TEST-02 in both.
  - `registered=none`.
  - `[item-status] items=54 nodes=0 done=11 to_verify=1 unmapped=42 link=0 labels-ignored=0`.
  - The 42 unmapped items are all `cancelled`, which maps to null. BUG-06 carries `mayker:to-verify` but is cancelled, so BUG-01 is the only to_verify.
  - No map or registry write: `[propose] 54 rows, 0 wave proposals, 0 checkpoint proposals`; the map is valid.
  - The graph is empty, so the run goes to Section 8.
