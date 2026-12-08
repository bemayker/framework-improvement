# Run statistics, run

Generated 2026-12-08 10:44 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 47 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 40m01s | 545 | 1113 | 2.34 | 15 | 410.7K |  | 365.0K |  | 0.95 | claude-opus-5-5 | 84/72/276 (exec 78% of wall) | 4.11/2.38/1.84 |  |

Wall is this run's last step end minus its first step start; steps sum to 40m02s.

Exec turns took 31m05s of round trip (command plus model time, ADR 0006 section 2): 78% of wall.

CI wait: 5m54s in `ci-poll.sh` calls; framework wall (wall less CI wait) 34m06s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a003ee6dee2930061 | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 5.00/1.00/1.00 | 2.4K | 52.4K | 58.0K | 0.858 | claude-sonnet-5-5 |  |
| agent-a01a4e2e5d63a5c30 | mayker-dev:orchestrator | deliver | 5 | 4 | 8 | 2.67 | 1/1/1 | 5.00/2.00/1.00 | 2.9K | 43.0K | 46.7K | 0.804 | claude-fable-5-2 |  |
| agent-a043b47375016e307 | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 1/1/4 | 2.00/2.00/2.00 | 4.6K | 55.2K | 63.2K | 0.871 | claude-sonnet-5-5 |  |
| agent-a05a445d83c156abd | mayker-dev:orchestrator | deliver | 5 | 7 | 21 | 3.5 | 1/1/3 | 1.00/2.00/5.33 | 5.0K | 60.1K | 70.4K | 0.863 | claude-fable-5-2 |  |
| agent-a09de0e12e0117ee3 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 404 | 36.7K | 40.0K | 0.637 | claude-sonnet-5-5 |  |
| agent-a0af4d79ccf371af2 | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 1/1/3 | 2.00/2.00/4.33 | 5.2K | 61.8K | 71.9K | 0.841 | claude-fable-5-2 |  |
| agent-a0b74424e6185c910 | mayker-dev:builder | deliver | 5 | 9 | 20 | 2.5 | 1/4/3 | 6.00/2.50/1.33 | 7.0K | 61.7K | 69.8K | 0.898 | claude-sonnet-5-5 |  |
| agent-a11a86cf884c8e7d5 | mayker-dev:builder | deliver | 5 | 8 | 13 | 1.86 | 2/2/3 | 2.00/2.00/1.67 | 5.8K | 55.0K | 62.4K | 0.889 | claude-sonnet-5-5 |  |
| agent-a12d9c7df91c1096c | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 604 | 40.4K | 47.8K | 0.716 | claude-sonnet-5-5 |  |
| agent-a1d3e2e167ca2c447 | mayker-dev:reviewer | deliver | 5 | 5 | 24 | 6.0 | 4/0/0 | 6.00/n/a/n/a | 10.2K | 55.3K | 70.6K | 0.778 | claude-opus-5-5 |  |
| agent-a23585a6dde5c4006 | mayker-dev:orchestrator | deliver | 5 | 10 | 28 | 3.11 | 1/3/5 | 6.00/1.33/3.60 | 10.9K | 101.2K | 121.6K | 0.893 | claude-fable-5-2 |  |
| agent-a28df0eb8d83a950f | mayker-dev:builder | deliver | 5 | 13 | 25 | 2.08 | 1/1/9 | 4.00/3.00/1.89 | 5.1K | 63.0K | 68.7K | 0.932 | claude-sonnet-5-5 |  |
| agent-a33c3d12deaf333e5 | mayker-dev:builder | deliver | 5 | 6 | 14 | 2.8 | 2/1/2 | 3.50/5.00/1.00 | 5.9K | 57.4K | 67.5K | 0.843 | claude-sonnet-5-5 |  |
| agent-a34de38b048459a15 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 795 | 40.6K | 48.1K | 0.715 | claude-sonnet-5-5 |  |
| agent-a3523c36e962c246d | mayker-dev:planner | deliver | 5 | 13 | 32 | 2.67 | 2/3/6 | 5.00/1.33/2.00 | 17.7K | 89.1K | 109.5K | 0.905 | claude-opus-5-5 |  |
| agent-a39d8ee2d6e875f59 | mayker-dev:planner | deliver | 5 | 8 | 25 | 3.57 | 0/1/6 | n/a/2.00/3.83 | 14.1K | 81.9K | 98.5K | 0.871 | claude-opus-5-5 |  |
| agent-a4b245ce01e0e2d72 | mayker-dev:builder | deliver | 5 | 6 | 22 | 4.4 | 2/1/2 | 5.00/10.00/1.00 | 7.4K | 61.9K | 71.7K | 0.843 | claude-sonnet-5-5 |  |
| agent-a4b9ff0211fa8317b | mayker-dev:planner | deliver | 5 | 10 | 26 | 2.89 | 1/1/6 | 7.00/2.00/1.67 | 10.4K | 81.2K | 101.7K | 0.875 | claude-opus-5-5 |  |
| agent-a57f550a7380b17a2 | mayker-dev:orchestrator | deliver | 3 | 11 | 26 | 2.6 | 1/3/5 | 4.00/1.33/3.40 | 10.1K | 100.6K | 121.8K | 0.89 | claude-fable-5-2 |  |
| agent-a5a962ec3d34d4092 | mayker-dev:builder | deliver | 5 | 10 | 24 | 2.67 | 1/3/5 | 4.00/3.33/2.00 | 6.9K | 64.5K | 73.4K | 0.886 | claude-sonnet-5-5 |  |
| agent-a5c1a2fd395e71ff9 | mayker-dev:builder | deliver | 5 | 9 | 24 | 3.0 | 2/2/4 | 4.50/5.50/1.00 | 7.2K | 62.1K | 69.5K | 0.9 | claude-sonnet-5-5 |  |
| agent-a5cdd6eae0f56863b | mayker-dev:planner | deliver | 5 | 14 | 39 | 3.0 | 2/2/8 | 7.00/1.50/2.00 | 20.1K | 92.6K | 111.9K | 0.924 | claude-opus-5-5 |  |
| agent-a62a5cdb5f5385418 | mayker-dev:builder | deliver | 5 | 7 | 9 | 1.5 | 2/1/3 | 1.50/2.00/1.33 | 4.9K | 47.3K | 53.8K | 0.878 | claude-sonnet-5-5 |  |
| agent-a66ea82ba8d213a15 | mayker-dev:builder | deliver | 5 | 12 | 22 | 2.0 | 1/1/8 | 4.00/3.00/1.75 | 5.7K | 60.4K | 66.6K | 0.927 | claude-sonnet-5-5 |  |
| agent-a691731e2edae35a2 | mayker-dev:builder | deliver | 5 | 8 | 15 | 2.14 | 2/2/3 | 4.00/1.50/1.33 | 5.3K | 59.4K | 66.7K | 0.888 | claude-sonnet-5-5 |  |
| agent-a6e2408a065897159 | mayker-dev:reviewer | deliver | 5 | 4 | 21 | 7.0 | 3/0/0 | 7.00/n/a/n/a | 5.6K | 48.2K | 61.0K | 0.683 | claude-opus-5-5 |  |
| agent-a75940dcd3b070288 | mayker-dev:reviewer | deliver | 5 | 3 | 21 | 10.5 | 2/0/0 | 10.50/n/a/n/a | 5.5K | 47.8K | 68.4K | 0.589 | claude-opus-5-5 |  |
| agent-a759e87ed851f0d8e | mayker-dev:planner | deliver | 5 | 13 | 31 | 2.58 | 3/2/5 | 3.00/1.50/2.00 | 13.0K | 85.4K | 101.7K | 0.921 | claude-opus-5-5 |  |
| agent-a77df51ef6aa803fc | mayker-dev:builder | deliver | 5 | 9 | 35 | 4.38 | 2/1/5 | 6.50/15.00/1.40 | 10.1K | 69.0K | 78.4K | 0.895 | claude-sonnet-5-5 |  |
| agent-a844e87dedcabdbb6 | mayker-dev:builder | deliver | 5 | 8 | 16 | 2.29 | 1/2/4 | 4.00/2.00/2.00 | 6.2K | 54.4K | 60.6K | 0.891 | claude-sonnet-5-5 |  |
| agent-a8aa2c985afcc37c6 | mayker-dev:reviewer | deliver | 5 | 4 | 22 | 7.33 | 3/0/0 | 7.33/n/a/n/a | 7.0K | 52.9K | 69.3K | 0.717 | claude-opus-5-5 |  |
| agent-a8fb1024a504eba07 | mayker-dev:orchestrator | deliver | 8 | 5 | 11 | 2.75 | 1/0/3 | 3.00/n/a/2.67 | 9.6K | 52.8K | 65.4K | 0.801 | claude-fable-5-2 |  |
| agent-a91ad7c344170857f | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 1/0/1 | 1.00/n/a/3.00 | 804 | 40.7K | 48.6K | 0.712 | claude-sonnet-5-5 |  |
| agent-a93c2fb5a5cb8c948 | mayker-dev:orchestrator | deliver | 5 | 8 | 23 | 3.29 | 3/1/3 | 1.33/2.00/5.67 | 7.0K | 72.1K | 92.2K | 0.863 | claude-fable-5-2 |  |
| agent-a98158b7067cf3be4 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 399 | 36.6K | 39.8K | 0.639 | claude-sonnet-5-5 |  |
| agent-aa58713985616cf2e | mayker-dev:builder | deliver | 5 | 5 | 15 | 3.75 | 2/1/1 | 6.00/2.00/1.00 | 3.1K | 53.3K | 60.8K | 0.822 | claude-sonnet-5-5 |  |
| agent-aa8137c3c7ae08ba4 | mayker-dev:orchestrator | deliver | 5 | 11 | 23 | 2.3 | 1/3/5 | 6.00/1.00/2.60 | 7.0K | 84.8K | 97.5K | 0.909 | claude-fable-5-2 |  |
| agent-aaa98a0be3c644e42 | mayker-dev:orchestrator | deliver | 5 | 6 | 12 | 2.4 | 2/1/2 | 3.00/2.00/2.00 | 3.6K | 53.1K | 61.4K | 0.807 | claude-fable-5-2 |  |
| agent-aab6c3a82938fbab9 | mayker-dev:orchestrator | deliver | 5 | 8 | 22 | 3.14 | 3/1/2 | 3.00/2.00/3.50 | 4.8K | 61.0K | 73.3K | 0.85 | claude-fable-5-2 |  |
| agent-aae35e9c0f41bf669 | mayker-dev:builder | deliver | 5 | 13 | 23 | 1.92 | 1/1/9 | 4.00/1.00/1.78 | 5.8K | 66.1K | 74.7K | 0.929 | claude-sonnet-5-5 |  |
| agent-ab45d58f00337e3c6 | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 3.0 | 1/1/1 | 6.00/2.00/1.00 | 3.8K | 48.4K | 53.4K | 0.779 | claude-fable-5-2 |  |
| agent-ab60742432ee396c5 | mayker-dev:orchestrator | deliver | 5 | 4 | 8 | 2.67 | 1/1/1 | 5.00/2.00/1.00 | 3.0K | 43.1K | 46.8K | 0.803 | claude-fable-5-2 |  |
| agent-ace3eeb6be3329766 | mayker-dev:orchestrator | deliver | 5 | 4 | 8 | 2.67 | 1/1/1 | 5.00/2.00/1.00 | 3.0K | 43.5K | 47.4K | 0.802 | claude-fable-5-2 |  |
| agent-acfb22d432e40812f | mayker-dev:builder | deliver | 5 | 7 | 9 | 1.5 | 2/1/3 | 1.50/2.00/1.33 | 5.1K | 53.1K | 61.8K | 0.87 | claude-sonnet-5-5 |  |
| agent-ad072271505ca1b79 | mayker-dev:builder | deliver | 5 | 9 | 18 | 2.25 | 1/2/5 | 6.00/3.50/1.00 | 6.0K | 61.2K | 68.4K | 0.876 | claude-sonnet-5-5 |  |
| agent-adcb73c64a1c5a8d0 | mayker-dev:reviewer | deliver | 5 | 3 | 14 | 7.0 | 2/0/0 | 7.00/n/a/n/a | 5.0K | 44.6K | 61.3K | 0.542 | claude-opus-5-5 |  |
| agent-ae33e982e850fccf6 | mayker-dev:orchestrator | deliver | 5 | 6 | 14 | 2.8 | 1/1/3 | 8.00/1.00/1.67 | 4.7K | 54.2K | 60.1K | 0.855 | claude-fable-5-2 |  |

**47 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 67.5K, peak 121.8K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.8K, 40.0K, 46.7K, 46.8K, 47.4K, 47.8K, 48.1K, 48.6K, 53.4K, 53.8K, 58.0K, 60.1K, 60.6K, 60.8K, 61.0K, 61.3K, 61.4K, 61.8K, 62.4K, 63.2K, 65.4K, 66.6K, 66.7K, 67.5K, 68.4K, 68.4K, 68.7K, 69.3K, 69.5K, 69.8K, 70.4K, 70.6K, 71.7K, 71.9K, 73.3K, 73.4K, 74.7K, 78.4K, 92.2K, 97.5K, 98.5K, 101.7K, 101.7K, 109.5K, 111.9K, 121.6K, 121.8K.

**All runs:** 1 run(s), wall 40m01s (sum of per-run walls, idle time between runs excluded), 545 turns, 1113 tool calls, 410.7K output tokens, cache hit 0.95.

Turn classes across every bucket, read / edit / exec: 84/72/276 turns, 4.11/2.38/1.84 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 31m05s of round trip (command plus model time, ADR 0006 section 2): 78% of wall.

All runs: CI wait: 5m54s in `ci-poll.sh` calls; framework wall (wall less CI wait) 34m06s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
