# Run statistics, run

Generated 2026-12-06 01:30 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 40 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 32m32s | 454 | 972 | 2.47 | 15 | 349.4K |  | 365.5K |  | 0.946 | claude-opus-5-5 | 72/59/227 (exec 80% of wall) | 4.15/2.47/1.94 |  |

Wall is this run's last step end minus its first step start; steps sum to 32m32s.

Exec turns took 26m05s of round trip (command plus model time, ADR 0006 section 2): 80% of wall.

CI wait: 1m05s in `ci-poll.sh` calls; framework wall (wall less CI wait) 31m26s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a02b6cd52a979ce77 | mayker-dev:builder | deliver | 5 | 10 | 24 | 2.67 | 2/3/4 | 4.50/3.67/1.00 | 6.7K | 65.6K | 73.0K | 0.909 | claude-sonnet-5-5 |  |
| agent-a04740f8a3a21aa90 | mayker-dev:orchestrator | deliver | 5 | 6 | 14 | 2.8 | 1/1/3 | 8.00/2.00/1.33 | 4.2K | 50.7K | 55.9K | 0.816 | claude-fable-5-2 |  |
| agent-a087e1953432dac31 | mayker-dev:builder | deliver | 5 | 11 | 36 | 3.6 | 2/2/6 | 7.50/7.00/1.17 | 10.8K | 72.5K | 83.3K | 0.912 | claude-sonnet-5-5 |  |
| agent-a0c31a94666cae0f8 | mayker-dev:orchestrator | deliver | 3 | 10 | 24 | 2.67 | 1/2/6 | 4.00/2.00/2.67 | 9.6K | 77.1K | 91.5K | 0.881 | claude-fable-5-2 |  |
| agent-a0e0720d5b302800a | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 3.00/5.00/1.00 | 5.2K | 53.9K | 64.1K | 0.843 | claude-sonnet-5-5 |  |
| agent-a13ea956024fa3b75 | mayker-dev:builder | deliver | 5 | 14 | 29 | 2.23 | 1/1/10 | 4.00/4.00/2.00 | 6.6K | 66.1K | 74.3K | 0.934 | claude-sonnet-5-5 |  |
| agent-a2340ba43da66aec3 | mayker-dev:planner | deliver | 5 | 13 | 38 | 3.17 | 1/2/9 | 7.00/1.50/3.11 | 18.9K | 103.0K | 126.2K | 0.916 | claude-opus-5-5 |  |
| agent-a25a847e9596425a7 | mayker-dev:planner | deliver | 5 | 10 | 31 | 3.44 | 1/1/7 | 7.00/2.00/3.14 | 12.5K | 89.5K | 108.6K | 0.894 | claude-opus-5-5 |  |
| agent-a2860aafcdb2d9fc4 | mayker-dev:reviewer | deliver | 5 | 4 | 23 | 7.67 | 3/0/0 | 7.67/n/a/n/a | 7.6K | 52.4K | 68.6K | 0.717 | claude-opus-5-5 |  |
| agent-a2961cec8845a5023 | mayker-dev:reviewer | deliver | 5 | 3 | 14 | 7.0 | 2/0/0 | 7.00/n/a/n/a | 5.0K | 44.0K | 59.8K | 0.546 | claude-opus-5-5 |  |
| agent-a3250817193675505 | mayker-dev:builder | deliver | 5 | 11 | 26 | 2.6 | 2/2/6 | 2.50/5.00/1.83 | 7.9K | 65.6K | 74.4K | 0.897 | claude-sonnet-5-5 |  |
| agent-a3e5ad03625f4d1e7 | mayker-dev:orchestrator | deliver | 5 | 6 | 15 | 3.0 | 0/1/4 | n/a/2.00/3.25 | 6.2K | 51.0K | 57.2K | 0.855 | claude-fable-5-2 |  |
| agent-a405df3356ea32937 | mayker-dev:reviewer | deliver | 5 | 4 | 23 | 7.67 | 3/0/0 | 7.67/n/a/n/a | 5.3K | 53.2K | 70.6K | 0.713 | claude-opus-5-5 |  |
| agent-a4438e7c854e46ef2 | mayker-dev:orchestrator | deliver | 5 | 6 | 18 | 3.6 | 1/1/3 | 1.00/2.00/5.00 | 4.7K | 55.6K | 63.0K | 0.85 | claude-fable-5-2 |  |
| agent-a470aa2dca827ea58 | mayker-dev:builder | deliver | 5 | 5 | 7 | 1.75 | 1/1/2 | 1.00/1.00/2.50 | 1.8K | 48.7K | 57.2K | 0.82 | claude-sonnet-5-5 |  |
| agent-a4a609bf01c6aa089 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 0/0/2 | n/a/n/a/1.50 | 755 | 38.4K | 41.9K | 0.752 | claude-sonnet-5-5 |  |
| agent-a58408dbeddd7c01d | mayker-dev:builder | deliver | 5 | 6 | 11 | 2.2 | 2/1/2 | 3.50/2.00/1.00 | 4.4K | 53.6K | 63.1K | 0.845 | claude-sonnet-5-5 |  |
| agent-a5ad03c78c35223fc | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 4.7K | 47.9K | 60.9K | 0.682 | claude-opus-5-5 |  |
| agent-a6074d602771e3d3e | mayker-dev:builder | deliver | 5 | 5 | 14 | 3.5 | 2/1/1 | 5.50/2.00/1.00 | 3.1K | 52.7K | 59.9K | 0.824 | claude-sonnet-5-5 |  |
| agent-a61e8b634906bd174 | mayker-dev:orchestrator | deliver | 5 | 6 | 13 | 2.6 | 0/1/2 | n/a/2.00/1.00 | 3.9K | 59.9K | 70.2K | 0.841 | claude-fable-5-2 |  |
| agent-a6be6cdcfbab811a5 | mayker-dev:reviewer | deliver | 5 | 2 | 18 | 9.0 | 2/0/0 | 9.00/n/a/n/a | 2.3K | 36.5K | 48.7K | 0.46 | claude-opus-5-5 |  |
| agent-a75f0dbd34044e05c | mayker-dev:planner | deliver | 5 | 11 | 33 | 3.3 | 2/1/6 | 4.00/2.00/2.50 | 14.5K | 98.4K | 124.0K | 0.898 | claude-opus-5-5 |  |
| agent-a79da76e5ca3afea3 | mayker-dev:builder | deliver | 5 | 4 | 5 | 1.67 | 2/0/1 | 1.50/n/a/2.00 | 1.1K | 42.3K | 48.3K | 0.793 | claude-sonnet-5-5 |  |
| agent-a7f45c1f890c3325f | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 698 | 40.1K | 47.5K | 0.716 | claude-sonnet-5-5 |  |
| agent-a80d6141ca4ba7e65 | mayker-dev:builder | deliver | 5 | 8 | 22 | 3.14 | 1/4/2 | 4.00/1.75/5.50 | 4.9K | 58.7K | 65.4K | 0.889 | claude-sonnet-5-5 |  |
| agent-a8740b9f4bc244ed5 | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 2/1/3 | 2.00/2.00/1.33 | 4.2K | 51.8K | 58.7K | 0.875 | claude-sonnet-5-5 |  |
| agent-a8db61657c4251812 | mayker-dev:planner | deliver | 5 | 17 | 40 | 2.5 | 4/3/8 | 3.25/1.33/1.88 | 18.3K | 98.6K | 116.5K | 0.93 | claude-opus-5-5 |  |
| agent-a91642cbdb8578a2c | mayker-dev:orchestrator | deliver | 5 | 7 | 19 | 3.17 | 1/1/4 | 8.00/2.00/2.25 | 5.7K | 62.0K | 71.3K | 0.865 | claude-fable-5-2 |  |
| agent-a95b89fb49746d35e | mayker-dev:builder | deliver | 5 | 9 | 24 | 3.0 | 3/2/3 | 3.33/5.50/1.00 | 8.9K | 63.0K | 73.4K | 0.894 | claude-sonnet-5-5 |  |
| agent-a95b99cd77095f8bb | mayker-dev:builder | deliver | 5 | 14 | 29 | 2.23 | 3/1/8 | 3.33/4.00/1.75 | 6.5K | 63.8K | 71.6K | 0.935 | claude-sonnet-5-5 |  |
| agent-a9875489e85f80631 | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 1/1/3 | 8.00/2.00/2.33 | 5.1K | 53.4K | 61.6K | 0.848 | claude-fable-5-2 |  |
| agent-aaa01356ff1e84fa8 | mayker-dev:planner | deliver | 5 | 14 | 33 | 2.54 | 2/3/6 | 5.00/1.33/2.00 | 12.9K | 105.5K | 124.8K | 0.915 | claude-opus-5-5 |  |
| agent-ab0229717e05bec4f | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 3.00/2.00/1.33 | 4.2K | 51.6K | 57.9K | 0.856 | claude-sonnet-5-5 |  |
| agent-ab283e56d33b5bfb0 | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 1/1/4 | 4.00/1.00/1.25 | 2.8K | 55.6K | 61.5K | 0.876 | claude-sonnet-5-5 |  |
| agent-ab6520ed1ae04cdbc | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 0/1/2 | n/a/2.00/1.50 | 5.1K | 71.1K | 84.1K | 0.803 | claude-fable-5-2 |  |
| agent-abedcdc882a811fac | mayker-dev:builder | deliver | 5 | 12 | 23 | 2.09 | 1/1/8 | 4.00/3.00/1.88 | 5.1K | 62.1K | 68.7K | 0.926 | claude-sonnet-5-5 |  |
| agent-ac75adbe1868ebab3 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 699 | 40.1K | 47.5K | 0.716 | claude-sonnet-5-5 |  |
| agent-adedda2b5239b2c34 | mayker-dev:builder | deliver | 5 | 6 | 15 | 3.0 | 2/2/1 | 3.50/3.50/1.00 | 5.3K | 58.3K | 68.2K | 0.805 | claude-sonnet-5-5 |  |
| agent-ae6fd7bb2435a3f87 | mayker-dev:builder | deliver | 5 | 7 | 13 | 2.17 | 2/1/3 | 2.50/2.00/2.00 | 4.5K | 56.4K | 63.6K | 0.873 | claude-sonnet-5-5 |  |
| agent-aef4ae45c61955ee9 | mayker-dev:orchestrator | deliver | 5 | 14 | 33 | 2.75 | 1/3/7 | 1.00/2.00/3.00 | 13.7K | 103.9K | 125.8K | 0.922 | claude-fable-5-2 |  |

