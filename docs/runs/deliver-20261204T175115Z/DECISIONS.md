# Decisions (cross-cutting): deliver-20261204T175115Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261204T175115Z

- [ingest] run=deliver-20261204T175115Z nodes=BUG-04,BUG-01,TEST-10,TEST-09,TEST-08 (item-status.sh: items=11 nodes=5 done=6 to_verify=0 unmapped=0 link=0 labels-ignored=1). BUG-05 (complete) and the cancelled items were not re-fetched; none is a dependency of a node.
- [ingest] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo); BUG-01 is built.
- [ingest] registered=none; feature_map.md not written: all five nodes have a row and a registry entry, the map validates (54 rows, 55 edges), feature-map-propose.sh returned 0 wave and 0 checkpoint proposals.
- [ingest] shared-risk re-analysis: no node row has an empty cell; nothing inferred or written.
- [resume] all five nodes start at Section 6.1: no remote feature branch, no open PR, no plan artifact, no worktree. Reset 9c18fc97 removed the previous run's code for these items, so merged a59db9f6 is not finished work.
- [schedule] round 1 order by wave, then chain: TEST-09 (wave 2), TEST-08 (wave 3, chain 2), BUG-01 (wave 3, chain 1). BUG-04 held behind TEST-08 (LandingPage.tsx). BUG-01 build held behind TEST-09 only if both File Manifests list backend/app/main.py. TEST-10 waits on TEST-08 and TEST-09 and is serialized against BUG-04.
- [run] 6.1 step 1 deviation: TEST-09, TEST-08 and BUG-01 each hold 50+ `mayker-dev: PR opened` bot comments ahead of any human comment, 25 per page. This session read two pages per item (all bot notes) and handed the rest of each thread to its planner to page and filter, rather than carry 6+ pages per item into the scheduler's context. The planner applies the newest-first override rule and records actionable comments in the plan's Re-Plan Feedback.
- [merge] BUG-01 merged (PR #1149 → 224bd211) as deployed-only, labelled mayker:to-verify; tracker complete + tag mayker:to-verify (not verified until a human removes the label). TEST-09 merged (PR #1150 → f7f18bf7). TEST-08 merged (PR #1151 → 0387203f); its test_checkpoint passed at head 0387203f (pytest 62 passed 14 skipped, vitest 36 passed).
- [boundary wave-2] Follow-ups filed: none. Sources read for BUG-01, TEST-09, TEST-08: known improvements all OPTIONAL, no comment left unaddressed at merge.
- [ingest, Section W step 2, wave 2 drained] Re-ingested the whole backlog at main f7f18bf7 (50 tracker items plus 4 local-only files). Nodes are TEST-08, TEST-10 and BUG-04 per `item-status.sh` (items=54 nodes=3 done=8 to_verify=1 unmapped=42 link=0 labels-ignored=0); TEST-09 dropped as done and BUG-01 as to_verify.
- [ingest] unmapped=42 are all `cancelled` (reverse_status_mapping → null), dropped and not scheduled. The first ingestion listed only 11 items, so its unmapped=0 is not comparable.
- [ingest] registered=none; no new tracker item; map valid (54 rows, 55 edges); 0 wave, 0 checkpoint proposals; shared-risk re-run over the two empty cells (FEAT-18, FEAT-22, both cancelled) wrote nothing.
- [schedule] BUG-04 (wave 3) is ready now that TEST-08 is merged. TEST-10 (wave 4) is ready now that TEST-08 and TEST-09 are done, but is serialized behind BUG-04 if their File Manifests overlap (the map flags the pair). Plans run in parallel.
