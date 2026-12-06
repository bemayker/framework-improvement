# Run statistics, run

Generated 2026-12-06 07:52 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 46 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 48m53s | 533 | 1083 | 2.35 | 16 | 416.1K |  | 360.7K |  | 0.946 | claude-opus-5-5 | 94/74/240 (exec 60% of wall) | 3.49/2.32/2.01 |  |

Wall is this run's last step end minus its first step start; steps sum to 48m53s.

Exec turns took 29m35s of round trip (command plus model time, ADR 0006 section 2): 60% of wall.

CI wait: 4m21s in `ci-poll.sh` calls; framework wall (wall less CI wait) 44m32s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a04755dfc07725164 | mayker-dev:builder | deliver | 5 | 8 | 16 | 2.29 | 2/1/4 | 2.00/1.00/2.75 | 3.7K | 55.1K | 62.6K | 0.888 | claude-sonnet-5-5 |  |
| agent-a097bb2f5bf0b4d40 | mayker-dev:orchestrator | deliver | 3 | 12 | 26 | 2.36 | 1/2/8 | 4.00/2.50/2.12 | 11.2K | 97.1K | 114.2K | 0.902 | claude-fable-5-2 |  |
| agent-a199b082d99356bab | mayker-dev:planner | deliver | 5 | 12 | 34 | 3.09 | 1/1/8 | 7.00/2.00/2.12 | 15.2K | 102.5K | 126.9K | 0.908 | claude-opus-5-5 |  |
| agent-a1eafaffce9b08c2b | mayker-dev:builder | deliver | 5 | 10 | 25 | 2.78 | 1/3/5 | 1.00/3.33/2.80 | 8.5K | 63.3K | 73.9K | 0.904 | claude-sonnet-5-5 |  |
| agent-a32cf039463b05493 | mayker-dev:builder | deliver | 5 | 9 | 26 | 3.25 | 2/2/4 | 4.00/5.00/2.00 | 7.2K | 64.7K | 73.9K | 0.896 | claude-sonnet-5-5 |  |
| agent-a35c88ec1881e2a46 | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 0/1/3 | n/a/2.00/3.00 | 3.2K | 44.6K | 49.3K | 0.837 | claude-fable-5-2 |  |
| agent-a4261cee66bee7a3e | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 1/1/3 | 9.00/2.00/2.00 | 4.6K | 52.2K | 61.4K | 0.804 | claude-fable-5-2 |  |
| agent-a43fa516c24c61a11 | mayker-dev:orchestrator | deliver | 8 | 5 | 24 | 6.0 | 1/0/3 | 11.00/n/a/4.33 | 12.3K | 73.1K | 96.9K | 0.77 | claude-fable-5-2 |  |
| agent-a479ae8f51f3c8d0b | mayker-dev:builder | deliver | 5 | 7 | 9 | 1.5 | 1/1/4 | 2.00/2.00/1.25 | 4.6K | 45.8K | 50.5K | 0.884 | claude-sonnet-5-5 |  |
| agent-a4974bca4204dea76 | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 2/1/3 | 2.50/2.00/1.33 | 5.0K | 54.2K | 61.0K | 0.874 | claude-sonnet-5-5 |  |
| agent-a4de6871bbcc365d5 | mayker-dev:orchestrator | deliver | 5 | 7 | 17 | 2.83 | 2/1/3 | 4.50/2.00/2.00 | 5.4K | 55.9K | 64.4K | 0.868 | claude-fable-5-2 |  |
| agent-a4ea8d62c921a2d31 | mayker-dev:reviewer | deliver | 5 | 4 | 25 | 8.33 | 3/0/0 | 8.33/n/a/n/a | 7.5K | 53.8K | 72.9K | 0.705 | claude-opus-5-5 |  |
| agent-a5463b25e2f7ccb31 | mayker-dev:builder | deliver | 5 | 7 | 17 | 2.83 | 1/2/3 | 6.00/4.00/1.00 | 5.6K | 60.7K | 68.7K | 0.838 | claude-sonnet-5-5 |  |
| agent-a549752fdcff56c53 | mayker-dev:builder | deliver | 5 | 9 | 13 | 1.62 | 2/2/4 | 3.00/1.50/1.00 | 2.8K | 47.1K | 51.1K | 0.911 | claude-sonnet-5-5 |  |
| agent-a5b0a9ae76573b6fc | mayker-dev:builder | deliver | 5 | 5 | 6 | 1.5 | 2/1/1 | 1.50/2.00/1.00 | 1.1K | 40.6K | 43.7K | 0.851 | claude-sonnet-5-5 |  |
| agent-a65e49f189c4ff832 | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 0/1/4 | n/a/1.00/2.00 | 2.3K | 46.0K | 49.7K | 0.868 | claude-sonnet-5-5 |  |
| agent-a66eaaedc5b650985 | mayker-dev:orchestrator | deliver | 5 | 6 | 15 | 3.0 | 2/1/2 | 4.50/2.00/2.00 | 5.6K | 52.8K | 61.3K | 0.807 | claude-fable-5-2 |  |
| agent-a675e85b32f5cc710 | mayker-dev:builder | deliver | 5 | 10 | 33 | 3.67 | 2/2/5 | 6.00/6.50/1.60 | 9.0K | 63.1K | 75.2K | 0.881 | claude-sonnet-5-5 |  |
| agent-a6b1c5acd35091623 | mayker-dev:orchestrator | deliver | 5 | 12 | 29 | 2.9 | 0/3/6 | n/a/2.33/2.83 | 15.2K | 109.1K | 132.3K | 0.899 | claude-fable-5-2 |  |
| agent-a7556a7f837ef8fe0 | mayker-dev:builder | deliver | 5 | 13 | 28 | 2.33 | 2/1/9 | 3.00/3.00/2.11 | 7.1K | 67.5K | 76.5K | 0.928 | claude-sonnet-5-5 |  |
| agent-a81c54ece8e7af4b0 | mayker-dev:builder | deliver | 5 | 5 | 10 | 2.5 | 1/1/2 | 5.00/2.00/1.50 | 2.2K | 47.8K | 52.1K | 0.838 | claude-sonnet-5-5 |  |
| agent-a8653080179b5ba36 | mayker-dev:builder | deliver | 5 | 8 | 19 | 2.71 | 2/2/3 | 6.00/2.00/1.00 | 4.1K | 58.9K | 65.9K | 0.889 | claude-sonnet-5-5 |  |
| agent-a8c53f9d020d41864 | mayker-dev:reviewer | deliver | 5 | 6 | 17 | 3.4 | 5/0/0 | 3.40/n/a/n/a | 5.2K | 51.6K | 60.9K | 0.803 | claude-opus-5-5 |  |
| agent-a96114502b0d2b1a2 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 572 | 38.7K | 44.1K | 0.603 | claude-sonnet-5-5 |  |
| agent-a96490a2575381bd8 | mayker-dev:planner | deliver | 5 | 13 | 36 | 3.0 | 4/2/5 | 2.50/1.50/3.00 | 15.8K | 95.4K | 117.4K | 0.916 | claude-opus-5-5 |  |
| agent-a9c29d9df688725e8 | mayker-dev:orchestrator | deliver | 5 | 5 | 19 | 4.75 | 0/1/3 | n/a/2.00/5.67 | 5.8K | 56.8K | 68.0K | 0.806 | claude-fable-5-2 |  |
| agent-a9d8c3fe101a8e739 | mayker-dev:orchestrator | deliver | 5 | 9 | 22 | 2.75 | 1/2/5 | 5.00/1.00/3.00 | 6.2K | 75.2K | 97.0K | 0.876 | claude-fable-5-2 |  |
| agent-aa619fe63c8b21ac6 | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 1/1/2 | 4.00/2.00/1.50 | 3.0K | 43.5K | 48.8K | 0.835 | claude-fable-5-2 |  |
| agent-aa93a3cb7c862e7e8 | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 0/1/4 | n/a/2.00/3.75 | 4.9K | 54.0K | 60.1K | 0.854 | claude-fable-5-2 |  |
| agent-ab219ec9e2f8ae784 | mayker-dev:orchestrator | deliver | 5 | 6 | 19 | 3.8 | 0/1/3 | n/a/2.00/4.00 | 5.6K | 68.4K | 83.5K | 0.797 | claude-fable-5-2 |  |
| agent-ab41955e065769264 | mayker-dev:reviewer | deliver | 5 | 4 | 18 | 6.0 | 3/0/0 | 6.00/n/a/n/a | 4.5K | 45.8K | 58.4K | 0.681 | claude-opus-5-5 |  |
| agent-abbde3b253cdc76eb | mayker-dev:orchestrator | deliver | 5 | 6 | 8 | 2.0 | 2/1/1 | 2.50/2.00/1.00 | 3.7K | 43.4K | 48.2K | 0.815 | claude-fable-5-2 |  |
| agent-ac048c428aa96a881 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 618 | 40.2K | 47.7K | 0.716 | claude-sonnet-5-5 |  |
| agent-ac6400e6a1ba842dc | mayker-dev:builder | deliver | 5 | 6 | 14 | 2.8 | 2/1/2 | 3.50/5.00/1.00 | 5.8K | 57.1K | 66.7K | 0.844 | claude-sonnet-5-5 |  |
| agent-ac649a8a7f9d7299b | mayker-dev:reviewer | deliver | 5 | 3 | 8 | 4.0 | 2/0/0 | 4.00/n/a/n/a | 2.8K | 36.1K | 43.2K | 0.687 | claude-opus-5-5 |  |
| agent-ad7ab5702d186234e | mayker-dev:planner | deliver | 5 | 13 | 43 | 3.58 | 2/2/7 | 4.50/1.50/3.29 | 21.1K | 103.8K | 132.9K | 0.912 | claude-opus-5-5 |  |
| agent-ade2b77b78dd40bb7 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 0/0/1 | n/a/n/a/2.00 | 649 | 36.7K | 40.1K | 0.636 | claude-sonnet-5-5 |  |
| agent-ae43180cb2f2b6a20 | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 1/1/4 | 2.00/2.00/1.50 | 4.7K | 53.9K | 61.5K | 0.872 | claude-sonnet-5-5 |  |
| agent-ae498dd60987c68b7 | mayker-dev:planner | deliver | 5 | 10 | 25 | 2.78 | 0/2/4 | n/a/1.50/4.00 | 11.2K | 95.5K | 115.9K | 0.879 | claude-opus-5-5 |  |
| agent-ae5a2a3f32aa66e59 | mayker-dev:reviewer | deliver | 5 | 5 | 19 | 4.75 | 4/0/0 | 4.75/n/a/n/a | 5.9K | 52.2K | 63.9K | 0.791 | claude-opus-5-5 |  |
| agent-af0dbd2984b195ebe | mayker-dev:builder | deliver | 5 | 6 | 19 | 3.8 | 1/1/3 | 5.00/7.00/2.33 | 6.6K | 59.5K | 68.2K | 0.846 | claude-sonnet-5-5 |  |
| agent-af8c28e51e5e88613 | mayker-dev:reviewer | deliver | 5 | 5 | 24 | 8.0 | 3/0/0 | 8.00/n/a/n/a | 8.9K | 57.9K | 73.7K | 0.778 | claude-opus-5-5 |  |
| agent-afab7d11df2fa4030 | mayker-dev:builder | deliver | 5 | 6 | 8 | 1.6 | 2/1/2 | 2.00/2.00/1.00 | 3.6K | 45.0K | 50.1K | 0.864 | claude-sonnet-5-5 |  |
| agent-afae8c6d70841771c | mayker-dev:planner | deliver | 5 | 11 | 30 | 3.0 | 1/2/6 | 7.00/1.50/2.00 | 16.2K | 90.5K | 108.4K | 0.891 | claude-opus-5-5 |  |
| agent-afb92557cfbdfc5b2 | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 4.00/1.00/2.00 | 3.2K | 52.8K | 59.1K | 0.856 | claude-sonnet-5-5 |  |
| agent-afc1d877b72cc9a72 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 703 | 40.2K | 47.2K | 0.579 | claude-sonnet-5-5 |  |