**40 dispatch(es)** in `deliver` (mayker-dev:builder 21, mayker-dev:orchestrator 9, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 66.8K, peak 126.2K, 0 above the auto threshold (80% of the serving model's window). Distribution: 41.9K, 47.5K, 47.5K, 48.3K, 48.7K, 55.9K, 57.2K, 57.2K, 57.9K, 58.7K, 59.8K, 59.9K, 60.9K, 61.5K, 61.6K, 63.0K, 63.1K, 63.6K, 64.1K, 65.4K, 68.2K, 68.6K, 68.7K, 70.2K, 70.6K, 71.3K, 71.6K, 73.0K, 73.4K, 74.3K, 74.4K, 83.3K, 84.1K, 91.5K, 108.6K, 116.5K, 124.0K, 124.8K, 125.8K, 126.2K.

**All runs:** 1 run(s), wall 32m32s (sum of per-run walls, idle time between runs excluded), 454 turns, 972 tool calls, 349.4K output tokens, cache hit 0.946.

Turn classes across every bucket, read / edit / exec: 72/59/227 turns, 4.15/2.47/1.94 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 26m05s of round trip (command plus model time, ADR 0006 section 2): 80% of wall.

All runs: CI wait: 1m05s in `ci-poll.sh` calls; framework wall (wall less CI wait) 31m26s.

4 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/1).
