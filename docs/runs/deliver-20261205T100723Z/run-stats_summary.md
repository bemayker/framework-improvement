# Run statistics, run

Generated 2026-12-05 10:52 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 47 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 44m55s | 599 | 1223 | 2.29 | 15 | 453.5K |  | 363.6K |  | 0.952 | claude-opus-5-5 | 91/90/296 (exec 76% of wall) | 3.79/2.17/1.87 |  |

Wall is this run's last step end minus its first step start; steps sum to 44m55s.

Exec turns took 34m05s of round trip (command plus model time, ADR 0006 section 2): 76% of wall.

CI wait: 5m54s in `ci-poll.sh` calls; framework wall (wall less CI wait) 39m01s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a012ca75fdf6516d0 | mayker-dev:reviewer | deliver | 5,8 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 4.5K | 47.7K | 60.6K | 0.682 | claude-opus-5-5 |  |
| agent-a0373a20c7291543e | mayker-dev:builder | deliver | 5 | 9 | 27 | 3.38 | 2/2/4 | 5.50/5.00/1.50 | 7.8K | 66.8K | 76.9K | 0.872 | claude-sonnet-5-5 |  |
| agent-a043686b5c4b239db | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 925 | 41.9K | 53.2K | 0.682 | claude-sonnet-5-5 |  |
| agent-a1009e60adbfebf01 | mayker-dev:builder | deliver | 8 | 8 | 18 | 2.57 | 2/2/3 | 4.50/2.50/1.33 | 4.6K | 63.2K | 70.4K | 0.887 | claude-sonnet-5-5 |  |
| agent-a17e08306ac3e56b6 | mayker-dev:builder | deliver | 8 | 14 | 22 | 1.69 | 2/1/9 | 2.50/2.00/1.56 | 6.3K | 62.2K | 68.7K | 0.936 | claude-sonnet-5-5 |  |
| agent-a182a4c3c36a277f4 | mayker-dev:builder | deliver | 8 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 649 | 38.3K | 43.2K | 0.61 | claude-sonnet-5-5 |  |
| agent-a1a451f44290827c3 | mayker-dev:builder | deliver | 8 | 7 | 14 | 2.33 | 2/2/2 | 5.00/1.00/1.00 | 3.7K | 55.6K | 62.2K | 0.875 | claude-sonnet-5-5 |  |
| agent-a1fbb0e80dea004f7 | mayker-dev:reviewer | deliver | 8 | 4 | 24 | 8.0 | 3/0/0 | 8.00/n/a/n/a | 9.4K | 53.7K | 71.7K | 0.71 | claude-opus-5-5 |  |
| agent-a1fdba8b8d72da351 | mayker-dev:builder | deliver | 8 | 7 | 17 | 2.83 | 2/2/2 | 6.00/1.50/1.00 | 3.6K | 66.0K | 73.5K | 0.87 | claude-sonnet-5-5 |  |
| agent-a2f2c40a66ae8d18b | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 2.00/2.00/1.67 | 4.7K | 52.3K | 59.7K | 0.852 | claude-sonnet-5-5 |  |
| agent-a34d8ceff0b69b1a1 | mayker-dev:planner | deliver | 5 | 18 | 42 | 2.47 | 2/3/8 | 4.00/1.67/1.88 | 18.0K | 106.9K | 129.2K | 0.933 | claude-opus-5-5 |  |
| agent-a34f6ca7bcd0e86a8 | mayker-dev:orchestrator | deliver | 8 | 6 | 13 | 2.6 | 2/1/2 | 4.00/2.00/1.50 | 4.5K | 51.2K | 57.2K | 0.814 | claude-fable-5-2 |  |
| agent-a35b79047ca4b6fb8 | mayker-dev:planner | deliver | 5 | 13 | 33 | 2.75 | 1/2/7 | 7.00/1.50/1.86 | 14.0K | 95.8K | 117.2K | 0.917 | claude-opus-5-5 |  |
| agent-a3f2f2da00ff5eb5c | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 3.00/2.00/1.33 | 4.0K | 50.5K | 57.1K | 0.856 | claude-sonnet-5-5 |  |
| agent-a48697a7f47e53b1c | mayker-dev:planner | deliver | 5 | 16 | 45 | 3.0 | 2/2/8 | 4.00/2.00/2.38 | 18.0K | 120.7K | 152.7K | 0.928 | claude-opus-5-5 |  |
| agent-a490e9e992f9b2cb9 | mayker-dev:builder | deliver | 8 | 6 | 15 | 3.0 | 2/1/2 | 4.00/5.00/1.00 | 6.0K | 60.3K | 71.9K | 0.838 | claude-sonnet-5-5 |  |
| agent-a4a7348c0db6da97c | mayker-dev:orchestrator | deliver | 5 | 6 | 18 | 3.6 | 1/1/3 | 8.00/3.00/2.33 | 4.5K | 54.2K | 61.1K | 0.812 | claude-fable-5-2 |  |
| agent-a582cef32be340bdb | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 825 | 41.6K | 52.4K | 0.687 | claude-sonnet-5-5 |  |
| agent-a5836ccba49a40b0c | mayker-dev:planner | deliver | 8 | 11 | 30 | 3.0 | 0/2/7 | n/a/1.50/3.57 | 13.3K | 94.1K | 116.1K | 0.888 | claude-opus-5-5 |  |
| agent-a5d7b1e1d2ba4d847 | mayker-dev:builder | deliver | 8 | 7 | 9 | 1.5 | 2/1/3 | 1.50/2.00/1.33 | 4.7K | 46.2K | 52.6K | 0.879 | claude-sonnet-5-5 |  |
| agent-a5e61576e417ffc8d | mayker-dev:builder | deliver | 8 | 3 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 1.0K | 40.9K | 45.2K | 0.741 | claude-sonnet-5-5 |  |
| agent-a6c28d8315be708c8 | mayker-dev:orchestrator | deliver | 8 | 11 | 25 | 2.5 | 1/2/7 | 6.00/2.50/2.00 | 9.2K | 92.0K | 108.2K | 0.906 | claude-fable-5-2 |  |
| agent-a898fb5e9b7205ce2 | mayker-dev:builder | deliver | 8 | 10 | 29 | 3.22 | 1/2/6 | 4.00/5.50/2.33 | 10.0K | 69.0K | 79.7K | 0.904 | claude-sonnet-5-5 |  |
| agent-a8a38b60c050c5702 | mayker-dev:reviewer | deliver | 8 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 5.6K | 50.8K | 66.0K | 0.721 | claude-opus-5-5 |  |
| agent-a92330c3807f24cb3 | mayker-dev:orchestrator | deliver | 8 | 7 | 23 | 3.83 | 0/1/5 | n/a/2.00/4.20 | 7.0K | 58.6K | 66.6K | 0.869 | claude-fable-5-2 |  |
| agent-a94a0ba2e93554a9f | mayker-dev:orchestrator | deliver | 8 | 9 | 22 | 2.75 | 0/3/4 | n/a/1.67/2.50 | 7.6K | 84.3K | 98.7K | 0.887 | claude-fable-5-2 |  |
| agent-aa3d94974373f30de | mayker-dev:builder | deliver | 8 | 18 | 35 | 2.06 | 3/1/12 | 2.67/3.00/1.92 | 7.3K | 63.6K | 70.9K | 0.95 | claude-sonnet-5-5 |  |
| agent-aa8d9f75e9b550b5c | mayker-dev:builder | deliver | 5 | 7 | 32 | 5.33 | 2/2/2 | 7.00/8.00/1.00 | 9.1K | 67.2K | 78.9K | 0.861 | claude-sonnet-5-5 |  |
| agent-ab3f41ce1eb6e2d88 | mayker-dev:orchestrator | deliver | 8 | 6 | 16 | 3.2 | 0/1/4 | n/a/1.00/3.75 | 4.7K | 54.8K | 60.7K | 0.855 | claude-fable-5-2 |  |
| agent-ab4373022353c9186 | mayker-dev:builder | deliver | 5 | 6 | 20 | 4.0 | 2/1/2 | 4.00/10.00/1.00 | 6.9K | 56.5K | 69.2K | 0.835 | claude-sonnet-5-5 |  |
| agent-ab5f55d3037effeee | mayker-dev:orchestrator | deliver | 8 | 2 | 4 | 4.0 | 0/0/1 | n/a/n/a/4.00 | 2.3K | 40.1K | 44.8K | 0.441 | claude-fable-5-2 |  |
| agent-aba4f7ab731296f72 | mayker-dev:planner | deliver | 8 | 13 | 29 | 2.42 | 3/2/7 | 5.00/1.00/1.71 | 14.7K | 90.0K | 109.1K | 0.918 | claude-opus-5-5 |  |
| agent-aba9caa4185b820b4 | mayker-dev:orchestrator | deliver | 3 | 14 | 35 | 2.69 | 2/3/8 | 3.50/1.00/3.12 | 13.5K | 110.4K | 130.5K | 0.916 | claude-fable-5-2 |  |
| agent-ac828709637593a42 | mayker-dev:builder | deliver | 8 | 8 | 13 | 1.86 | 1/3/3 | 5.00/1.67/1.00 | 3.7K | 59.5K | 64.7K | 0.892 | claude-sonnet-5-5 |  |
| agent-aca0828eaae1ecf9a | mayker-dev:reviewer | deliver | 8 | 5 | 16 | 4.0 | 4/0/0 | 4.00/n/a/n/a | 5.9K | 51.9K | 63.7K | 0.754 | claude-opus-5-5 |  |
| agent-ace151465336e61f4 | mayker-dev:builder | deliver | 8 | 6 | 20 | 4.0 | 2/1/2 | 4.50/9.00/1.00 | 6.2K | 58.6K | 67.3K | 0.847 | claude-sonnet-5-5 |  |
| agent-ad274a06392c8e053 | mayker-dev:orchestrator | deliver | 5 | 10 | 22 | 2.44 | 0/1/5 | n/a/2.00/2.00 | 6.2K | 64.6K | 79.0K | 0.898 | claude-fable-5-2 |  |
| agent-adaea26fe72b79612 | mayker-dev:builder | deliver | 5 | 10 | 27 | 3.0 | 1/1/7 | 4.00/4.00/2.71 | 6.9K | 70.3K | 79.0K | 0.907 | claude-sonnet-5-5 |  |
| agent-adfa6717643b770f0 | mayker-dev:orchestrator | deliver | 8 | 4 | 11 | 3.67 | 0/1/2 | n/a/2.00/4.50 | 3.5K | 48.2K | 53.7K | 0.788 | claude-fable-5-2 |  |
| agent-ae05b2b955316491f | mayker-dev:orchestrator | deliver | 8 | 5 | 13 | 3.25 | 0/1/3 | n/a/2.00/3.67 | 4.2K | 51.4K | 57.4K | 0.827 | claude-fable-5-2 |  |
| agent-ae23f4cd6bb08feba | mayker-dev:builder | deliver | 8 | 6 | 10 | 2.0 | 1/1/3 | 4.00/2.00/1.33 | 4.0K | 47.6K | 52.3K | 0.864 | claude-sonnet-5-5 |  |
| agent-ae40a3605dbe0e504 | mayker-dev:orchestrator | deliver | 5 | 7 | 20 | 3.33 | 1/1/3 | 1.00/2.00/3.00 | 5.2K | 60.8K | 71.3K | 0.863 | claude-fable-5-2 |  |
| agent-ae518fb3f78003a30 | mayker-dev:builder | deliver | 8 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 539 | 40.2K | 47.1K | 0.58 | claude-sonnet-5-5 |  |
| agent-aebba2dde72f01219 | mayker-dev:reviewer | deliver | 8 | 5 | 20 | 5.0 | 4/0/0 | 5.00/n/a/n/a | 6.8K | 52.1K | 64.0K | 0.755 | claude-opus-5-5 |  |
| agent-af072aba80174c8e4 | mayker-dev:orchestrator | deliver | 8 | 4 | 16 | 5.33 | 1/0/2 | 13.00/n/a/1.50 | 14.4K | 67.6K | 81.3K | 0.699 | claude-fable-5-2 |  |
| agent-af2a8c37ef13cc56c | mayker-dev:builder | deliver | 8 | 7 | 18 | 3.0 | 1/2/3 | 6.00/4.50/1.00 | 5.8K | 58.4K | 65.9K | 0.839 | claude-sonnet-5-5 |  |
| agent-af9af9647c90ce7d9 | mayker-dev:orchestrator | deliver | 8 | 8 | 21 | 3.0 | 3/1/3 | 1.67/2.00/4.67 | 6.6K | 59.4K | 71.1K | 0.877 | claude-fable-5-2 |  |

