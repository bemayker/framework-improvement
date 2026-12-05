# Run statistics, run

Generated 2026-12-05 09:02 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 50 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 47m54s | 592 | 1204 | 2.32 | 15 | 496.2K |  | 363.3K |  | 0.949 | claude-opus-5-5 | 90/94/283 (exec 70% of wall) | 4.13/2.26/1.90 |  |

Wall is this run's last step end minus its first step start; steps sum to 47m53s.

Exec turns took 33m28s of round trip (command plus model time, ADR 0006 section 2): 70% of wall.

CI wait: 4m40s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m13s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a0341bc7aa26d52c3 | mayker-dev:orchestrator | deliver | 5 | 5 | 16 | 4.0 | 0/1/3 | n/a/2.00/4.67 | 4.6K | 64.0K | 74.1K | 0.811 | claude-fable-5-2 |  |
| agent-a04ca720fe98d0da9 | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 0/1/3 | n/a/1.00/3.33 | 3.5K | 68.5K | 77.1K | 0.775 | claude-fable-5-2 |  |
| agent-a211b1a86abb52461 | mayker-dev:builder | deliver | 5 | 4 | 4 | 1.33 | 2/0/1 | 1.50/n/a/1.00 | 1.2K | 42.4K | 48.2K | 0.798 | claude-sonnet-5-5 |  |
| agent-a218a3dedefb6403e | mayker-dev:reviewer | deliver | 5 | 4 | 24 | 8.0 | 3/0/0 | 8.00/n/a/n/a | 8.2K | 55.3K | 77.7K | 0.694 | claude-opus-5-5 |  |
| agent-a26bc904d1be4e9d8 | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 1/1/2 | 5.00/2.00/1.00 | 3.2K | 44.7K | 48.7K | 0.843 | claude-fable-5-2 |  |
| agent-a27c2a52902efb42c | mayker-dev:builder | deliver | 5 | 8 | 22 | 3.14 | 2/4/1 | 5.00/2.75/1.00 | 7.8K | 66.7K | 77.0K | 0.882 | claude-sonnet-5-5 |  |
| agent-a2be7c240c79d450a | mayker-dev:reviewer | deliver | 5 | 4 | 21 | 7.0 | 3/0/0 | 7.00/n/a/n/a | 6.7K | 49.9K | 63.8K | 0.681 | claude-opus-5-5 |  |
| agent-a310e6870ab1313ba | mayker-dev:planner | deliver | 5 | 17 | 37 | 2.31 | 2/3/11 | 4.50/1.33/2.18 | 19.5K | 93.5K | 109.4K | 0.94 | claude-opus-5-5 |  |
| agent-a363e011fa9577f28 | mayker-dev:orchestrator | deliver | 8 | 4 | 19 | 6.33 | 1/0/2 | 5.00/n/a/7.00 | 13.4K | 70.6K | 87.8K | 0.744 | claude-fable-5-2 |  |
| agent-a3d2c256b27a744f0 | mayker-dev:orchestrator | deliver | 5 | 8 | 16 | 2.29 | 0/2/5 | n/a/1.00/2.80 | 7.0K | 65.7K | 76.6K | 0.854 | claude-fable-5-2 |  |
| agent-a418aae082d334eaf | mayker-dev:orchestrator | deliver | 5 | 7 | 23 | 3.83 | 1/1/4 | 7.00/1.00/3.75 | 9.1K | 70.7K | 87.0K | 0.851 | claude-fable-5-2 |  |
| agent-a4705e2ac26997e9f | mayker-dev:builder | deliver | 5 | 8 | 15 | 2.14 | 1/1/5 | 5.00/3.00/1.40 | 4.1K | 60.5K | 67.1K | 0.89 | claude-sonnet-5-5 |  |
| agent-a4a055645ae41dea7 | general-purpose | deliver | 5 | 4 | 6 | 2.0 | 0/0/0 | n/a/n/a/n/a | 2.9K | 43.4K | 56.3K | 0.676 | claude-opus-5-5 |  |
| agent-a4ba5fa45ac06709e | mayker-dev:orchestrator | deliver | 5 | 9 | 22 | 2.75 | 3/1/4 | 3.00/1.00/3.00 | 6.7K | 53.9K | 61.5K | 0.873 | claude-fable-5-2 |  |
| agent-a514f57eb10eedf05 | mayker-dev:builder | deliver | 5 | 8 | 11 | 1.57 | 2/3/2 | 2.50/1.33/1.00 | 2.6K | 43.7K | 47.2K | 0.905 | claude-sonnet-5-5 |  |
| agent-a541d82ca162cb71c | mayker-dev:planner | deliver | 5 | 11 | 27 | 2.7 | 1/3/6 | 9.00/1.67/2.17 | 14.7K | 84.7K | 99.2K | 0.901 | claude-opus-5-5 |  |
| agent-a58cbc8cf3383de15 | mayker-dev:reviewer | deliver | 5 | 3 | 14 | 7.0 | 2/0/0 | 7.00/n/a/n/a | 6.9K | 45.9K | 63.1K | 0.542 | claude-opus-5-5 |  |
| agent-a5a380cdc75058e7c | mayker-dev:builder | deliver | 5 | 7 | 34 | 5.67 | 2/2/2 | 7.50/8.50/1.00 | 9.8K | 68.7K | 80.4K | 0.862 | claude-sonnet-5-5 |  |
| agent-a66e3a22819eb1a5f | mayker-dev:planner | deliver | 5 | 13 | 34 | 2.83 | 2/1/8 | 4.00/2.00/1.88 | 17.7K | 92.4K | 111.6K | 0.907 | claude-opus-5-5 |  |
| agent-a6b386f8532a7c57b | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 1/1/2 | 5.00/2.00/1.00 | 3.4K | 44.7K | 48.6K | 0.782 | claude-fable-5-2 |  |
| agent-a713e64aaaa01ab60 | general-purpose | deliver | 5 | 3 | 4 | 2.0 | 0/0/0 | n/a/n/a/n/a | 1.2K | 39.8K | 57.4K | 0.519 | claude-opus-5-5 |  |
| agent-a7d007c96667927ac | mayker-dev:builder | deliver | 5 | 11 | 28 | 2.8 | 2/3/5 | 4.50/3.67/1.60 | 8.1K | 70.8K | 79.1K | 0.898 | claude-sonnet-5-5 |  |
| agent-a82a297d63afb4a65 | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 1/1/2 | 8.00/2.00/1.50 | 5.1K | 57.8K | 65.4K | 0.774 | claude-fable-5-2 |  |
| agent-a8df98d2cfa093746 | mayker-dev:builder | deliver | 5 | 6 | 20 | 4.0 | 2/1/2 | 5.00/7.00/1.50 | 8.5K | 63.2K | 73.7K | 0.842 | claude-sonnet-5-5 |  |
| agent-a93265a42bb1d2b93 | mayker-dev:builder | deliver | 5 | 5 | 7 | 1.75 | 1/1/2 | 3.00/2.00/1.00 | 4.0K | 45.5K | 49.6K | 0.844 | claude-sonnet-5-5 |  |
| agent-a956eb68d2e578924 | mayker-dev:orchestrator | deliver | 5 | 6 | 19 | 3.8 | 1/1/3 | 9.00/2.00/2.67 | 6.1K | 65.6K | 76.0K | 0.841 | claude-fable-5-2 |  |
| agent-a95b5c20fd18bc4e8 | general-purpose | deliver | 5 | 6 | 11 | 2.2 | 0/0/0 | n/a/n/a/n/a | 3.3K | 52.1K | 72.2K | 0.769 | claude-opus-5-5 |  |
| agent-a9b33dfab8f5afbda | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 603 | 36.6K | 39.5K | 0.652 | claude-sonnet-5-5 |  |
| agent-a9b6d7323331441a4 | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 3.00/5.00/1.00 | 5.9K | 56.6K | 64.2K | 0.852 | claude-sonnet-5-5 |  |
| agent-a9d8b32535b3332bd | mayker-dev:planner | deliver | 5 | 13 | 39 | 3.25 | 1/2/9 | 7.00/1.50/3.22 | 21.1K | 95.6K | 115.3K | 0.919 | claude-opus-5-5 |  |
| agent-aa195dcb0c9e6e1e6 | mayker-dev:builder | deliver | 5 | 5 | 7 | 1.75 | 1/1/2 | 3.00/2.00/1.00 | 4.3K | 52.3K | 58.3K | 0.83 | claude-sonnet-5-5 |  |
| agent-aa1d12f44bccdd3b6 | mayker-dev:reviewer | deliver | 5 | 5 | 19 | 4.75 | 4/0/0 | 4.75/n/a/n/a | 6.4K | 54.8K | 67.3K | 0.791 | claude-opus-5-5 |  |
| agent-aa2ddaebe8ed5c56a | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 881 | 40.4K | 47.7K | 0.722 | claude-sonnet-5-5 |  |
| agent-aa45962f596ff61d0 | mayker-dev:builder | deliver | 5 | 7 | 19 | 3.17 | 2/1/3 | 6.50/3.00/1.00 | 4.2K | 64.4K | 72.8K | 0.87 | claude-sonnet-5-5 |  |
| agent-aab3aba09338e9b48 | mayker-dev:builder | deliver | 5 | 11 | 17 | 1.7 | 1/1/8 | 1.00/2.00/1.75 | 5.6K | 59.6K | 68.5K | 0.917 | claude-sonnet-5-5 |  |
| agent-aaf9df269d8f84539 | mayker-dev:builder | deliver | 5 | 7 | 13 | 2.17 | 2/1/3 | 3.00/2.00/1.67 | 5.7K | 58.3K | 66.7K | 0.871 | claude-sonnet-5-5 |  |
| agent-abfb0ee27c2b2ae54 | mayker-dev:orchestrator | deliver | 5 | 11 | 26 | 2.6 | 0/3/7 | n/a/2.00/2.86 | 9.9K | 94.8K | 112.9K | 0.905 | claude-fable-5-2 |  |
| agent-ac8614fea7e616b04 | mayker-dev:planner | deliver | 5 | 11 | 36 | 3.6 | 0/2/8 | n/a/1.50/4.12 | 13.5K | 89.7K | 106.3K | 0.907 | claude-opus-5-5 |  |
| agent-aca1a4a85f1a3ccbd | mayker-dev:builder | deliver | 5 | 12 | 23 | 2.09 | 1/1/9 | 4.00/3.00/1.78 | 5.8K | 64.9K | 72.0K | 0.925 | claude-sonnet-5-5 |  |
| agent-ad290f95bd7ea98ea | mayker-dev:builder | deliver | 5 | 8 | 17 | 2.43 | 2/1/4 | 5.50/1.00/1.25 | 3.4K | 57.5K | 63.4K | 0.893 | claude-sonnet-5-5 |  |
| agent-ad58464faf55667ec | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 1/1/4 | 2.00/2.00/1.50 | 4.8K | 47.0K | 51.9K | 0.885 | claude-sonnet-5-5 |  |
| agent-ad6a3d0461fc8d42b | mayker-dev:builder | deliver | 5 | 7 | 18 | 3.0 | 2/1/3 | 6.50/1.00/1.33 | 3.3K | 60.4K | 66.8K | 0.875 | claude-sonnet-5-5 |  |
| agent-add16535fc8b75ae5 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 753 | 40.4K | 47.7K | 0.721 | claude-sonnet-5-5 |  |
| agent-ade913aff7549453a | mayker-dev:orchestrator | deliver | 3 | 8 | 20 | 2.86 | 0/3/4 | n/a/2.00/3.50 | 8.2K | 80.0K | 92.9K | 0.855 | claude-fable-5-2 |  |
| agent-adf55a2bc09aff8c5 | mayker-dev:reviewer | deliver | 5 | 6 | 31 | 6.2 | 5/0/0 | 6.20/n/a/n/a | 9.9K | 61.0K | 78.1K | 0.814 | claude-opus-5-5 |  |
| agent-ae3f408a972a03ee7 | mayker-dev:orchestrator | deliver | 5 | 5 | 14 | 3.5 | 0/1/3 | n/a/2.00/4.00 | 4.8K | 62.8K | 72.6K | 0.769 | claude-fable-5-2 |  |
| agent-ae8a70888964898fa | mayker-dev:orchestrator | deliver | 5 | 7 | 24 | 4.0 | 1/1/3 | 9.00/2.00/3.67 | 7.3K | 73.5K | 90.6K | 0.85 | claude-fable-5-2 |  |
| agent-af46a9b3530913e83 | mayker-dev:builder | deliver | 5 | 8 | 18 | 2.57 | 1/3/3 | 6.00/3.00/1.00 | 4.8K | 55.4K | 60.2K | 0.896 | claude-sonnet-5-5 |  |
| agent-af6d6506ba9d9e1c5 | mayker-dev:builder | deliver | 5 | 7 | 19 | 3.17 | 1/2/3 | 8.00/4.00/1.00 | 6.4K | 65.1K | 73.6K | 0.839 | claude-sonnet-5-5 |  |
| agent-afefc4d6fc6b2a55f | mayker-dev:builder | deliver | 5 | 8 | 22 | 3.14 | 2/3/2 | 5.00/3.33/1.00 | 7.9K | 65.4K | 74.1K | 0.885 | claude-sonnet-5-5 |  |

