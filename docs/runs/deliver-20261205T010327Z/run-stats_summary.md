# Run statistics, run

Generated 2026-12-05 01:50 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 48 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 46m55s | 564 | 1088 | 2.2 | 14 | 421.5K |  | 361.9K |  | 0.953 | claude-opus-5-5 | 95/75/275 (exec 69% of wall) | 3.87/2.23/1.67 |  |

Wall is this run's last step end minus its first step start; steps sum to 46m55s.

Exec turns took 32m23s of round trip (command plus model time, ADR 0006 section 2): 69% of wall.

CI wait: 3m50s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m04s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a007e6cfe2f2270c7 | mayker-dev:planner | deliver | 5 | 10 | 28 | 3.11 | 1/2/5 | 7.00/1.50/2.20 | 10.9K | 83.0K | 96.2K | 0.9 | claude-opus-5-5 |  |
| agent-a00c576258efa6736 | mayker-dev:builder | deliver | 5 | 6 | 21 | 4.2 | 2/1/2 | 5.00/9.00/1.00 | 6.7K | 59.9K | 68.9K | 0.845 | claude-sonnet-5-5 |  |
| agent-a09fa3b42dfe7e9e3 | mayker-dev:orchestrator | deliver | 5 | 6 | 7 | 1.75 | 0/1/3 | n/a/1.00/2.00 | 3.4K | 44.8K | 48.1K | 0.821 | claude-fable-5-2 |  |
| agent-a223003573aeade9b | mayker-dev:planner | deliver | 5 | 8 | 20 | 2.86 | 1/1/5 | 6.00/2.00/2.40 | 12.1K | 77.4K | 93.3K | 0.871 | claude-opus-5-5 |  |
| agent-a24fded48cd300cb4 | mayker-dev:planner | deliver | 5 | 13 | 35 | 2.92 | 2/2/7 | 4.00/1.50/1.71 | 19.1K | 97.4K | 118.6K | 0.917 | claude-opus-5-5 |  |
| agent-a2851cfa44c3f7fb1 | mayker-dev:orchestrator | deliver | 3 | 11 | 28 | 2.8 | 1/2/7 | 4.00/1.50/3.00 | 13.7K | 99.9K | 120.3K | 0.891 | claude-fable-5-2 |  |
| agent-a29824fbbc11a4a30 | mayker-dev:builder | deliver | 5 | 7 | 27 | 4.5 | 2/2/2 | 6.00/6.50/1.00 | 8.7K | 62.7K | 72.9K | 0.864 | claude-sonnet-5-5 |  |
| agent-a2b858a1726a0054d | mayker-dev:reviewer | deliver | 5 | 4 | 25 | 8.33 | 3/0/0 | 8.33/n/a/n/a | 9.4K | 56.5K | 77.1K | 0.7 | claude-opus-5-5 |  |
| agent-a33aaf6f429163ac6 | mayker-dev:builder | deliver | 5 | 8 | 15 | 2.14 | 1/3/3 | 5.00/2.33/1.00 | 4.1K | 54.1K | 60.1K | 0.892 | claude-sonnet-5-5 |  |
| agent-a4abe55e1f353acb9 | mayker-dev:reviewer | deliver | 5 | 7 | 28 | 4.67 | 6/0/0 | 4.67/n/a/n/a | 7.7K | 68.1K | 87.1K | 0.837 | claude-opus-5-5 |  |
| agent-a4dde8bde94d7d10e | mayker-dev:builder | deliver | 5 | 9 | 11 | 1.38 | 1/1/6 | 3.00/2.00/1.00 | 5.0K | 54.3K | 60.2K | 0.904 | claude-sonnet-5-5 |  |
| agent-a50f2de9b8a89aa76 | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 2/1/3 | 2.50/2.00/1.33 | 4.7K | 55.5K | 62.5K | 0.874 | claude-sonnet-5-5 |  |
| agent-a519bd306d04a660a | mayker-dev:orchestrator | deliver | 5 | 6 | 8 | 2.0 | 1/1/2 | 1.00/2.00/2.50 | 3.9K | 45.5K | 49.6K | 0.818 | claude-fable-5-2 |  |
| agent-a53f5fcd68925d7d0 | mayker-dev:builder | deliver | 5 | 5 | 10 | 2.5 | 1/1/2 | 5.00/3.00/1.00 | 2.7K | 46.5K | 50.5K | 0.84 | claude-sonnet-5-5 |  |
| agent-a5e3ab4234160a4bc | mayker-dev:builder | deliver | 5 | 6 | 11 | 2.2 | 2/1/2 | 3.50/2.00/1.00 | 3.2K | 58.6K | 66.5K | 0.849 | claude-sonnet-5-5 |  |
| agent-a61195721815890e4 | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 1/1/2 | 7.00/2.00/3.00 | 4.6K | 50.4K | 60.4K | 0.812 | claude-fable-5-2 |  |
| agent-a63341fc468815ddc | mayker-dev:builder | deliver | 5 | 18 | 34 | 2.0 | 4/1/11 | 3.00/2.00/1.73 | 7.6K | 71.0K | 82.2K | 0.946 | claude-sonnet-5-5 |  |
| agent-a63494190cbcdc86e | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 717 | 39.6K | 45.9K | 0.589 | claude-sonnet-5-5 |  |
| agent-a6b9b942f4c4da559 | mayker-dev:orchestrator | deliver | 5 | 3 | 7 | 3.5 | 1/0/1 | 2.00/n/a/5.00 | 2.6K | 45.9K | 52.4K | 0.725 | claude-fable-5-2 |  |
| agent-a6d0d186430cc9ded | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 1/1/2 | 7.00/2.00/2.00 | 3.9K | 47.9K | 52.9K | 0.84 | claude-fable-5-2 |  |
| agent-a77353f8cfb206780 | mayker-dev:orchestrator | deliver | 5 | 7 | 17 | 2.83 | 2/1/3 | 5.00/2.00/1.67 | 8.2K | 61.3K | 75.7K | 0.854 | claude-fable-5-2 |  |
| agent-a80091afe68e8cdec | mayker-dev:builder | deliver | 5 | 8 | 22 | 3.14 | 2/2/3 | 4.00/5.00/1.33 | 8.0K | 58.1K | 67.9K | 0.883 | claude-sonnet-5-5 |  |
| agent-a8188d06ca569ecc0 | mayker-dev:planner | deliver | 5 | 10 | 28 | 3.11 | 3/1/5 | 5.33/2.00/2.00 | 14.5K | 82.4K | 101.5K | 0.877 | claude-opus-5-5 |  |
| agent-a8efa09fe80ab9b20 | mayker-dev:reviewer | deliver | 5 | 3 | 16 | 8.0 | 2/0/0 | 8.00/n/a/n/a | 8.0K | 46.3K | 63.2K | 0.545 | claude-opus-5-5 |  |
| agent-a9cedb4bd95bbefb1 | mayker-dev:builder | deliver | 5 | 16 | 27 | 1.8 | 3/1/10 | 2.67/2.00/1.60 | 8.8K | 68.3K | 77.3K | 0.941 | claude-sonnet-5-5 |  |
| agent-aa6b55bedcc8bf038 | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 1/2/3 | 3.00/1.50/1.33 | 4.0K | 51.4K | 57.5K | 0.877 | claude-sonnet-5-5 |  |
| agent-aa7194cec5f5a460d | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 485 | 38.7K | 44.2K | 0.602 | claude-sonnet-5-5 |  |
| agent-aaac8873f23ea9f86 | mayker-dev:planner | deliver | 5 | 11 | 26 | 2.6 | 1/2/6 | 7.00/1.50/1.50 | 12.1K | 83.5K | 97.0K | 0.894 | claude-opus-5-5 |  |
| agent-aae9bbae57dd5dd4b | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 4.3K | 47.1K | 58.4K | 0.69 | claude-opus-5-5 |  |
| agent-ab1002c535a779ca1 | mayker-dev:builder | deliver | 5 | 5 | 15 | 3.75 | 1/2/1 | 6.00/4.00/1.00 | 4.7K | 58.9K | 68.0K | 0.769 | claude-sonnet-5-5 |  |
| agent-ab1ac7b978409b41c | mayker-dev:planner | deliver | 5 | 11 | 29 | 2.9 | 3/2/4 | 4.33/1.50/2.25 | 12.7K | 96.7K | 112.2K | 0.894 | claude-opus-5-5 |  |
| agent-ab8de50d322c268da | mayker-dev:builder | deliver | 5 | 5 | 15 | 3.75 | 1/1/2 | 4.00/2.00/4.50 | 3.3K | 58.4K | 68.4K | 0.812 | claude-sonnet-5-5 |  |
| agent-ab8f12999be84135d | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 859 | 39.0K | 44.7K | 0.598 | claude-sonnet-5-5 |  |
| agent-abd083ae0c7c2ff9b | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 1/1/3 | 8.00/2.00/2.33 | 5.5K | 56.9K | 67.0K | 0.804 | claude-fable-5-2 |  |
| agent-abe78e512c215140b | mayker-dev:reviewer | deliver | 5 | 3 | 13 | 6.5 | 2/0/0 | 6.50/n/a/n/a | 6.0K | 45.1K | 61.0K | 0.548 | claude-opus-5-5 |  |
| agent-ac98e6591b70b6d7d | mayker-dev:builder | deliver | 5 | 5 | 6 | 1.5 | 0/1/3 | n/a/1.00/1.67 | 1.6K | 41.1K | 44.4K | 0.849 | claude-sonnet-5-5 |  |
| agent-aca27ca6bb4c40147 | mayker-dev:orchestrator | deliver | 5 | 5 | 12 | 3.0 | 0/1/3 | n/a/2.00/3.33 | 4.5K | 49.5K | 54.3K | 0.832 | claude-fable-5-2 |  |
| agent-acf8374054d494989 | mayker-dev:builder | deliver | 5 | 11 | 31 | 3.1 | 4/2/4 | 2.75/5.00/2.50 | 9.2K | 74.4K | 94.5K | 0.884 | claude-sonnet-5-5 |  |
| agent-ad5ae5ad18d096c0f | mayker-dev:builder | deliver | 5 | 5 | 14 | 3.5 | 2/1/1 | 5.50/2.00/1.00 | 3.0K | 52.8K | 59.9K | 0.824 | claude-sonnet-5-5 |  |
| agent-ae3b1d1eff4f190b0 | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 1/1/2 | 2.00/2.00/2.50 | 3.0K | 45.0K | 49.0K | 0.847 | claude-fable-5-2 |  |
| agent-ae5b264da312054ab | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 2/1/3 | 2.50/2.00/1.33 | 4.4K | 55.9K | 62.6K | 0.874 | claude-sonnet-5-5 |  |
| agent-ae665d883339a6108 | mayker-dev:orchestrator | deliver | 5 | 5 | 7 | 2.33 | 0/1/2 | n/a/2.00/2.50 | 3.5K | 44.0K | 47.7K | 0.849 | claude-fable-5-2 |  |
| agent-ae79d0ecedd67af7c | mayker-dev:reviewer | deliver | 5 | 4 | 11 | 3.67 | 3/0/0 | 3.67/n/a/n/a | 3.2K | 44.5K | 54.3K | 0.748 | claude-opus-5-5 |  |
| agent-aeb1aadbecf1caf3b | mayker-dev:orchestrator | deliver | 5 | 8 | 19 | 2.71 | 0/1/6 | n/a/1.00/3.00 | 5.5K | 49.4K | 53.7K | 0.864 | claude-fable-5-2 |  |
| agent-aeb72fb911fb1b037 | mayker-dev:builder | deliver | 5 | 12 | 18 | 1.64 | 2/1/7 | 3.00/2.00/1.29 | 4.8K | 61.1K | 66.6K | 0.927 | claude-sonnet-5-5 |  |
| agent-af2937d762f5a6e1d | mayker-dev:orchestrator | deliver | 5 | 3 | 7 | 3.5 | 1/0/1 | 5.00/n/a/2.00 | 3.4K | 45.0K | 55.7K | 0.695 | claude-fable-5-2 |  |
| agent-af5efbaeca6132c07 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 860 | 42.7K | 55.0K | 0.674 | claude-sonnet-5-5 |  |
| agent-afd6450b17802b484 | mayker-dev:builder | deliver | 5 | 7 | 13 | 2.17 | 2/1/3 | 2.00/2.00/2.33 | 4.4K | 59.8K | 69.6K | 0.866 | claude-sonnet-5-5 |  |