**47 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 67.3K, peak 152.7K, 0 above the auto threshold (80% of the serving model's window). Distribution: 43.2K, 44.8K, 45.2K, 47.1K, 52.3K, 52.4K, 52.6K, 53.2K, 53.7K, 57.1K, 57.2K, 57.4K, 59.7K, 60.6K, 60.7K, 61.1K, 62.2K, 63.7K, 64.0K, 64.7K, 65.9K, 66.0K, 66.6K, 67.3K, 68.7K, 69.2K, 70.4K, 70.9K, 71.1K, 71.3K, 71.7K, 71.9K, 73.5K, 76.9K, 78.9K, 79.0K, 79.0K, 79.7K, 81.3K, 98.7K, 108.2K, 109.1K, 116.1K, 117.2K, 129.2K, 130.5K, 152.7K.

**All runs:** 1 run(s), wall 44m55s (sum of per-run walls, idle time between runs excluded), 599 turns, 1223 tool calls, 453.5K output tokens, cache hit 0.952.

Turn classes across every bucket, read / edit / exec: 91/90/296 turns, 3.79/2.17/1.87 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 34m05s of round trip (command plus model time, ADR 0006 section 2): 76% of wall.

All runs: CI wait: 5m54s in `ci-poll.sh` calls; framework wall (wall less CI wait) 39m01s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
