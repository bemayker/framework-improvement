# Run statistics, run

Generated 2026-12-08 09:55 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 46 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 36m23s | 567 | 1128 | 2.27 | 14 | 407.6K |  | 366.1K |  | 0.953 | claude-opus-5-5 | 84/95/275 (exec 73% of wall) | 3.94/2.22/1.84 |  |

Wall is this run's last step end minus its first step start; steps sum to 36m24s.

Exec turns took 26m40s of round trip (command plus model time, ADR 0006 section 2): 73% of wall.

CI wait: 3m30s in `ci-poll.sh` calls; framework wall (wall less CI wait) 32m53s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a0072d98b0036ad27 | mayker-dev:reviewer | deliver | 5 | 5 | 25 | 6.25 | 4/0/0 | 6.25/n/a/n/a | 8.8K | 59.2K | 77.9K | 0.768 | claude-opus-5-5 |  |
| agent-a0ebdfca45b5006d4 | mayker-dev:builder | deliver | 5 | 11 | 24 | 2.4 | 2/3/5 | 3.50/3.33/1.40 | 7.2K | 64.2K | 73.3K | 0.896 | claude-sonnet-5-5 |  |
| agent-a18034551c7487996 | mayker-dev:orchestrator | deliver | 8 | 3 | 16 | 8.0 | 0/0/2 | n/a/n/a/8.00 | 10.3K | 52.1K | 69.6K | 0.555 | claude-fable-5-2 |  |
| agent-a1e9a31a01ee7c188 | mayker-dev:builder | deliver | 5 | 5 | 13 | 3.25 | 2/1/1 | 5.00/2.00/1.00 | 2.7K | 53.7K | 61.7K | 0.82 | claude-sonnet-5-5 |  |
| agent-a280ab7de8c7a5858 | mayker-dev:reviewer | deliver | 5 | 3 | 21 | 10.5 | 2/0/0 | 10.50/n/a/n/a | 5.9K | 46.8K | 66.4K | 0.594 | claude-opus-5-5 |  |
| agent-a2a37fd853d4b5af0 | mayker-dev:orchestrator | deliver | 5 | 7 | 19 | 3.17 | 1/1/4 | 8.00/2.00/2.25 | 5.8K | 57.6K | 66.2K | 0.868 | claude-fable-5-2 |  |
| agent-a2c8be9f07da42ad8 | mayker-dev:reviewer | deliver | 5 | 3 | 18 | 9.0 | 2/0/0 | 9.00/n/a/n/a | 4.1K | 43.3K | 57.9K | 0.554 | claude-opus-5-5 |  |
| agent-a2cb744cab8d5d8db | mayker-dev:builder | deliver | 5 | 5 | 15 | 3.75 | 1/2/1 | 5.00/4.50/1.00 | 4.8K | 53.0K | 60.6K | 0.771 | claude-sonnet-5-5 |  |
| agent-a2efd8b71e9ca1f65 | mayker-dev:builder | deliver | 5 | 14 | 25 | 1.92 | 4/1/8 | 2.50/3.00/1.50 | 6.5K | 65.9K | 74.5K | 0.934 | claude-sonnet-5-5 |  |
| agent-a33d1368726b82b9f | mayker-dev:builder | deliver | 5 | 14 | 28 | 2.15 | 1/1/11 | 4.00/3.00/1.91 | 6.6K | 69.1K | 77.6K | 0.934 | claude-sonnet-5-5 |  |
| agent-a371b457e0b5dc0f9 | mayker-dev:builder | deliver | 5 | 11 | 33 | 3.3 | 2/2/6 | 3.00/5.50/2.67 | 10.0K | 66.0K | 75.3K | 0.915 | claude-sonnet-5-5 |  |
| agent-a376b2c7de3bab86b | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 1/1/4 | 2.00/2.00/1.75 | 4.8K | 52.5K | 59.3K | 0.875 | claude-sonnet-5-5 |  |
| agent-a39ac9c28a298a628 | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 1/1/2 | 8.00/2.00/1.50 | 4.3K | 52.7K | 58.3K | 0.779 | claude-fable-5-2 |  |
| agent-a404481165b1230b6 | mayker-dev:orchestrator | deliver | 3 | 11 | 25 | 2.5 | 1/4/5 | 4.00/1.25/3.20 | 9.8K | 79.6K | 93.1K | 0.894 | claude-fable-5-2 |  |
| agent-a5a0f8b56b27446fd | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 6.00/2.00/1.50 | 3.5K | 49.8K | 55.6K | 0.829 | claude-fable-5-2 |  |
| agent-a5a7254b4dc736b29 | mayker-dev:builder | deliver | 5 | 10 | 15 | 1.67 | 1/2/6 | 3.00/2.50/1.17 | 4.1K | 48.5K | 52.2K | 0.92 | claude-sonnet-5-5 |  |
| agent-a61d5a63e2ae46d89 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 382 | 36.7K | 40.0K | 0.638 | claude-sonnet-5-5 |  |
| agent-a63663f8b4c9c65bb | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 534 | 36.7K | 40.0K | 0.638 | claude-sonnet-5-5 |  |
| agent-a65d6574c6a567acb | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 1/1/2 | 6.00/1.00/1.00 | 3.3K | 48.9K | 52.8K | 0.784 | claude-fable-5-2 |  |
| agent-a68a86caf9ff3fd3a | mayker-dev:builder | deliver | 5 | 7 | 9 | 1.5 | 2/1/3 | 1.50/2.00/1.33 | 4.7K | 45.9K | 51.9K | 0.88 | claude-sonnet-5-5 |  |
| agent-a73146a81f624e050 | mayker-dev:builder | deliver | 5 | 5 | 6 | 1.5 | 2/1/1 | 1.50/2.00/1.00 | 1.1K | 42.4K | 46.5K | 0.844 | claude-sonnet-5-5 |  |
| agent-a7823f0466f1669ee | mayker-dev:builder | deliver | 5 | 10 | 21 | 2.33 | 1/1/7 | 4.00/3.00/2.00 | 5.3K | 63.0K | 71.6K | 0.908 | claude-sonnet-5-5 |  |
| agent-a78a6acf8700794ab | mayker-dev:builder | deliver | 5 | 6 | 14 | 2.8 | 2/1/2 | 5.50/1.00/1.00 | 2.7K | 54.0K | 59.8K | 0.857 | claude-sonnet-5-5 |  |
| agent-a836f8a97c0536fe6 | mayker-dev:planner | deliver | 5 | 12 | 38 | 3.45 | 1/2/8 | 7.00/1.50/3.50 | 16.4K | 88.7K | 110.4K | 0.896 | claude-opus-5-5 |  |
| agent-a8edfcd7f67e759ad | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 1/1/3 | 2.00/2.00/4.00 | 5.7K | 52.4K | 59.2K | 0.853 | claude-fable-5-2 |  |
| agent-a93f88b8d9650e456 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 600 | 40.4K | 47.8K | 0.716 | claude-sonnet-5-5 |  |
| agent-a958f8ba7b9e88f42 | mayker-dev:planner | deliver | 5 | 9 | 24 | 3.0 | 1/2/4 | 7.00/1.50/1.75 | 11.3K | 80.4K | 97.4K | 0.865 | claude-opus-5-5 |  |
| agent-a9ef43f809f250db7 | mayker-dev:builder | deliver | 5 | 13 | 27 | 2.25 | 1/3/8 | 6.00/3.67/1.25 | 6.6K | 54.6K | 59.5K | 0.935 | claude-sonnet-5-5 |  |
| agent-aa149c0586dfc99af | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 1/1/4 | 2.00/2.00/1.50 | 5.1K | 54.6K | 62.6K | 0.871 | claude-sonnet-5-5 |  |
| agent-aa56dd2a78dc8dc0b | mayker-dev:reviewer | deliver | 5 | 4 | 15 | 5.0 | 3/0/0 | 5.00/n/a/n/a | 5.7K | 48.8K | 62.5K | 0.68 | claude-opus-5-5 |  |
| agent-aa8c8a01b3fa0d5d9 | mayker-dev:reviewer | deliver | 5 | 4 | 19 | 6.33 | 3/0/0 | 6.33/n/a/n/a | 5.8K | 50.5K | 66.1K | 0.719 | claude-opus-5-5 |  |
| agent-aab926a12e8531583 | mayker-dev:orchestrator | deliver | 5 | 5 | 10 | 2.5 | 1/1/2 | 7.00/1.00/1.00 | 3.2K | 53.5K | 58.6K | 0.835 | claude-fable-5-2 |  |
| agent-aba720b60d3840aa3 | mayker-dev:builder | deliver | 5 | 6 | 22 | 4.4 | 2/2/1 | 5.00/5.50/1.00 | 6.3K | 60.4K | 71.2K | 0.841 | claude-sonnet-5-5 |  |
| agent-ac4340db631dd749d | mayker-dev:orchestrator | deliver | 5 | 11 | 26 | 2.6 | 1/3/6 | 4.00/1.00/3.17 | 7.6K | 98.2K | 116.5K | 0.906 | claude-fable-5-2 |  |
| agent-ac6c385527e5d01e9 | mayker-dev:orchestrator | deliver | 5 | 10 | 24 | 2.67 | 0/3/5 | n/a/1.33/3.00 | 8.6K | 84.5K | 99.7K | 0.897 | claude-fable-5-2 |  |
| agent-acdabbc6b11b10016 | mayker-dev:orchestrator | deliver | 5 | 7 | 20 | 3.33 | 2/1/3 | 5.50/1.00/2.67 | 6.8K | 62.4K | 71.6K | 0.866 | claude-fable-5-2 |  |
| agent-acea4a80316b67e7b | mayker-dev:builder | deliver | 5 | 12 | 16 | 1.45 | 1/3/7 | 4.00/1.33/1.14 | 5.6K | 51.4K | 56.5K | 0.93 | claude-sonnet-5-5 |  |
| agent-aceb1993d7a7a4c66 | mayker-dev:planner | deliver | 5 | 10 | 35 | 3.89 | 1/2/5 | 7.00/1.50/2.80 | 18.9K | 87.1K | 110.6K | 0.889 | claude-opus-5-5 |  |
| agent-ad60daef5c769901d | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 1/1/2 | 7.00/2.00/3.00 | 3.9K | 52.0K | 60.7K | 0.767 | claude-fable-5-2 |  |
| agent-ad8d1aa045a307731 | mayker-dev:planner | deliver | 5 | 12 | 31 | 2.82 | 1/2/8 | 7.00/1.50/2.62 | 11.4K | 90.0K | 107.2K | 0.913 | claude-opus-5-5 |  |
| agent-adab8fa133570dac5 | mayker-dev:builder | deliver | 5 | 6 | 7 | 1.4 | 1/1/3 | 1.00/2.00/1.33 | 3.4K | 44.5K | 49.5K | 0.865 | claude-sonnet-5-5 |  |
| agent-ae245dbe67e1d452a | mayker-dev:builder | deliver | 5 | 7 | 18 | 3.0 | 1/2/3 | 4.00/3.50/2.33 | 7.2K | 59.9K | 68.8K | 0.868 | claude-sonnet-5-5 |  |
| agent-ae326ebb66d841403 | mayker-dev:orchestrator | deliver | 5 | 5 | 17 | 4.25 | 1/1/2 | 7.00/2.00/4.00 | 4.9K | 52.4K | 61.4K | 0.815 | claude-fable-5-2 |  |
| agent-aea9797ebdecc5e61 | mayker-dev:planner | deliver | 5 | 11 | 31 | 3.1 | 2/2/5 | 5.00/1.50/2.00 | 15.8K | 92.0K | 111.0K | 0.904 | claude-opus-5-5 |  |
| agent-af4a6cfedad1c9ac1 | mayker-dev:builder | deliver | 5 | 6 | 11 | 2.2 | 1/1/3 | 1.00/5.00/1.67 | 5.6K | 45.0K | 50.5K | 0.862 | claude-sonnet-5-5 |  |
| agent-afa71de8aee9642fe | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 684 | 40.6K | 48.0K | 0.715 | claude-sonnet-5-5 |  |

