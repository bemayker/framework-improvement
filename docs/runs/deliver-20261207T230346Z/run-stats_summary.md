# Run statistics, run

Generated 2026-12-07 23:19 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 21 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 15m34s | 236 | 513 | 2.5 | 15 | 196.5K |  | 248.0K |  | 0.931 | claude-opus-5-5 | 41/33/114 (exec 72% of wall) | 3.80/2.52/1.99 |  |

Wall is this run's last step end minus its first step start; steps sum to 15m35s.

Exec turns took 11m13s of round trip (command plus model time, ADR 0006 section 2): 72% of wall.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a22e6a17a35314539 | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 2/1/2 | 1.00/2.00/6.00 | 3.6K | 53.6K | 62.5K | 0.806 | claude-fable-5-2 |  |
| agent-a22ea90a6668c6ade | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 2/1/2 | 4.00/2.00/3.00 | 5.0K | 52.4K | 58.8K | 0.854 | claude-fable-5-2 |  |
| agent-a2b9351ac14950d2e | mayker-dev:builder | deliver | 5 | 5 | 4 | 1.0 | 2/1/1 | 1.00/1.00/1.00 | 1.2K | 41.9K | 45.9K | 0.845 | claude-sonnet-5-5 |  |
| agent-a3690db2048322975 | mayker-dev:builder | deliver | 5 | 6 | 7 | 1.4 | 1/1/3 | 1.00/2.00/1.33 | 4.3K | 46.2K | 52.1K | 0.86 | claude-sonnet-5-5 |  |
| agent-a66e77609ca576581 | mayker-dev:reviewer | deliver | 5 | 3 | 23 | 11.5 | 2/0/0 | 11.50/n/a/n/a | 6.8K | 48.5K | 71.5K | 0.573 | claude-opus-5-5 |  |
| agent-a67e70f1a4afe175d | mayker-dev:builder | deliver | 5 | 5 | 13 | 3.25 | 2/1/1 | 5.50/1.00/1.00 | 2.4K | 52.2K | 59.0K | 0.825 | claude-sonnet-5-5 |  |
| agent-a6f8fd9bedbce6ebb | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 3.00/5.00/1.00 | 5.6K | 55.7K | 64.7K | 0.846 | claude-sonnet-5-5 |  |
| agent-a76736c8247c0d51c | mayker-dev:planner | deliver | 5 | 11 | 31 | 3.1 | 1/2/7 | 1.00/1.00/4.00 | 13.0K | 83.5K | 99.0K | 0.907 | claude-opus-5-5 |  |
| agent-a778a2d2adb4f4911 | mayker-dev:builder | deliver | 5 | 15 | 30 | 2.31 | 1/1/11 | 3.00/10.00/1.55 | 10.4K | 68.4K | 77.8K | 0.937 | claude-sonnet-5-5 |  |
| agent-a7a24b2ab4ebf996b | mayker-dev:reviewer | deliver | 5 | 6 | 22 | 5.5 | 4/0/0 | 5.50/n/a/n/a | 7.4K | 55.1K | 69.2K | 0.791 | claude-opus-5-5 |  |
| agent-a822bd145e66bdbd5 | mayker-dev:builder | deliver | 5 | 11 | 34 | 3.4 | 2/4/4 | 7.50/3.75/1.00 | 11.0K | 68.8K | 78.0K | 0.915 | claude-sonnet-5-5 |  |
| agent-a8d5eb3711dd7b925 | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 0/2/3 | n/a/1.50/4.33 | 5.1K | 56.9K | 64.1K | 0.85 | claude-fable-5-2 |  |
| agent-a967add82ee3705c9 | mayker-dev:builder | deliver | 5 | 6 | 7 | 1.4 | 1/1/3 | 1.00/2.00/1.33 | 3.6K | 45.3K | 50.7K | 0.863 | claude-sonnet-5-5 |  |
| agent-a9df6e534c8ecaaf0 | mayker-dev:builder | deliver | 5 | 9 | 25 | 3.12 | 2/2/4 | 4.00/5.00/1.75 | 7.2K | 64.3K | 73.9K | 0.872 | claude-sonnet-5-5 |  |
| agent-aa1e8c651d7830f27 | mayker-dev:orchestrator | deliver | 8 | 4 | 7 | 2.33 | 3/0/0 | 2.33/n/a/n/a | 6.6K | 51.3K | 59.9K | 0.708 | claude-fable-5-2 |  |
| agent-aa225bdb97f64b802 | mayker-dev:orchestrator | deliver | 3 | 13 | 39 | 3.25 | 1/4/6 | 1.00/2.00/3.83 | 11.5K | 102.7K | 121.4K | 0.909 | claude-fable-5-2 |  |
| agent-ab0ad78a996c5cf2c | mayker-dev:planner | deliver | 5 | 11 | 36 | 3.6 | 1/2/6 | 7.00/1.50/2.50 | 18.3K | 91.0K | 110.6K | 0.903 | claude-opus-5-5 |  |
| agent-ad681ab7a0bb7ec9c | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 670 | 40.3K | 47.7K | 0.716 | claude-sonnet-5-5 |  |
| agent-ae8abf63febb8417d | mayker-dev:builder | deliver | 5 | 12 | 22 | 2.0 | 1/1/8 | 4.00/4.00/1.62 | 6.2K | 64.4K | 71.9K | 0.924 | claude-sonnet-5-5 |  |
| agent-aeb8b2a41ffaeed14 | mayker-dev:builder | deliver | 5 | 6 | 17 | 3.4 | 2/1/2 | 6.50/2.00/1.00 | 3.2K | 56.8K | 64.7K | 0.849 | claude-sonnet-5-5 |  |
| agent-af99d0f85d29efd7a | mayker-dev:planner | deliver | 5 | 10 | 32 | 3.56 | 1/1/6 | 9.00/2.00/2.17 | 15.0K | 90.8K | 111.3K | 0.877 | claude-opus-5-5 |  |

**21 dispatch(es)** in `deliver` (mayker-dev:builder 11, mayker-dev:orchestrator 5, mayker-dev:planner 3, mayker-dev:reviewer 2): median ctx max 64.7K, peak 121.4K, 0 above the auto threshold (80% of the serving model's window). Distribution: 45.9K, 47.7K, 50.7K, 52.1K, 58.8K, 59.0K, 59.9K, 62.5K, 64.1K, 64.7K, 64.7K, 69.2K, 71.5K, 71.9K, 73.9K, 77.8K, 78.0K, 99.0K, 110.6K, 111.3K, 121.4K.

**All runs:** 1 run(s), wall 15m34s (sum of per-run walls, idle time between runs excluded), 236 turns, 513 tool calls, 196.5K output tokens, cache hit 0.931.

Turn classes across every bucket, read / edit / exec: 41/33/114 turns, 3.80/2.52/1.99 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 11m13s of round trip (command plus model time, ADR 0006 section 2): 72% of wall.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
