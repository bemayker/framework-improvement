# Run statistics, run

Generated 2026-12-04 18:35 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 46 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 43m59s | 584 | 1158 | 2.28 | 14 | 429.7K |  | 364.0K |  | 0.951 | claude-opus-5-5 | 86/88/276 (exec 67% of wall) | 4.02/2.19/1.73 |  |

Wall is this run's last step end minus its first step start; steps sum to 43m59s.

Exec turns took 29m29s of round trip (command plus model time, ADR 0006 section 2): 67% of wall.

CI wait: 3m31s in `ci-poll.sh` calls; framework wall (wall less CI wait) 40m27s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a027a4ae3c9454aff | mayker-dev:orchestrator | deliver | 3 | 12 | 37 | 3.36 | 1/3/6 | 4.00/1.67/3.50 | 11.2K | 100.3K | 121.7K | 0.899 | claude-fable-5-2 |  |
| agent-a0aece0e2bcf0c0ac | mayker-dev:builder | deliver | 5 | 6 | 11 | 2.2 | 2/1/2 | 4.00/1.00/1.00 | 2.7K | 53.3K | 59.4K | 0.856 | claude-sonnet-5-5 |  |
| agent-a10fcb1c39a356137 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 1/0/1 | 1.00/n/a/2.00 | 876 | 39.5K | 45.5K | 0.729 | claude-sonnet-5-5 |  |
| agent-a19fc22c58a8f8bd7 | mayker-dev:reviewer | deliver | 5 | 3 | 20 | 10.0 | 2/0/0 | 10.00/n/a/n/a | 5.0K | 44.9K | 60.5K | 0.551 | claude-opus-5-5 |  |
| agent-a204e61c5ed5725ec | mayker-dev:builder | deliver | 5 | 12 | 21 | 1.91 | 1/1/8 | 6.00/2.00/1.50 | 4.9K | 62.9K | 69.4K | 0.926 | claude-sonnet-5-5 |  |
| agent-a2d6e2736e32faad0 | mayker-dev:builder | deliver | 5 | 7 | 16 | 2.67 | 1/2/3 | 7.00/3.00/1.00 | 4.9K | 63.2K | 70.5K | 0.841 | claude-sonnet-5-5 |  |
| agent-a2db6ebf6ef86fef1 | mayker-dev:builder | deliver | 5 | 6 | 12 | 2.4 | 1/1/3 | 2.00/4.00/2.00 | 6.8K | 55.4K | 64.7K | 0.846 | claude-sonnet-5-5 |  |
| agent-a318c4a9dae164960 | mayker-dev:builder | deliver | 5 | 9 | 32 | 4.0 | 2/1/5 | 6.00/14.00/1.20 | 10.0K | 65.0K | 76.7K | 0.892 | claude-sonnet-5-5 |  |
| agent-a366299e2bf34726f | mayker-dev:builder | deliver | 5 | 10 | 19 | 2.11 | 2/2/5 | 4.50/2.00/1.20 | 5.3K | 58.0K | 64.3K | 0.912 | claude-sonnet-5-5 |  |
| agent-a3772cbbcb8e38c54 | mayker-dev:orchestrator | deliver | 5 | 10 | 24 | 2.67 | 4/1/3 | 3.00/1.00/3.33 | 6.2K | 63.6K | 74.6K | 0.903 | claude-fable-5-2 |  |
| agent-a40a871b3461f4553 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 812 | 41.9K | 52.9K | 0.686 | claude-sonnet-5-5 |  |
| agent-a423b3c44575db867 | mayker-dev:builder | deliver | 5 | 5 | 14 | 3.5 | 2/1/1 | 5.50/2.00/1.00 | 3.0K | 59.4K | 68.5K | 0.814 | claude-sonnet-5-5 |  |
| agent-a494a5cdaddefdccb | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 6.00/2.00/1.50 | 4.2K | 46.2K | 50.4K | 0.782 | claude-fable-5-2 |  |
| agent-a55738c11a7390b6d | mayker-dev:orchestrator | deliver | 5 | 7 | 18 | 3.0 | 1/1/4 | 7.00/1.00/2.50 | 6.2K | 60.6K | 71.7K | 0.861 | claude-fable-5-2 |  |
| agent-a5d1ab29159156df8 | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 2/1/1 | 3.00/2.00/1.00 | 3.2K | 45.7K | 51.1K | 0.776 | claude-fable-5-2 |  |
| agent-a6180659809e5fba1 | mayker-dev:planner | deliver | 5 | 9 | 33 | 4.12 | 1/1/4 | 7.00/2.00/3.50 | 14.1K | 96.5K | 123.4K | 0.874 | claude-opus-5-5 |  |
| agent-a644afe1e4d167022 | mayker-dev:orchestrator | deliver | 5 | 7 | 22 | 3.67 | 0/1/4 | n/a/1.00/3.00 | 6.3K | 64.1K | 75.0K | 0.861 | claude-fable-5-2 |  |
| agent-a6706d2a7b5b14840 | mayker-dev:planner | deliver | 5 | 10 | 29 | 3.22 | 0/1/6 | n/a/2.00/2.17 | 11.5K | 96.9K | 116.5K | 0.88 | claude-opus-5-5 |  |
| agent-a67fef672b2ce132b | mayker-dev:reviewer | deliver | 5 | 3 | 14 | 7.0 | 2/0/0 | 7.00/n/a/n/a | 6.8K | 43.7K | 58.3K | 0.555 | claude-opus-5-5 |  |
| agent-a6ce55ed2f1dd421b | mayker-dev:builder | deliver | 5 | 8 | 19 | 2.71 | 2/2/3 | 2.50/3.50/2.33 | 7.2K | 61.1K | 70.6K | 0.883 | claude-sonnet-5-5 |  |
| agent-a74ec23a6e06111d5 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 582 | 36.5K | 39.6K | 0.64 | claude-sonnet-5-5 |  |
| agent-a7aabe282d43ca61f | mayker-dev:orchestrator | deliver | 5 | 11 | 26 | 2.6 | 1/4/5 | 4.00/2.25/2.60 | 11.9K | 102.2K | 126.8K | 0.899 | claude-fable-5-2 |  |
| agent-a8070bb11c4e7844c | mayker-dev:builder | deliver | 5 | 7 | 24 | 4.0 | 2/2/2 | 4.50/6.00/1.50 | 7.3K | 61.2K | 70.3K | 0.867 | claude-sonnet-5-5 |  |
| agent-a84f27fa6c6b96901 | mayker-dev:orchestrator | deliver | 5 | 12 | 27 | 2.45 | 1/3/7 | 4.00/1.00/2.86 | 8.0K | 90.5K | 106.6K | 0.914 | claude-fable-5-2 |  |
| agent-a87cffb84633a19f1 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 818 | 45.4K | 55.3K | 0.692 | claude-sonnet-5-5 |  |
| agent-a8d4c3c42240ddbb9 | mayker-dev:builder | deliver | 5 | 6 | 10 | 2.0 | 1/1/3 | 4.00/2.00/1.33 | 4.0K | 53.6K | 59.6K | 0.856 | claude-sonnet-5-5 |  |
| agent-a9025828437d2639e | mayker-dev:planner | deliver | 5 | 14 | 36 | 2.77 | 3/2/5 | 7.00/1.50/1.80 | 17.1K | 107.5K | 139.1K | 0.917 | claude-opus-5-5 |  |
| agent-a96a56d1ad4d2c261 | mayker-dev:reviewer | deliver | 5 | 3 | 20 | 10.0 | 2/0/0 | 10.00/n/a/n/a | 6.7K | 46.5K | 65.2K | 0.599 | claude-opus-5-5 |  |
| agent-a9f19c67aeb62c5ca | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 1/1/4 | 2.00/2.00/1.50 | 5.1K | 54.0K | 61.6K | 0.872 | claude-sonnet-5-5 |  |
| agent-aa22ceec26ba1aff0 | mayker-dev:builder | deliver | 5 | 6 | 8 | 1.6 | 1/1/3 | 2.00/2.00/1.33 | 3.9K | 44.8K | 49.7K | 0.864 | claude-sonnet-5-5 |  |
| agent-aa4bf3de4aae8d763 | mayker-dev:orchestrator | deliver | 5 | 6 | 22 | 4.4 | 0/1/3 | n/a/2.00/4.00 | 6.1K | 69.0K | 86.4K | 0.823 | claude-fable-5-2 |  |
| agent-ab0e30b52db1b16f6 | mayker-dev:orchestrator | deliver | 5 | 6 | 9 | 2.25 | 2/1/1 | 3.00/2.00/1.00 | 3.6K | 47.0K | 52.5K | 0.86 | claude-fable-5-2 |  |
| agent-abbf83cdc7b38ce8e | mayker-dev:builder | deliver | 5 | 5 | 12 | 3.0 | 2/1/1 | 5.00/1.00/1.00 | 2.7K | 51.5K | 58.2K | 0.826 | claude-sonnet-5-5 |  |
| agent-abd1eee777050b8de | mayker-dev:reviewer | deliver | 5 | 3 | 18 | 9.0 | 2/0/0 | 9.00/n/a/n/a | 5.3K | 45.9K | 63.8K | 0.605 | claude-opus-5-5 |  |
| agent-ac0c7c402caaa6dff | mayker-dev:orchestrator | deliver | 8 | 5 | 16 | 4.0 | 0/0/4 | n/a/n/a/4.00 | 12.6K | 70.9K | 100.8K | 0.752 | claude-fable-5-2 |  |
| agent-acb2d117a6fa9d86a | mayker-dev:builder | deliver | 5 | 14 | 29 | 2.23 | 1/2/10 | 6.00/3.00/1.70 | 5.7K | 66.7K | 74.1K | 0.935 | claude-sonnet-5-5 |  |
| agent-ad70f748a8ba48538 | mayker-dev:builder | deliver | 5 | 9 | 23 | 2.88 | 2/2/4 | 3.00/5.00/1.75 | 7.4K | 61.9K | 70.8K | 0.873 | claude-sonnet-5-5 |  |
| agent-adbad944990c33e32 | mayker-dev:builder | deliver | 5 | 7 | 13 | 2.17 | 2/1/3 | 3.00/2.00/1.67 | 5.2K | 55.2K | 62.5K | 0.873 | claude-sonnet-5-5 |  |
| agent-ade87e5bffb28c930 | mayker-dev:reviewer | deliver | 5 | 4 | 24 | 8.0 | 3/0/0 | 8.00/n/a/n/a | 7.7K | 53.2K | 70.9K | 0.711 | claude-opus-5-5 |  |
| agent-ae03f4ef5a7835427 | mayker-dev:orchestrator | deliver | 5 | 6 | 9 | 2.25 | 2/1/1 | 3.00/2.00/1.00 | 3.7K | 47.3K | 52.8K | 0.859 | claude-fable-5-2 |  |
| agent-ae22ddf089257638f | mayker-dev:builder | deliver | 5 | 16 | 27 | 1.8 | 2/1/11 | 2.50/3.00/1.64 | 6.8K | 66.0K | 73.1K | 0.943 | claude-sonnet-5-5 |  |
| agent-ae7a2b4537f4f4dbb | mayker-dev:planner | deliver | 5 | 15 | 40 | 2.86 | 1/3/8 | 7.00/1.33/2.50 | 18.3K | 104.3K | 130.5K | 0.917 | claude-opus-5-5 |  |
| agent-aebfc8f2d42acc85c | mayker-dev:builder | deliver | 5 | 4 | 5 | 1.67 | 2/0/1 | 1.50/n/a/2.00 | 1.2K | 42.5K | 49.5K | 0.788 | claude-sonnet-5-5 |  |
| agent-aed8442698570248c | mayker-dev:orchestrator | deliver | 5 | 6 | 22 | 4.4 | 1/1/3 | 9.00/2.00/3.67 | 5.4K | 58.9K | 68.1K | 0.807 | claude-fable-5-2 |  |
| agent-af3f93ae184cf8e75 | mayker-dev:planner | deliver | 5 | 13 | 34 | 2.83 | 1/2/7 | 3.00/1.50/1.71 | 15.4K | 105.0K | 126.0K | 0.918 | claude-opus-5-5 |  |
| agent-af82d86bc1bd254cd | mayker-dev:builder | deliver | 5 | 14 | 29 | 2.23 | 2/1/9 | 3.50/3.00/2.00 | 6.6K | 66.1K | 73.7K | 0.935 | claude-sonnet-5-5 |  |

**46 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 13, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 68.9K, peak 139.1K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.6K, 45.5K, 49.5K, 49.7K, 50.4K, 51.1K, 52.5K, 52.8K, 52.9K, 55.3K, 58.2K, 58.3K, 59.4K, 59.6K, 60.5K, 61.6K, 62.5K, 63.8K, 64.3K, 64.7K, 65.2K, 68.1K, 68.5K, 69.4K, 70.3K, 70.5K, 70.6K, 70.8K, 70.9K, 71.7K, 73.1K, 73.7K, 74.1K, 74.6K, 75.0K, 76.7K, 86.4K, 100.8K, 106.6K, 116.5K, 121.7K, 123.4K, 126.0K, 126.8K, 130.5K, 139.1K.

**All runs:** 1 run(s), wall 43m59s (sum of per-run walls, idle time between runs excluded), 584 turns, 1158 tool calls, 429.7K output tokens, cache hit 0.951.

Turn classes across every bucket, read / edit / exec: 86/88/276 turns, 4.02/2.19/1.73 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 29m29s of round trip (command plus model time, ADR 0006 section 2): 67% of wall.

All runs: CI wait: 3m31s in `ci-poll.sh` calls; framework wall (wall less CI wait) 40m27s.

3 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/1).
