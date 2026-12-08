# Decisions (BUG-01, after its final push): deliver-20261208T100419Z

The entries `.claude/artifacts/BUG-01/decisions.md` received after the last push of its branch (0013f0df), the head its pull request merged. The entries before them reached the default branch in that file.

- PR: #1360 opened as draft; PR label: #1360 mayker:in-progress; gate: verdict recorded for this push (head 0013f0d: full).
- 2026-12-08 [BUG-01] Merge verdict: merge PR #1360 (run=deliver-20261208T100419Z, head 0013f0d, method squash). Rationale: all five conditions of autonomy.md Section 5 hold. (1) Self-review `VERDICT: PASS blocking=0 recommended=0 optional=2`, the 2 optional findings carried in the PR's Known improvements; refactor gate no findings (7 files examined). (2) `ci-poll.sh` line read after the ready conversion: `verdict=green next=none failed=0 poll=1`, 7/7 checks; PR is OPEN, not draft, MERGEABLE, mergeStateStatus CLEAN. (3) Criteria 1 and 2 met (repro before fail and after pass on `pytest -k cache_control`; push gate full at head 0013f0d: pytest 50 passed, 0 failed, 14 skipped, vitest 26 passed); criterion 3 is by its own wording a human check on the deployed environment after deploy, so it cannot precede the merge and is satisfied as far as an implementation can satisfy it (the no-store header plus the per-request freshness test). (4) PR inline 0, conversation 0, reviews 0, no change request; the 1 tracker comment is this run's own PR-link comment, not actionable. (5) Escalation bar not triggered: one response header and a recreated read-only endpoint, no migration, undone by a revert PR.
- 2026-12-08 [BUG-01] Left for a human after merge and deploy: criterion 3, the deployed curl pair in `e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md`. Rationale: no local tier reaches the edge cache, so the run reports it as an open manual UAT step and does not claim it verified.
- Merged: PR #1360 squash 1db1b76f.
- auto-done: run 48038352307 succeeded
- [checkpoint] due=yes items=BUG-01 head=1db1b76f verdict=pass (pytest 50 passed 14 skipped; vitest 26 passed)
- Standards provenance: 7 dispatches, both always-on self-reported by 3 of 7 (self-reported), 0 unbacked claims, 0 mismatches.
- Tracker: complete with the pre-existing mayker:to-verify tag kept (criterion 3 is a deployed human check).
