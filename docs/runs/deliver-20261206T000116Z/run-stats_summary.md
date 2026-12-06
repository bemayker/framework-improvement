# Run statistics, run

Generated 2026-12-06 00:49 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 45 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 48m31s | 632 | 1172 | 2.09 | 15 | 416.7K |  | 365.0K |  | 0.956 | claude-opus-5-5 | 89/82/332 (exec 79% of wall) | 3.61/2.04/1.72 |  |

Wall is this run's last step end minus its first step start; steps sum to 48m30s.

Exec turns took 38m17s of round trip (command plus model time, ADR 0006 section 2): 79% of wall.

CI wait: 3m20s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m11s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a0c16c2b2b8d81a32 | mayker-dev:builder | deliver | 5 | 15 | 28 | 2.0 | 3/1/9 | 3.33/2.00/1.67 | 6.9K | 66.1K | 73.2K | 0.94 | claude-sonnet-5-5 |  |
| agent-a0dba4b1c86107a4d | mayker-dev:reviewer | deliver | 5 | 3 | 20 | 10.0 | 2/0/0 | 10.00/n/a/n/a | 4.9K | 46.5K | 65.4K | 0.598 | claude-opus-5-5 |  |
| agent-a12534f557f508195 | mayker-dev:planner | deliver | 5 | 11 | 37 | 3.7 | 0/2/7 | n/a/1.50/3.57 | 15.6K | 114.0K | 145.0K | 0.895 | claude-opus-5-5 |  |
| agent-a16b1f130dadc2ac2 | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 2/1/3 | 2.00/2.00/2.00 | 5.4K | 56.0K | 65.0K | 0.868 | claude-sonnet-5-5 |  |
| agent-a1d3f17051c23547a | mayker-dev:orchestrator | deliver | 5 | 8 | 22 | 3.14 | 1/1/4 | 8.00/2.00/2.75 | 5.7K | 64.7K | 75.0K | 0.88 | claude-fable-5-2 |  |
| agent-a21f6c38afe2186c5 | mayker-dev:builder | deliver | 5 | 10 | 18 | 2.0 | 1/3/5 | 6.00/2.33/1.00 | 5.6K | 60.8K | 66.2K | 0.891 | claude-sonnet-5-5 |  |
| agent-a2fc7fdc70f4593a2 | mayker-dev:builder | deliver | 5 | 10 | 21 | 2.33 | 1/3/5 | 5.00/1.33/2.40 | 4.7K | 57.6K | 65.3K | 0.91 | claude-sonnet-5-5 |  |
| agent-a363da82123704419 | mayker-dev:orchestrator | deliver | 5 | 6 | 19 | 3.8 | 2/1/2 | 5.00/2.00/3.50 | 5.9K | 63.8K | 72.7K | 0.844 | claude-fable-5-2 |  |
| agent-a399645470e84613e | mayker-dev:orchestrator | deliver | 5 | 7 | 17 | 2.83 | 3/1/2 | 3.67/2.00/2.00 | 5.4K | 53.3K | 62.0K | 0.834 | claude-fable-5-2 |  |
| agent-a46e0be5a4306fbc0 | mayker-dev:builder | deliver | 5 | 35 | 45 | 1.32 | 5/2/27 | 1.80/2.00/1.19 | 9.6K | 60.7K | 71.1K | 0.973 | claude-sonnet-5-5 |  |
| agent-a4d76deb3f442335e | mayker-dev:orchestrator | deliver | 5 | 8 | 21 | 3.0 | 1/1/5 | 8.00/2.00/2.20 | 5.6K | 55.7K | 64.9K | 0.883 | claude-fable-5-2 |  |
| agent-a515e5dc7fec0d526 | mayker-dev:orchestrator | deliver | 5 | 4 | 7 | 2.33 | 1/1/1 | 4.00/2.00/1.00 | 2.4K | 41.4K | 44.7K | 0.808 | claude-fable-5-2 |  |
| agent-a577fffc855b572da | mayker-dev:builder | deliver | 5 | 6 | 8 | 1.6 | 1/1/3 | 3.00/2.00/1.00 | 4.2K | 53.8K | 59.9K | 0.856 | claude-sonnet-5-5 |  |
| agent-a584436a87ddd423d | mayker-dev:builder | deliver | 5 | 7 | 14 | 2.33 | 2/1/3 | 4.00/2.00/1.33 | 5.0K | 62.4K | 70.9K | 0.868 | claude-sonnet-5-5 |  |
| agent-a5a6051385cefcf60 | mayker-dev:planner | deliver | 5 | 16 | 37 | 2.47 | 0/2/10 | n/a/1.00/2.10 | 14.3K | 113.8K | 136.0K | 0.933 | claude-opus-5-5 |  |
| agent-a5f1d2b557de7dafa | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 0/0/1 | n/a/n/a/2.00 | 655 | 38.2K | 43.3K | 0.609 | claude-sonnet-5-5 |  |
| agent-a60f93e8db401758a | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 2/2/2 | 2.50/2.50/1.00 | 7.5K | 52.6K | 59.2K | 0.876 | claude-sonnet-5-5 |  |
| agent-a67cddeaa9c2cce84 | mayker-dev:builder | deliver | 5 | 9 | 17 | 2.12 | 1/3/4 | 3.00/2.67/1.50 | 4.0K | 47.5K | 51.4K | 0.911 | claude-sonnet-5-5 |  |
| agent-a6b24a66931b5cc49 | mayker-dev:orchestrator | deliver | 5 | 8 | 16 | 2.29 | 2/1/4 | 4.50/1.00/1.50 | 5.4K | 56.0K | 63.4K | 0.858 | claude-fable-5-2 |  |
| agent-a6d978f057e6c671d | mayker-dev:reviewer | deliver | 5 | 4 | 19 | 6.33 | 3/0/0 | 6.33/n/a/n/a | 4.5K | 48.6K | 60.7K | 0.688 | claude-opus-5-5 |  |
| agent-a6efb7c32ea9101bb | mayker-dev:builder | deliver | 5 | 9 | 23 | 2.88 | 1/3/4 | 4.00/3.33/2.25 | 8.6K | 63.7K | 72.3K | 0.897 | claude-sonnet-5-5 |  |
| agent-a71a9eeca9532f628 | mayker-dev:planner | deliver | 5 | 11 | 32 | 3.2 | 0/2/5 | n/a/1.50/4.00 | 11.2K | 98.8K | 120.0K | 0.89 | claude-opus-5-5 |  |
| agent-a75c95216bac489b2 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 681 | 39.6K | 46.0K | 0.588 | claude-sonnet-5-5 |  |
| agent-a75dcad5462b5bcb3 | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 3.00/2.00/1.33 | 4.0K | 52.2K | 59.4K | 0.853 | claude-sonnet-5-5 |  |
| agent-a7dd530f84fe557bb | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 6.00/2.00/1.50 | 3.2K | 47.7K | 54.0K | 0.828 | claude-fable-5-2 |  |
| agent-a7ee81c2235bbbbae | mayker-dev:planner | deliver | 5 | 14 | 46 | 3.54 | 0/2/8 | n/a/1.50/4.25 | 20.0K | 124.7K | 156.3K | 0.918 | claude-opus-5-5 |  |
| agent-a8138964f3c18eef0 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 526 | 38.5K | 43.8K | 0.605 | claude-sonnet-5-5 |  |
| agent-a90f1654eb270fc2f | mayker-dev:builder | deliver | 5 | 9 | 25 | 3.12 | 1/3/4 | 4.00/4.33/2.00 | 9.1K | 65.6K | 74.3K | 0.897 | claude-sonnet-5-5 |  |
| agent-a93acde76e3591478 | mayker-dev:orchestrator | deliver | 5 | 9 | 21 | 2.62 | 0/2/5 | n/a/2.00/2.40 | 7.1K | 82.2K | 98.5K | 0.884 | claude-fable-5-2 |  |
| agent-aa5420da516b6621d | mayker-dev:reviewer | deliver | 5 | 4 | 23 | 7.67 | 3/0/0 | 7.67/n/a/n/a | 5.9K | 54.0K | 70.8K | 0.716 | claude-opus-5-5 |  |
| agent-aad0daf692bd64b61 | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 6.00/2.00/1.50 | 3.6K | 45.2K | 49.0K | 0.783 | claude-fable-5-2 |  |
| agent-ab0abe3b9c618e17d | mayker-dev:builder | deliver | 5 | 11 | 19 | 1.9 | 2/1/7 | 3.00/3.00/1.43 | 4.8K | 61.9K | 67.8K | 0.92 | claude-sonnet-5-5 |  |
| agent-ac496a807e3239f11 | mayker-dev:builder | deliver | 5 | 5 | 12 | 3.0 | 1/1/2 | 3.00/2.00/3.50 | 2.9K | 54.1K | 62.8K | 0.817 | claude-sonnet-5-5 |  |
| agent-acc1a24a035c729af | mayker-dev:builder | deliver | 5 | 3 | 5 | 2.5 | 0/0/2 | n/a/n/a/2.50 | 1.2K | 40.2K | 44.3K | 0.744 | claude-sonnet-5-5 |  |
| agent-ace465c9db3bb4f2b | mayker-dev:orchestrator | deliver | 8 | 4 | 17 | 5.67 | 1/0/2 | 10.00/n/a/3.50 | 10.5K | 59.4K | 73.5K | 0.745 | claude-fable-5-2 |  |
| agent-ace9f6735907dfa47 | mayker-dev:planner | deliver | 5 | 16 | 40 | 2.67 | 0/2/12 | n/a/1.50/2.42 | 17.9K | 104.9K | 130.4K | 0.922 | claude-opus-5-5 |  |
| agent-ad3abb2d6c00650ef | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 5.00/1.00/1.00 | 2.9K | 52.8K | 58.9K | 0.856 | claude-sonnet-5-5 |  |
| agent-ad4453cacec28d1f5 | mayker-dev:orchestrator | deliver | 5 | 6 | 10 | 2.5 | 2/1/1 | 3.50/2.00/1.00 | 3.5K | 47.6K | 53.1K | 0.814 | claude-fable-5-2 |  |
| agent-ad6bf2abf5767d1f8 | mayker-dev:builder | deliver | 5 | 7 | 24 | 4.0 | 2/3/1 | 5.00/4.33/1.00 | 7.7K | 61.6K | 70.6K | 0.836 | claude-sonnet-5-5 |  |
| agent-ad78f58ef7686c015 | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 5.3K | 51.3K | 66.6K | 0.721 | claude-opus-5-5 |  |
| agent-ad839605e6dd733ee | mayker-dev:builder | deliver | 5 | 2 | 3 | 3.0 | 1/0/0 | 3.00/n/a/n/a | 805 | 43.4K | 53.5K | 0.537 | claude-sonnet-5-5 |  |
| agent-ad926b8b7e975a91b | mayker-dev:reviewer | deliver | 5 | 4 | 15 | 5.0 | 3/0/0 | 5.00/n/a/n/a | 5.5K | 48.5K | 62.2K | 0.68 | claude-opus-5-5 |  |
| agent-aecd4fcb53743726f | mayker-dev:builder | deliver | 5 | 14 | 32 | 2.46 | 2/1/10 | 4.00/5.00/1.90 | 7.1K | 68.7K | 76.5K | 0.934 | claude-sonnet-5-5 |  |
| agent-af367a7a681bcdd9e | mayker-dev:builder | deliver | 5 | 9 | 25 | 3.12 | 1/3/4 | 4.00/4.00/2.25 | 9.2K | 66.4K | 74.6K | 0.897 | claude-sonnet-5-5 |  |
| agent-afc2dcf2074f86ac8 | mayker-dev:orchestrator | deliver | 3 | 11 | 23 | 2.3 | 1/3/6 | 4.00/1.00/2.67 | 10.5K | 93.0K | 109.4K | 0.893 | claude-fable-5-2 |  |

**45 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 12, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 65.4K, peak 156.3K, 0 above the auto threshold (80% of the serving model's window). Distribution: 43.3K, 43.8K, 44.3K, 44.7K, 46.0K, 49.0K, 51.4K, 53.1K, 53.5K, 54.0K, 58.9K, 59.2K, 59.4K, 59.9K, 60.7K, 62.0K, 62.2K, 62.8K, 63.4K, 64.9K, 65.0K, 65.3K, 65.4K, 66.2K, 66.6K, 67.8K, 70.6K, 70.8K, 70.9K, 71.1K, 72.3K, 72.7K, 73.2K, 73.5K, 74.3K, 74.6K, 75.0K, 76.5K, 98.5K, 109.4K, 120.0K, 130.4K, 136.0K, 145.0K, 156.3K.

**All runs:** 1 run(s), wall 48m31s (sum of per-run walls, idle time between runs excluded), 632 turns, 1172 tool calls, 416.7K output tokens, cache hit 0.956.

Turn classes across every bucket, read / edit / exec: 89/82/332 turns, 3.61/2.04/1.72 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 38m17s of round trip (command plus model time, ADR 0006 section 2): 79% of wall.

All runs: CI wait: 3m20s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m11s.

3 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/1).
