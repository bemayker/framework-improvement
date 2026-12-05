# Run statistics, run

Generated 2026-12-05 17:51 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 49 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 50m17s | 563 | 1116 | 2.29 | 16 | 423.0K |  | 359.8K |  | 0.948 | claude-opus-5-5 | 99/87/243 (exec 62% of wall) | 3.83/2.22/1.78 |  |

Wall is this run's last step end minus its first step start; steps sum to 50m17s.

Exec turns took 31m09s of round trip (command plus model time, ADR 0006 section 2): 62% of wall.

CI wait: 4m22s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m54s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a06012ce62e9cc9e0 | mayker-dev:planner | deliver | 5 | 9 | 29 | 3.62 | 1/1/5 | 2.00/2.00/4.80 | 12.2K | 81.6K | 100.5K | 0.863 | claude-opus-5-5 |  |
| agent-a08f8e2c3ea3fc94d | mayker-dev:reviewer | deliver | 5 | 4 | 24 | 8.0 | 3/0/0 | 8.00/n/a/n/a | 6.4K | 53.3K | 69.5K | 0.718 | claude-opus-5-5 |  |
| agent-a0ff48eac32805ac5 | mayker-dev:builder | deliver | 5 | 7 | 15 | 2.5 | 2/1/3 | 4.00/2.00/1.67 | 5.0K | 54.3K | 64.5K | 0.866 | claude-sonnet-5-5 |  |
| agent-a105fa54b7fc94a69 | mayker-dev:orchestrator | deliver | 8 | 4 | 11 | 3.67 | 0/0/3 | n/a/n/a/3.67 | 10.0K | 55.7K | 67.0K | 0.757 | claude-fable-5-2 |  |
| agent-a1582fd90f57ab160 | mayker-dev:builder | deliver | 5 | 7 | 30 | 5.0 | 3/1/2 | 5.00/13.00/1.00 | 9.2K | 62.1K | 76.0K | 0.856 | claude-sonnet-5-5 |  |
| agent-a2b85e1d8143a38e1 | mayker-dev:reviewer | deliver | 5 | 5 | 18 | 4.5 | 4/0/0 | 4.50/n/a/n/a | 4.9K | 51.2K | 61.7K | 0.796 | claude-opus-5-5 |  |
| agent-a2fedb80c20fa512a | mayker-dev:orchestrator | deliver | 5 | 12 | 22 | 2.0 | 1/3/7 | 6.00/1.00/1.86 | 9.5K | 83.0K | 96.4K | 0.916 | claude-fable-5-2 |  |
| agent-a3115014823f2f4b7 | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 2/1/3 | 2.50/2.00/1.00 | 4.9K | 53.8K | 60.8K | 0.874 | claude-sonnet-5-5 |  |
| agent-a32cf1f857259f7c2 | mayker-dev:builder | deliver | 5 | 5 | 8 | 2.0 | 1/1/2 | 4.00/2.00/1.00 | 3.7K | 53.0K | 59.2K | 0.827 | claude-sonnet-5-5 |  |
| agent-a3a1e913276f4c4a9 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 642 | 36.3K | 39.3K | 0.642 | claude-sonnet-5-5 |  |
| agent-a4629b36327efea3b | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 1/1/4 | 3.00/2.00/1.50 | 5.2K | 53.8K | 61.3K | 0.873 | claude-sonnet-5-5 |  |
| agent-a498a8f0bff7b1273 | mayker-dev:orchestrator | deliver | 5 | 6 | 12 | 3.0 | 1/1/2 | 7.00/2.00/1.50 | 4.7K | 51.3K | 57.2K | 0.814 | claude-fable-5-2 |  |
| agent-a4ac9bb9937c0eec3 | mayker-dev:builder | deliver | 5 | 7 | 24 | 4.0 | 1/1/4 | 4.00/10.00/2.50 | 8.0K | 62.3K | 73.9K | 0.861 | claude-sonnet-5-5 |  |
| agent-a544f4cb0d875d55a | general-purpose | deliver | 5 | 5 | 5 | 1.25 | 0/0/0 | n/a/n/a/n/a | 1.7K | 40.0K | 54.5K | 0.758 | claude-opus-5-5 |  |
| agent-a551be835b2b477e8 | mayker-dev:builder | deliver | 5 | 5 | 12 | 3.0 | 2/1/1 | 5.00/1.00/1.00 | 2.6K | 54.2K | 62.1K | 0.82 | claude-sonnet-5-5 |  |
| agent-a5bdde4cf49f748db | mayker-dev:orchestrator | deliver | 5 | 5 | 10 | 2.5 | 2/1/1 | 3.50/2.00/1.00 | 3.2K | 50.1K | 56.6K | 0.774 | claude-fable-5-2 |  |
| agent-a5c9f663989f767a8 | mayker-dev:builder | deliver | 5 | 12 | 18 | 1.64 | 2/1/7 | 3.50/2.00/1.14 | 4.3K | 60.9K | 65.8K | 0.928 | claude-sonnet-5-5 |  |
| agent-a5e02dd1f1b4878eb | mayker-dev:orchestrator | deliver | 5 | 6 | 20 | 4.0 | 1/1/3 | 8.00/1.00/3.67 | 6.4K | 66.0K | 79.7K | 0.831 | claude-fable-5-2 |  |
| agent-a5e2cd24827e2a585 | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 2/1/3 | 3.50/2.00/1.00 | 3.1K | 55.8K | 62.2K | 0.875 | claude-sonnet-5-5 |  |
| agent-a621bb1c012c10802 | mayker-dev:builder | deliver | 5 | 6 | 14 | 2.8 | 2/1/2 | 5.50/1.00/1.00 | 3.0K | 53.6K | 60.0K | 0.855 | claude-sonnet-5-5 |  |
| agent-a6f798a3e90782bd6 | mayker-dev:builder | deliver | 5 | 8 | 18 | 2.57 | 1/1/5 | 4.00/1.00/2.60 | 4.0K | 60.2K | 67.2K | 0.888 | claude-sonnet-5-5 |  |
| agent-a738265ff12eece5f | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 1/1/2 | 8.00/2.00/2.50 | 4.8K | 52.0K | 58.3K | 0.825 | claude-fable-5-2 |  |
| agent-a7bda6562d635305b | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 1/1/4 | 3.00/2.00/1.75 | 4.9K | 50.8K | 56.9K | 0.878 | claude-sonnet-5-5 |  |
| agent-a7db62405d647003c | general-purpose | deliver | 5 | 3 | 4 | 2.0 | 0/0/0 | n/a/n/a/n/a | 918 | 39.0K | 56.6K | 0.516 | claude-opus-5-5 |  |
| agent-a92c16296715f6c5a | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 1/1/3 | 1.00/2.00/4.33 | 5.4K | 53.4K | 59.7K | 0.854 | claude-fable-5-2 |  |
| agent-a948201fb68bae0e1 | mayker-dev:planner | deliver | 5 | 14 | 35 | 2.69 | 2/3/7 | 4.50/1.33/2.00 | 16.8K | 94.1K | 111.8K | 0.915 | claude-opus-5-5 |  |
| agent-a95a53e6754c6701a | mayker-dev:orchestrator | deliver | 5 | 6 | 11 | 2.2 | 2/1/2 | 3.50/2.00/1.00 | 3.2K | 49.1K | 54.4K | 0.859 | claude-fable-5-2 |  |
| agent-a9c6125abbddf5b10 | mayker-dev:orchestrator | deliver | 5 | 7 | 20 | 3.33 | 1/1/3 | 9.00/2.00/2.33 | 5.3K | 59.4K | 66.6K | 0.84 | claude-fable-5-2 |  |
| agent-a9cafee21bd184cc8 | general-purpose | deliver | 5 | 5 | 10 | 2.5 | 0/0/0 | n/a/n/a/n/a | 3.6K | 54.5K | 77.0K | 0.717 | claude-opus-5-5 |  |
| agent-a9f62292d9f6acb17 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 614 | 36.4K | 39.6K | 0.64 | claude-sonnet-5-5 |  |
| agent-aa23373a077c34309 | mayker-dev:reviewer | deliver | 5 | 4 | 12 | 4.0 | 3/0/0 | 4.00/n/a/n/a | 4.5K | 46.6K | 58.0K | 0.689 | claude-opus-5-5 |  |
| agent-aa47061045a13584f | mayker-dev:planner | deliver | 5 | 16 | 34 | 2.27 | 4/2/8 | 4.50/1.50/1.50 | 16.5K | 91.8K | 111.3K | 0.933 | claude-opus-5-5 |  |
| agent-aa7719f175026ecea | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 612 | 40.1K | 47.5K | 0.716 | claude-sonnet-5-5 |  |
| agent-aa8e61dbc86f97ce8 | mayker-dev:orchestrator | deliver | 3 | 10 | 27 | 3.0 | 0/3/5 | n/a/1.67/3.20 | 11.4K | 92.6K | 108.7K | 0.883 | claude-fable-5-2 |  |
| agent-aa983e69642d4bbf0 | mayker-dev:builder | deliver | 5 | 8 | 17 | 2.43 | 2/1/4 | 6.00/1.00/1.00 | 3.9K | 55.1K | 61.0K | 0.892 | claude-sonnet-5-5 |  |
| agent-ab43fd014b5b81e2f | mayker-dev:planner | deliver | 5 | 14 | 40 | 3.08 | 2/3/7 | 4.00/1.67/2.29 | 21.5K | 99.7K | 121.8K | 0.923 | claude-opus-5-5 |  |
| agent-abbaf4993644f9795 | mayker-dev:planner | deliver | 5 | 11 | 29 | 2.9 | 1/2/6 | 7.00/1.50/2.17 | 12.1K | 84.7K | 98.5K | 0.909 | claude-opus-5-5 |  |
| agent-abcce229755b62058 | mayker-dev:builder | deliver | 5 | 5 | 6 | 1.5 | 2/1/1 | 1.50/2.00/1.00 | 1.2K | 45.6K | 49.8K | 0.84 | claude-sonnet-5-5 |  |
| agent-ac57e49b03530199c | mayker-dev:builder | deliver | 5 | 9 | 26 | 3.25 | 2/2/4 | 3.50/5.00/2.25 | 7.6K | 63.4K | 73.6K | 0.871 | claude-sonnet-5-5 |  |
| agent-ac8d27e9445add7c1 | mayker-dev:orchestrator | deliver | 5 | 6 | 14 | 2.8 | 1/1/3 | 7.00/1.00/2.00 | 4.8K | 53.9K | 61.5K | 0.85 | claude-fable-5-2 |  |
| agent-ac9f6bcd871f47efc | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 6.00/2.00/1.50 | 3.3K | 53.7K | 61.5K | 0.819 | claude-fable-5-2 |  |
| agent-acabe95b90cb906da | mayker-dev:reviewer | deliver | 5 | 5 | 24 | 8.0 | 3/0/0 | 8.00/n/a/n/a | 10.2K | 59.3K | 77.6K | 0.77 | claude-opus-5-5 |  |
| agent-ae74de280c9ab94fd | mayker-dev:builder | deliver | 5 | 8 | 17 | 2.43 | 2/2/3 | 3.50/3.50/1.00 | 5.8K | 63.9K | 74.7K | 0.854 | claude-sonnet-5-5 |  |
| agent-ae9552d1c28962464 | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 5.9K | 48.5K | 62.2K | 0.679 | claude-opus-5-5 |  |
| agent-aead297ca10e00213 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 525 | 40.0K | 47.3K | 0.717 | claude-sonnet-5-5 |  |
| agent-aed57c952d16efccf | mayker-dev:builder | deliver | 5 | 13 | 30 | 2.5 | 2/1/8 | 4.00/5.00/2.00 | 6.3K | 65.4K | 73.5K | 0.929 | claude-sonnet-5-5 |  |
| agent-af2c868c4db780b49 | mayker-dev:builder | deliver | 5 | 6 | 21 | 4.2 | 2/1/2 | 5.00/9.00/1.00 | 8.1K | 62.3K | 73.0K | 0.84 | claude-sonnet-5-5 |  |
| agent-af6bd7ca9554c2443 | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 7.00/2.00/1.00 | 3.0K | 52.5K | 58.2K | 0.827 | claude-fable-5-2 |  |
| agent-af9cc2622e3e4f1a2 | mayker-dev:orchestrator | deliver | 5,8 | 9 | 23 | 2.88 | 1/2/5 | 5.00/3.00/2.40 | 7.7K | 82.0K | 98.1K | 0.884 | claude-fable-5-2 |  |

