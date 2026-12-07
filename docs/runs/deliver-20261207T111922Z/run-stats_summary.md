# Run statistics, run

Generated 2026-12-07 11:57 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 45 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 37m45s | 509 | 1018 | 2.29 | 12 | 364.2K |  | 365.2K |  | 0.953 | claude-opus-5-5 | 75/83/247 (exec 72% of wall) | 3.92/2.22/1.88 |  |

Wall is this run's last step end minus its first step start; steps sum to 37m45s.

Exec turns took 27m19s of round trip (command plus model time, ADR 0006 section 2): 72% of wall.

CI wait: 5m43s in `ci-poll.sh` calls; framework wall (wall less CI wait) 32m02s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a0d9086abfbfcb36f | mayker-dev:builder | deliver | 5 | 12 | 27 | 2.45 | 2/3/6 | 3.50/3.67/1.50 | 7.6K | 64.7K | 72.0K | 0.907 | claude-sonnet-5-5 |  |
| agent-a16e5491c0a230c54 | mayker-dev:orchestrator | deliver | 5 | 7 | 18 | 3.0 | 1/1/4 | 8.00/1.00/2.25 | 4.6K | 54.4K | 60.0K | 0.876 | claude-fable-5-2 |  |
| agent-a16ed6e632c792149 | mayker-dev:orchestrator | deliver | 3 | 9 | 26 | 3.25 | 0/3/5 | n/a/2.00/4.00 | 9.6K | 82.2K | 95.5K | 0.871 | claude-fable-5-2 |  |
| agent-a1afb6f1417853006 | mayker-dev:orchestrator | deliver | 5 | 10 | 23 | 2.56 | 0/3/5 | n/a/2.00/2.40 | 7.5K | 84.5K | 100.1K | 0.882 | claude-fable-5-2 |  |
| agent-a1c4d8b8edd129c9b | mayker-dev:reviewer | deliver | 5 | 3 | 19 | 9.5 | 2/0/0 | 9.50/n/a/n/a | 5.0K | 46.1K | 64.8K | 0.599 | claude-opus-5-5 |  |
| agent-a1f416b54024603e4 | mayker-dev:orchestrator | deliver | 5 | 6 | 15 | 3.0 | 0/1/4 | n/a/1.00/3.50 | 4.5K | 55.6K | 63.4K | 0.849 | claude-fable-5-2 |  |
| agent-a2053849c60c4f6ae | mayker-dev:builder | deliver | 5 | 8 | 14 | 2.0 | 1/1/5 | 5.00/1.00/1.60 | 3.2K | 57.9K | 63.9K | 0.891 | claude-sonnet-5-5 |  |
| agent-a211b02f7d9e95451 | mayker-dev:orchestrator | deliver | 5 | 6 | 12 | 2.4 | 1/1/3 | 4.00/2.00/2.00 | 3.3K | 46.0K | 52.1K | 0.811 | claude-fable-5-2 |  |
| agent-a223d363e91b9cac5 | mayker-dev:builder | deliver | 5 | 6 | 14 | 2.8 | 1/2/2 | 5.00/3.50/1.00 | 4.2K | 50.8K | 56.3K | 0.815 | claude-sonnet-5-5 |  |
| agent-a2bd3203fdcc5517f | mayker-dev:builder | deliver | 5 | 8 | 12 | 1.71 | 1/1/5 | 2.00/2.00/1.60 | 5.6K | 53.4K | 60.8K | 0.889 | claude-sonnet-5-5 |  |
| agent-a2e106e27b3d59a91 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 747 | 40.1K | 47.5K | 0.716 | claude-sonnet-5-5 |  |
| agent-a343dd1ab3bdde11c | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 2/1/3 | 2.00/2.00/1.67 | 4.5K | 53.2K | 61.3K | 0.871 | claude-sonnet-5-5 |  |
| agent-a34a524e6e88d25da | mayker-dev:builder | deliver | 5 | 6 | 19 | 3.8 | 2/1/2 | 5.00/7.00/1.00 | 8.7K | 61.3K | 72.1K | 0.84 | claude-sonnet-5-5 |  |
| agent-a39b45bd9ee84e850 | mayker-dev:builder | deliver | 5 | 10 | 17 | 1.89 | 1/3/5 | 6.00/1.67/1.20 | 5.1K | 54.1K | 58.7K | 0.916 | claude-sonnet-5-5 |  |
| agent-a5a9c8bba3df36017 | mayker-dev:orchestrator | deliver | 5 | 7 | 17 | 2.83 | 1/1/3 | 1.00/2.00/4.00 | 4.3K | 49.8K | 57.2K | 0.873 | claude-fable-5-2 |  |
| agent-a61c8978b7afe47bd | mayker-dev:planner | deliver | 5 | 11 | 33 | 3.3 | 1/1/7 | 7.00/2.00/2.29 | 15.1K | 89.4K | 109.8K | 0.902 | claude-opus-5-5 |  |
| agent-a6888596c7c66da1d | mayker-dev:orchestrator | deliver | 5 | 6 | 9 | 1.8 | 3/1/1 | 2.00/2.00/1.00 | 2.5K | 42.3K | 47.7K | 0.863 | claude-fable-5-2 |  |
| agent-a7057228418d550f7 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 581 | 40.0K | 47.3K | 0.717 | claude-sonnet-5-5 |  |
| agent-a77c3d58128308897 | mayker-dev:builder | deliver | 5 | 8 | 12 | 1.71 | 1/2/4 | 6.00/1.00/1.00 | 4.0K | 58.8K | 64.0K | 0.892 | claude-sonnet-5-5 |  |
| agent-a82b575c33f0d1913 | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 1/1/4 | 2.00/2.00/1.50 | 4.4K | 50.7K | 56.8K | 0.878 | claude-sonnet-5-5 |  |
| agent-a83a74d26a67027fe | mayker-dev:orchestrator | deliver | 5 | 7 | 11 | 2.2 | 2/1/2 | 3.00/3.00/1.00 | 4.1K | 49.8K | 55.2K | 0.842 | claude-fable-5-2 |  |
| agent-a8b6ddbb204360579 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 701 | 40.0K | 47.3K | 0.717 | claude-sonnet-5-5 |  |
| agent-a8da99efe4aef7337 | mayker-dev:planner | deliver | 5 | 9 | 32 | 4.0 | 1/1/6 | 9.00/2.00/3.50 | 17.7K | 89.3K | 110.2K | 0.88 | claude-opus-5-5 |  |
| agent-a9074628a262a4505 | mayker-dev:reviewer | deliver | 5 | 4 | 15 | 5.0 | 3/0/0 | 5.00/n/a/n/a | 5.1K | 47.4K | 59.9K | 0.684 | claude-opus-5-5 |  |
| agent-a95626158bebcd9a6 | mayker-dev:orchestrator | deliver | 5 | 7 | 9 | 1.8 | 2/1/2 | 3.00/1.00/1.00 | 3.8K | 46.4K | 51.8K | 0.84 | claude-fable-5-2 |  |
| agent-a99da09784dca84df | mayker-dev:reviewer | deliver | 5 | 4 | 22 | 7.33 | 3/0/0 | 7.33/n/a/n/a | 6.1K | 51.1K | 67.0K | 0.718 | claude-opus-5-5 |  |
| agent-a9a396b010541f51e | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 4.8K | 49.4K | 63.3K | 0.68 | claude-opus-5-5 |  |
| agent-aa807f2c99fb14851 | mayker-dev:planner | deliver | 5 | 13 | 32 | 2.67 | 2/3/7 | 4.50/1.33/2.71 | 11.9K | 87.9K | 101.6K | 0.923 | claude-opus-5-5 |  |
| agent-aa8efd7f4d09639d8 | mayker-dev:builder | deliver | 5 | 8 | 15 | 2.14 | 1/1/5 | 3.00/2.00/2.00 | 5.0K | 60.6K | 69.2K | 0.885 | claude-sonnet-5-5 |  |
| agent-aac8b12f8ab61a53c | mayker-dev:builder | deliver | 5 | 13 | 23 | 1.92 | 1/1/9 | 4.00/3.00/1.67 | 6.1K | 63.0K | 70.1K | 0.931 | claude-sonnet-5-5 |  |
| agent-ab4bfc859d8d68bec | mayker-dev:builder | deliver | 5 | 5 | 13 | 3.25 | 2/1/1 | 5.50/1.00/1.00 | 2.5K | 51.8K | 58.3K | 0.826 | claude-sonnet-5-5 |  |
| agent-ab5a8cc4504297957 | mayker-dev:orchestrator | deliver | 5 | 5 | 12 | 3.0 | 0/1/3 | n/a/2.00/3.33 | 3.4K | 45.1K | 49.2K | 0.782 | claude-fable-5-2 |  |
| agent-abc9b7ac27e6bb46e | mayker-dev:builder | deliver | 5 | 6 | 12 | 2.4 | 2/1/2 | 4.50/1.00/1.00 | 2.6K | 54.4K | 61.0K | 0.854 | claude-sonnet-5-5 |  |
| agent-abe78e738ebe767ab | mayker-dev:builder | deliver | 5 | 8 | 22 | 3.14 | 3/2/2 | 3.33/5.00/1.00 | 7.7K | 62.1K | 71.8K | 0.882 | claude-sonnet-5-5 |  |
| agent-ac9211c43c0980b16 | mayker-dev:planner | deliver | 5 | 12 | 31 | 2.82 | 2/2/6 | 4.50/1.50/1.83 | 14.3K | 86.2K | 102.6K | 0.901 | claude-opus-5-5 |  |
| agent-aca7ba4ddb834617b | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 408 | 36.2K | 39.2K | 0.642 | claude-sonnet-5-5 |  |
| agent-ad8dbdb8e3c282b18 | mayker-dev:planner | deliver | 5 | 10 | 27 | 3.0 | 1/2/5 | 9.00/1.50/1.80 | 10.6K | 86.0K | 100.2K | 0.883 | claude-opus-5-5 |  |
| agent-ada311788545ae0fb | mayker-dev:reviewer | deliver | 5 | 4 | 17 | 5.67 | 3/0/0 | 5.67/n/a/n/a | 5.4K | 49.4K | 63.8K | 0.725 | claude-opus-5-5 |  |
| agent-ade144ed5f416e60e | mayker-dev:builder | deliver | 5 | 6 | 28 | 5.6 | 1/1/3 | 2.00/12.00/4.67 | 8.9K | 61.7K | 75.4K | 0.832 | claude-sonnet-5-5 |  |
| agent-ae0adbc061053fc8d | mayker-dev:orchestrator | deliver | 5 | 5 | 8 | 2.0 | 2/1/1 | 2.50/2.00/1.00 | 3.1K | 42.3K | 46.9K | 0.839 | claude-fable-5-2 |  |
| agent-aeb074225aa386287 | mayker-dev:builder | deliver | 5 | 6 | 7 | 1.4 | 1/1/3 | 2.00/2.00/1.00 | 3.5K | 48.5K | 53.6K | 0.862 | claude-sonnet-5-5 |  |
| agent-af60ed20bbbc06316 | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 2/1/2 | 4.00/2.00/3.00 | 5.0K | 59.1K | 69.0K | 0.842 | claude-fable-5-2 |  |
| agent-af873e6d2092098b6 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 683 | 39.9K | 47.3K | 0.717 | claude-sonnet-5-5 |  |
| agent-af967e11c69ce1879 | mayker-dev:orchestrator | deliver | 8 | 3 | 11 | 5.5 | 0/0/2 | n/a/n/a/5.50 | 8.1K | 51.7K | 60.1K | 0.705 | claude-fable-5-2 |  |
| agent-afac598122fd45d21 | mayker-dev:orchestrator | deliver | 5 | 10 | 27 | 3.0 | 1/3/5 | 4.00/1.33/3.80 | 11.5K | 90.5K | 110.2K | 0.894 | claude-fable-5-2 |  |