**48 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 13, mayker-dev:planner 6, mayker-dev:reviewer 6): median ctx max 62.6K, peak 120.3K, 0 above the auto threshold (80% of the serving model's window). Distribution: 44.2K, 44.4K, 44.7K, 45.9K, 47.7K, 48.1K, 49.0K, 49.6K, 50.5K, 52.4K, 52.9K, 53.7K, 54.3K, 54.3K, 55.0K, 55.7K, 57.5K, 58.4K, 59.9K, 60.1K, 60.2K, 60.4K, 61.0K, 62.5K, 62.6K, 63.2K, 66.5K, 66.6K, 67.0K, 67.9K, 68.0K, 68.4K, 68.9K, 69.6K, 72.9K, 75.7K, 77.1K, 77.3K, 82.2K, 87.1K, 93.3K, 94.5K, 96.2K, 97.0K, 101.5K, 112.2K, 118.6K, 120.3K.

**All runs:** 1 run(s), wall 46m55s (sum of per-run walls, idle time between runs excluded), 564 turns, 1088 tool calls, 421.5K output tokens, cache hit 0.953.

Turn classes across every bucket, read / edit / exec: 95/75/275 turns, 3.87/2.23/1.67 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 32m23s of round trip (command plus model time, ADR 0006 section 2): 69% of wall.

All runs: CI wait: 3m50s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m04s.

3 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
