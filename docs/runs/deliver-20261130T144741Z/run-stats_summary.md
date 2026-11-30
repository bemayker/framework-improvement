# Run statistics, run

Generated 2026-11-30 15:27 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 47 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 39m25s | 572 | 1155 | 2.3 | 15 | 425.3K |  | 494.9K |  | 0.963 | claude-opus-5-5 | 86/88/277 (exec 81% of wall) | 3.85/2.15/1.82 |  |

Wall is this run's last step end minus its first step start; steps sum to 39m25s.

Exec turns took 32m01s of round trip (command plus model time, ADR 0006 section 2): 81% of wall.

CI wait: 6m16s in `ci-poll.sh` calls; framework wall (wall less CI wait) 33m09s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a063c9df604acb485 | mayker-dev:orchestrator | deliver | 5 | 6 | 19 | 3.8 | 1/1/2 | 7.00/2.00/3.50 | 5.0K | 53.0K | 61.0K | 0.808 | claude-fable-5-2 |  |
| agent-a0ac7bc4f038525d5 | mayker-dev:builder | deliver | 5 | 9 | 18 | 2.25 | 2/2/4 | 3.50/3.50/1.00 | 7.7K | 51.0K | 58.2K | 0.903 | claude-sonnet-5-5 |  |
| agent-a0d19ab98e382dd18 | mayker-dev:builder | deliver | 5 | 14 | 24 | 1.85 | 2/1/10 | 4.00/3.00/1.30 | 5.9K | 62.4K | 69.3K | 0.937 | claude-sonnet-5-5 |  |
| agent-a10f43c764ee2c19e | mayker-dev:builder | deliver | 5 | 9 | 15 | 1.88 | 2/1/5 | 2.50/3.00/1.40 | 5.8K | 54.4K | 61.6K | 0.903 | claude-sonnet-5-5 |  |
| agent-a11b871b5e3a8fc18 | mayker-dev:planner | deliver | 5 | 13 | 37 | 3.08 | 1/2/7 | 8.00/2.00/2.14 | 17.2K | 84.5K | 110.0K | 0.9 | claude-opus-5-5 |  |
| agent-a1759d9bf5c236cc1 | mayker-dev:builder | deliver | 5 | 9 | 14 | 1.75 | 2/2/4 | 3.00/1.50/1.25 | 6.7K | 55.0K | 62.4K | 0.902 | claude-sonnet-5-5 |  |
| agent-a1b025f2c120ab502 | mayker-dev:orchestrator | deliver | 5 | 9 | 17 | 2.12 | 0/3/4 | n/a/1.33/2.00 | 6.2K | 80.9K | 97.3K | 0.866 | claude-fable-5-2 |  |
| agent-a1dbfa0f6b0316c90 | mayker-dev:reviewer | deliver | 5 | 4 | 23 | 7.67 | 3/0/0 | 7.67/n/a/n/a | 7.3K | 53.4K | 70.2K | 0.718 | claude-opus-5-5 |  |
| agent-a2132eeac315d8eb8 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 650 | 36.6K | 39.7K | 0.646 | claude-sonnet-5-5 |  |
| agent-a243709bea686b196 | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 1/1/4 | 3.00/2.00/1.75 | 6.5K | 53.9K | 62.8K | 0.87 | claude-sonnet-5-5 |  |
| agent-a29618b46374a9c30 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 788 | 40.1K | 47.3K | 0.722 | claude-sonnet-5-5 |  |
| agent-a2f008f9b693f0a8f | mayker-dev:orchestrator | deliver | 5 | 12 | 31 | 2.82 | 1/3/6 | 1.00/1.00/3.67 | 11.8K | 89.4K | 104.2K | 0.915 | claude-fable-5-2 |  |
| agent-a319c2d811b5d8aef | mayker-dev:builder | deliver | 5 | 6 | 14 | 2.8 | 2/1/2 | 5.50/1.00/1.00 | 2.9K | 52.4K | 58.2K | 0.859 | claude-sonnet-5-5 |  |
| agent-a31f3dfdd3cb4b129 | mayker-dev:reviewer | deliver | 5 | 4 | 19 | 6.33 | 3/0/0 | 6.33/n/a/n/a | 5.1K | 49.2K | 62.9K | 0.732 | claude-opus-5-5 |  |
| agent-a3ae085dbcac6af8b | mayker-dev:planner | deliver | 5 | 18 | 44 | 2.59 | 1/5/9 | 1.00/1.60/2.89 | 22.0K | 100.8K | 128.4K | 0.929 | claude-opus-5-5 |  |
| agent-a5376e4836a0a3fa8 | mayker-dev:planner | deliver | 5 | 15 | 41 | 2.93 | 3/3/6 | 4.00/1.00/3.00 | 19.6K | 92.3K | 116.4K | 0.926 | claude-opus-5-5 |  |
| agent-a553972df20510ce0 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 472 | 36.4K | 39.4K | 0.65 | claude-sonnet-5-5 |  |
| agent-a59ed93c2ebf5d903 | mayker-dev:builder | deliver | 5 | 9 | 25 | 3.12 | 2/2/4 | 3.50/5.00/2.00 | 7.7K | 63.7K | 73.6K | 0.872 | claude-sonnet-5-5 |  |
| agent-a5bc6b5f859e16693 | mayker-dev:builder | deliver | 5 | 8 | 19 | 2.71 | 2/2/3 | 4.00/4.00/1.00 | 6.3K | 56.5K | 65.6K | 0.855 | claude-sonnet-5-5 |  |
| agent-a5eef2e3f38dbf3f0 | mayker-dev:orchestrator | deliver | 3 | 10 | 25 | 2.78 | 0/3/6 | n/a/1.33/3.50 | 12.4K | 83.6K | 98.0K | 0.883 | claude-fable-5-2 |  |
| agent-a619e61cb3f7959f7 | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 6.00/2.00/1.50 | 3.2K | 47.1K | 51.4K | 0.782 | claude-fable-5-2 |  |
| agent-a62d4440b6c7a1ce4 | mayker-dev:orchestrator | deliver | 8 | 3 | 10 | 5.0 | 0/0/2 | n/a/n/a/5.00 | 9.7K | 56.2K | 66.4K | 0.698 | claude-fable-5-2 |  |
| agent-a65686c194a39565e | mayker-dev:orchestrator | deliver | 5 | 5 | 10 | 2.5 | 0/1/1 | n/a/2.00/1.00 | 3.0K | 47.7K | 53.8K | 0.83 | claude-fable-5-2 |  |
| agent-a7024175d609f15f9 | mayker-dev:builder | deliver | 5 | 18 | 34 | 2.0 | 3/1/12 | 3.33/3.00/1.67 | 7.7K | 70.2K | 81.8K | 0.946 | claude-sonnet-5-5 |  |
| agent-a8245a661aaa8fc67 | mayker-dev:orchestrator | deliver | 5 | 7 | 20 | 3.33 | 1/1/4 | 1.00/2.00/4.25 | 6.5K | 74.0K | 92.5K | 0.847 | claude-fable-5-2 |  |
| agent-a8251c9a07ad20399 | mayker-dev:builder | deliver | 5 | 7 | 18 | 3.0 | 2/2/2 | 6.00/1.50/1.50 | 3.9K | 56.2K | 63.0K | 0.875 | claude-sonnet-5-5 |  |
| agent-a85f93abbe3cffd4e | mayker-dev:reviewer | deliver | 5 | 3 | 20 | 10.0 | 2/0/0 | 10.00/n/a/n/a | 5.8K | 46.9K | 66.5K | 0.598 | claude-opus-5-5 |  |
| agent-a86c0bacb188f0472 | mayker-dev:builder | deliver | 5 | 5 | 10 | 2.5 | 1/1/2 | 4.00/3.00/1.50 | 2.6K | 49.5K | 54.4K | 0.836 | claude-sonnet-5-5 |  |
| agent-a879a48035e389daf | mayker-dev:orchestrator | deliver | 5 | 6 | 12 | 2.4 | 0/1/3 | n/a/1.00/1.33 | 3.4K | 57.5K | 65.4K | 0.849 | claude-fable-5-2 |  |
| agent-a8db7b82d2a4a848f | mayker-dev:builder | deliver | 5 | 8 | 20 | 2.86 | 1/3/3 | 7.00/3.33/1.00 | 5.1K | 55.8K | 61.5K | 0.893 | claude-sonnet-5-5 |  |
| agent-a987217158d80bb29 | mayker-dev:orchestrator | deliver | 5 | 8 | 21 | 3.0 | 1/1/4 | 8.00/2.00/2.50 | 7.1K | 61.3K | 69.7K | 0.885 | claude-fable-5-2 |  |
| agent-a98edaad770d1a310 | mayker-dev:builder | deliver | 5 | 3 | 5 | 2.5 | 2/0/0 | 2.50/n/a/n/a | 1.0K | 40.2K | 47.8K | 0.719 | claude-sonnet-5-5 |  |
| agent-a9cae935bd55622ad | mayker-dev:builder | deliver | 5 | 13 | 25 | 2.08 | 2/1/9 | 4.00/3.00/1.56 | 5.7K | 63.6K | 71.3K | 0.93 | claude-sonnet-5-5 |  |
| agent-a9dbf782a6cb051b7 | mayker-dev:orchestrator | deliver | 5 | 8 | 19 | 2.71 | 2/1/4 | 4.50/2.00/2.00 | 7.2K | 53.3K | 61.7K | 0.887 | claude-fable-5-2 |  |
| agent-aaa67ddf6b8e1f392 | mayker-dev:planner | deliver | 5 | 15 | 39 | 2.79 | 2/2/7 | 1.50/1.00/2.57 | 17.4K | 99.8K | 126.2K | 0.925 | claude-opus-5-5 |  |
| agent-aaad446676a3c6d08 | mayker-dev:reviewer | deliver | 5 | 4 | 14 | 4.67 | 3/0/0 | 4.67/n/a/n/a | 5.4K | 49.2K | 62.8K | 0.681 | claude-opus-5-5 |  |
| agent-aab1ebea27a8f9135 | mayker-dev:builder | deliver | 5 | 10 | 23 | 2.56 | 3/3/3 | 3.33/3.33/1.00 | 7.3K | 64.6K | 73.2K | 0.908 | claude-sonnet-5-5 |  |
| agent-ab9663fe6069eb77e | mayker-dev:builder | deliver | 5 | 8 | 14 | 2.0 | 2/1/4 | 2.50/2.00/1.75 | 5.9K | 55.6K | 63.1K | 0.889 | claude-sonnet-5-5 |  |
| agent-ac0503a43435bde75 | mayker-dev:builder | deliver | 5 | 6 | 25 | 5.0 | 2/1/2 | 5.50/12.00/1.00 | 6.4K | 58.6K | 68.7K | 0.844 | claude-sonnet-5-5 |  |
| agent-ad727c3e06189a00a | mayker-dev:planner | deliver | 5 | 13 | 35 | 2.92 | 1/1/8 | 3.00/2.00/3.00 | 12.8K | 79.1K | 102.6K | 0.914 | claude-opus-5-5 |  |
| agent-adf5c4e6261f31b20 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 464 | 36.6K | 39.7K | 0.647 | claude-sonnet-5-5 |  |
| agent-ae356031f927ef1a8 | mayker-dev:builder | deliver | 5 | 6 | 12 | 2.4 | 2/1/2 | 4.00/2.00/1.00 | 3.0K | 54.0K | 60.5K | 0.856 | claude-sonnet-5-5 |  |
| agent-aeed280943263ef33 | mayker-dev:orchestrator | deliver | 5 | 6 | 12 | 2.4 | 0/1/3 | n/a/1.00/1.33 | 3.4K | 56.1K | 63.1K | 0.813 | claude-fable-5-2 |  |
| agent-af89bf44ccfda2148 | mayker-dev:builder | deliver | 5 | 8 | 31 | 4.43 | 2/2/3 | 8.00/6.00/1.00 | 9.1K | 66.4K | 76.7K | 0.882 | claude-sonnet-5-5 |  |
| agent-af8cc8bbdf3eb88be | mayker-dev:reviewer | deliver | 5 | 4 | 19 | 6.33 | 3/0/0 | 6.33/n/a/n/a | 4.2K | 47.7K | 59.5K | 0.688 | claude-opus-5-5 |  |
| agent-afa2dcf6ab8b87d94 | mayker-dev:orchestrator | deliver | 5 | 7 | 16 | 2.67 | 1/1/4 | 1.00/1.00/3.50 | 5.5K | 54.6K | 60.3K | 0.877 | claude-fable-5-2 |  |
| agent-afd830497d2ec2219 | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 0/1/1 | n/a/2.00/1.00 | 3.2K | 55.5K | 64.5K | 0.816 | claude-fable-5-2 |  |

**47 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 63.1K, peak 128.4K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.4K, 39.7K, 39.7K, 47.3K, 47.8K, 51.4K, 53.8K, 54.4K, 58.2K, 58.2K, 59.5K, 60.3K, 60.5K, 61.0K, 61.5K, 61.6K, 61.7K, 62.4K, 62.8K, 62.8K, 62.9K, 63.0K, 63.1K, 63.1K, 64.5K, 65.4K, 65.6K, 66.4K, 66.5K, 68.7K, 69.3K, 69.7K, 70.2K, 71.3K, 73.2K, 73.6K, 76.7K, 81.8K, 92.5K, 97.3K, 98.0K, 102.6K, 104.2K, 110.0K, 116.4K, 126.2K, 128.4K.

**All runs:** 1 run(s), wall 39m25s (sum of per-run walls, idle time between runs excluded), 572 turns, 1155 tool calls, 425.3K output tokens, cache hit 0.963.

Turn classes across every bucket, read / edit / exec: 86/88/277 turns, 3.85/2.15/1.82 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 32m01s of round trip (command plus model time, ADR 0006 section 2): 81% of wall.

All runs: CI wait: 6m16s in `ci-poll.sh` calls; framework wall (wall less CI wait) 33m09s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
