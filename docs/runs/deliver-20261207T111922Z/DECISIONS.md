# Decisions (cross-cutting): deliver-20261207T111922Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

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