**45 dispatch(es)** in `deliver` (mayker-dev:builder 21, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 61.3K, peak 110.2K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.2K, 46.9K, 47.3K, 47.3K, 47.3K, 47.5K, 47.7K, 49.2K, 51.8K, 52.1K, 53.6K, 55.2K, 56.3K, 56.8K, 57.2K, 58.3K, 58.7K, 59.9K, 60.0K, 60.1K, 60.8K, 61.0K, 61.3K, 63.3K, 63.4K, 63.8K, 63.9K, 64.0K, 64.8K, 67.0K, 69.0K, 69.2K, 70.1K, 71.8K, 72.0K, 72.1K, 75.4K, 95.5K, 100.1K, 100.2K, 101.6K, 102.6K, 109.8K, 110.2K, 110.2K.

**All runs:** 1 run(s), wall 37m45s (sum of per-run walls, idle time between runs excluded), 509 turns, 1018 tool calls, 364.2K output tokens, cache hit 0.953.

Turn classes across every bucket, read / edit / exec: 75/83/247 turns, 3.92/2.22/1.88 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 27m19s of round trip (command plus model time, ADR 0006 section 2): 72% of wall.

All runs: CI wait: 5m43s in `ci-poll.sh` calls; framework wall (wall less CI wait) 32m02s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