**46 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 13, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 62.1K, peak 116.5K, 0 above the auto threshold (80% of the serving model's window). Distribution: 40.0K, 40.0K, 46.5K, 47.8K, 48.0K, 49.5K, 50.5K, 51.9K, 52.2K, 52.8K, 55.6K, 56.5K, 57.9K, 58.3K, 58.6K, 59.2K, 59.3K, 59.5K, 59.8K, 60.6K, 60.7K, 61.4K, 61.7K, 62.5K, 62.6K, 66.1K, 66.2K, 66.4K, 68.8K, 69.6K, 71.2K, 71.6K, 71.6K, 73.3K, 74.5K, 75.3K, 77.6K, 77.9K, 93.1K, 97.4K, 99.7K, 107.2K, 110.4K, 110.6K, 111.0K, 116.5K.

**All runs:** 1 run(s), wall 36m23s (sum of per-run walls, idle time between runs excluded), 567 turns, 1128 tool calls, 407.6K output tokens, cache hit 0.953.

Turn classes across every bucket, read / edit / exec: 84/95/275 turns, 3.94/2.22/1.84 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 26m40s of round trip (command plus model time, ADR 0006 section 2): 73% of wall.

All runs: CI wait: 3m30s in `ci-poll.sh` calls; framework wall (wall less CI wait) 32m53s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