**46 dispatch(es)** in `deliver` (mayker-dev:builder 22, mayker-dev:orchestrator 13, mayker-dev:planner 5, mayker-dev:reviewer 6): median ctx max 63.2K, peak 132.9K, 0 above the auto threshold (80% of the serving model's window). Distribution: 40.1K, 43.2K, 43.7K, 44.1K, 47.2K, 47.7K, 48.2K, 48.8K, 49.3K, 49.7K, 50.1K, 50.5K, 51.1K, 52.1K, 58.4K, 59.1K, 60.1K, 60.9K, 61.0K, 61.3K, 61.4K, 61.5K, 62.6K, 63.9K, 64.4K, 65.9K, 66.7K, 68.0K, 68.2K, 68.7K, 72.9K, 73.7K, 73.9K, 73.9K, 75.2K, 76.5K, 83.5K, 96.9K, 97.0K, 108.4K, 114.2K, 115.9K, 117.4K, 126.9K, 132.3K, 132.9K.

**All runs:** 1 run(s), wall 48m53s (sum of per-run walls, idle time between runs excluded), 533 turns, 1083 tool calls, 416.1K output tokens, cache hit 0.946.

Turn classes across every bucket, read / edit / exec: 94/74/240 turns, 3.49/2.32/2.01 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 29m35s of round trip (command plus model time, ADR 0006 section 2): 60% of wall.

All runs: CI wait: 4m21s in `ci-poll.sh` calls; framework wall (wall less CI wait) 44m32s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