**49 dispatch(es)** in `deliver` (general-purpose 3, mayker-dev:builder 22, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 62.2K, peak 121.8K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.3K, 39.6K, 47.3K, 47.5K, 49.8K, 54.4K, 54.5K, 56.6K, 56.6K, 56.9K, 57.2K, 58.0K, 58.2K, 58.3K, 59.2K, 59.7K, 60.0K, 60.8K, 61.0K, 61.3K, 61.5K, 61.5K, 61.7K, 62.1K, 62.2K, 62.2K, 64.5K, 65.8K, 66.6K, 67.0K, 67.2K, 69.5K, 73.0K, 73.5K, 73.6K, 73.9K, 74.7K, 76.0K, 77.0K, 77.6K, 79.7K, 96.4K, 98.1K, 98.5K, 100.5K, 108.7K, 111.3K, 111.8K, 121.8K.

**All runs:** 1 run(s), wall 50m17s (sum of per-run walls, idle time between runs excluded), 563 turns, 1116 tool calls, 423.0K output tokens, cache hit 0.948.

Turn classes across every bucket, read / edit / exec: 99/87/243 turns, 3.83/2.22/1.78 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 31m09s of round trip (command plus model time, ADR 0006 section 2): 62% of wall.

All runs: CI wait: 4m22s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m54s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