**50 dispatch(es)** in `deliver` (general-purpose 3, mayker-dev:builder 23, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 72.1K, peak 115.3K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.5K, 47.2K, 47.7K, 47.7K, 48.2K, 48.6K, 48.7K, 49.6K, 51.9K, 56.3K, 57.4K, 58.3K, 60.2K, 61.5K, 63.1K, 63.4K, 63.8K, 64.2K, 65.4K, 66.7K, 66.8K, 67.1K, 67.3K, 68.5K, 72.0K, 72.2K, 72.6K, 72.8K, 73.6K, 73.7K, 74.1K, 74.1K, 76.0K, 76.6K, 77.0K, 77.1K, 77.7K, 78.1K, 79.1K, 80.4K, 87.0K, 87.8K, 90.6K, 92.9K, 99.2K, 106.3K, 109.4K, 111.6K, 112.9K, 115.3K.

**All runs:** 1 run(s), wall 47m54s (sum of per-run walls, idle time between runs excluded), 592 turns, 1204 tool calls, 496.2K output tokens, cache hit 0.949.

Turn classes across every bucket, read / edit / exec: 90/94/283 turns, 4.13/2.26/1.90 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 33m28s of round trip (command plus model time, ADR 0006 section 2): 70% of wall.

All runs: CI wait: 4m40s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m13s.

3 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/1).
