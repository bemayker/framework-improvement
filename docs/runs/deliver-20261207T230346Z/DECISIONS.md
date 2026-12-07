# Decisions (cross-cutting): deliver-20261207T230346Z

This run's section of the repository-root `DECISIONS.md`, which is cumulative across runs. Per-item decisions live in `.claude/artifacts/{ID}/decisions.md`.

## Run deliver-20261207T230346Z

- [ingest] run=deliver-20261207T230346Z nodes=BUG-04,BUG-01,TEST-10,TEST-09,TEST-08 (item-status.sh: items=12 nodes=5 done=7 to_verify=0 unmapped=0 link=0 labels-ignored=1). Statuses re-read per item from the tracker and from local frontmatter.
- [ingest] label-ignored=BUG-01 (mayker:to-verify on todo: the label counts only on done, so the item reads as todo). BUG-01 stays a todo node and is built.
- [ingest] The 42 tracker tasks at cancelled were not resolved as work items: reverse_status_mapping maps cancelled to null, and none is a dependency of a node.
- [ingest] TEST-02 exists in the tracker and in docs/issues/; under hybrid the tracker twin is authoritative (complete, so done and dropped). TEST-01, TEST-03, TEST-04, TEST-05 are local-only, all done.
- [ingest] registered=none: every node already has a features entry and a map row, so no register publish precedes the first dispatch. Map valid as it arrived (54 rows, 55 edges).
- [ingest] Proposal re-run: 0 wave proposals, 0 checkpoint proposals; authored cells left as they are.
- [ingest] Shared-risk re-run: 0 new notes. Existing pairs among nodes: TEST-09/BUG-01 (backend/app/main.py), TEST-08/BUG-04 (LandingPage.tsx), TEST-10/BUG-04 (LandingPage.tsx).
- [ingest] Planned order: TEST-09 and TEST-08, then BUG-01 (after TEST-09) and BUG-04 (after TEST-08), then TEST-10. Holds apply to builds only; plans run in parallel.
- [resume] All five nodes: full lifecycle from Section 6.1 (178 remote heads, 0 under feature/; no PR, no plan artifact, no worktree).
- [plan] TEST-09, TEST-08, BUG-01 planned in parallel and self-approved on the first verdict (no re-plan). BUG-04 held by the in-flight cap of 3; TEST-10 unready (depends on TEST-08, TEST-09).
- [schedule] BUG-01 and TEST-09 built concurrently: orchestrator confirmed no File Manifest overlap on the union of all phases (feature-map warning about backend/app/main.py does not apply; TEST-09 does not modify main.py).
- [repro] BUG-01 classed deployed-only (no edge cache locally; Test environments table empty). Steps at .claude/artifacts/run/test_steps-BUG-01.md.
- [env] BLOCKER: PATH resolves node to /Applications/ChatGPT.app/Contents/Resources/node ahead of /opt/homebrew/bin/node. That binary is team-signed with library validation and refuses rollup's ad-hoc-signed native module (ERR_DLOPEN_FAILED, "different Team IDs"), so Vitest cannot start under the default PATH. Confirmed: the same suite passes 32/32 with /opt/homebrew/bin first (run-env.sh --set PATH=...).
- [gate] The push test gate (uv run --directory backend pytest -q && npm --prefix frontend test, scope full) blocked BUG-01's and TEST-09's pushes on that Vitest startup error. Not bypassed; no settings or shell-profile change made. Every item's push runs the same full gate, so no item can be pushed from this machine until PATH is fixed.
- [run] Admission stopped after the two blocked pushes. Ended blocked: BUG-01 and TEST-09 parked at 6.6 (reviewed, refactor-gated, committed locally, unpushed); TEST-08 parked at 6.4 after Phase G (docs check, review, refactor gate and push remain); BUG-04 not started (planning 6.1 next); TEST-10 unready. A re-run resumes each from its branch and worktree.
- [session] Session error: the first Phase B/A handover manifests for BUG-01, TEST-09 and TEST-08 were generated without --section/--run-id/--subject, so those phases' tests lines carry no run= key; later manifests used the full call.
