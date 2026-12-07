# Run statistics, run

Generated 2026-12-07 12:49 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 47 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 44m39s | 577 | 1143 | 2.25 | 13 | 433.2K |  | 367.2K |  | 0.954 | claude-opus-5-5 | 83/85/293 (exec 78% of wall) | 3.89/2.15/1.90 |  |

Wall is this run's last step end minus its first step start; steps sum to 44m40s.

Exec turns took 34m41s of round trip (command plus model time, ADR 0006 section 2): 78% of wall.

CI wait: 7m10s in `ci-poll.sh` calls; framework wall (wall less CI wait) 37m29s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a068035bb0081bfb1 | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 2/1/2 | 2.00/2.00/5.00 | 3.9K | 51.4K | 60.9K | 0.803 | claude-fable-5-2 |  |
| agent-a0b2ede255d2208e3 | mayker-dev:orchestrator | deliver | 5,8 | 8 | 17 | 2.43 | 1/2/4 | 5.00/2.00/2.00 | 5.4K | 55.0K | 61.2K | 0.89 | claude-fable-5-2 |  |
| agent-a0bc8d9d097407143 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 431 | 36.3K | 39.3K | 0.642 | claude-sonnet-5-5 |  |
| agent-a10ee87b03938551f | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 4.8K | 47.4K | 59.2K | 0.688 | claude-opus-5-5 |  |
| agent-a15e028a4bf272ef1 | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 1/1/3 | 1.00/2.00/4.67 | 6.0K | 56.3K | 64.2K | 0.848 | claude-fable-5-2 |  |
| agent-a1c3fa0fd7878f409 | mayker-dev:builder | deliver | 5 | 14 | 23 | 1.77 | 1/6/6 | 5.00/1.67/1.33 | 6.5K | 49.9K | 54.9K | 0.94 | claude-sonnet-5-5 |  |
| agent-a21993483644d99fc | mayker-dev:builder | deliver | 5 | 5 | 11 | 2.75 | 2/1/1 | 4.00/2.00/1.00 | 2.5K | 52.4K | 59.9K | 0.822 | claude-sonnet-5-5 |  |
| agent-a25f12976864a5fae | mayker-dev:builder | deliver | 5 | 13 | 28 | 2.33 | 1/1/9 | 5.00/4.00/2.00 | 6.7K | 65.6K | 73.5K | 0.929 | claude-sonnet-5-5 |  |
| agent-a287d1d49a2dea319 | mayker-dev:orchestrator | deliver | 5 | 5 | 12 | 3.0 | 0/1/3 | n/a/2.00/3.33 | 3.8K | 50.5K | 56.1K | 0.829 | claude-fable-5-2 |  |
| agent-a2ca9d6c115eeec9b | mayker-dev:reviewer | deliver | 5 | 3 | 15 | 7.5 | 2/0/0 | 7.50/n/a/n/a | 7.0K | 45.3K | 64.5K | 0.525 | claude-opus-5-5 |  |
| agent-a2f713150e3b49788 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 746 | 45.1K | 55.0K | 0.692 | claude-sonnet-5-5 |  |
| agent-a2ff27bb716605876 | mayker-dev:orchestrator | deliver | 8 | 4 | 16 | 5.33 | 1/0/2 | 12.00/n/a/2.00 | 11.6K | 62.7K | 76.1K | 0.748 | claude-fable-5-2 |  |
| agent-a3405fd5ecf8c15af | mayker-dev:builder | deliver | 5 | 4 | 5 | 1.67 | 1/0/2 | 1.00/n/a/2.00 | 1.0K | 42.3K | 48.4K | 0.793 | claude-sonnet-5-5 |  |
| agent-a35150ccea932ccf3 | mayker-dev:orchestrator | deliver | 5 | 4 | 8 | 2.67 | 1/1/1 | 5.00/2.00/1.00 | 2.5K | 45.6K | 50.2K | 0.725 | claude-fable-5-2 |  |
| agent-a35c6182edebac6de | mayker-dev:orchestrator | deliver | 5 | 10 | 24 | 2.67 | 1/2/6 | 5.00/2.50/2.33 | 10.9K | 81.6K | 96.0K | 0.898 | claude-fable-5-2 |  |
| agent-a3d9105d86dff25b3 | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 2.00/2.00/1.67 | 4.1K | 52.7K | 60.1K | 0.852 | claude-sonnet-5-5 |  |
| agent-a50714c12ca28f8f8 | mayker-dev:orchestrator | deliver | 5 | 10 | 22 | 2.44 | 0/2/5 | n/a/1.50/2.80 | 6.1K | 61.7K | 70.3K | 0.907 | claude-fable-5-2 |  |
| agent-a57cc13354906627c | mayker-dev:builder | deliver | 5 | 7 | 15 | 2.5 | 1/1/4 | 4.00/1.00/2.50 | 3.4K | 53.3K | 58.3K | 0.879 | claude-sonnet-5-5 |  |
| agent-a5cf9c5db722925f8 | mayker-dev:builder | deliver | 5 | 11 | 25 | 2.5 | 2/3/5 | 4.00/3.67/1.20 | 8.2K | 64.5K | 74.2K | 0.914 | claude-sonnet-5-5 |  |
| agent-a5e3f25743a815c46 | mayker-dev:orchestrator | deliver | 5 | 6 | 14 | 2.8 | 1/1/3 | 1.00/2.00/3.67 | 3.3K | 51.0K | 55.4K | 0.861 | claude-fable-5-2 |  |
| agent-a656cbefa0436f12e | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 3.00/2.00/1.33 | 4.3K | 53.3K | 59.1K | 0.857 | claude-sonnet-5-5 |  |
| agent-a7204d2cf05b810ee | mayker-dev:planner | deliver | 5 | 7 | 19 | 3.17 | 0/1/5 | n/a/2.00/3.40 | 10.8K | 77.2K | 92.3K | 0.855 | claude-opus-5-5 |  |
| agent-a7222022ad8b714d4 | mayker-dev:orchestrator | deliver | 3 | 7 | 19 | 3.17 | 1/3/2 | 4.00/3.67/2.00 | 9.4K | 75.8K | 96.6K | 0.818 | claude-fable-5-2 |  |
| agent-a7256fcd8a8a99a30 | mayker-dev:builder | deliver | 5 | 9 | 32 | 4.0 | 2/2/4 | 7.00/7.00/1.00 | 9.8K | 67.2K | 76.4K | 0.896 | claude-sonnet-5-5 |  |
| agent-a7676d74f28f3ed2c | mayker-dev:builder | deliver | 5 | 12 | 24 | 2.18 | 2/3/6 | 4.00/2.00/1.67 | 6.3K | 55.1K | 60.9K | 0.928 | claude-sonnet-5-5 |  |
| agent-a793e59c036ac00f0 | mayker-dev:builder | deliver | 5 | 12 | 25 | 2.27 | 2/3/6 | 2.50/3.33/1.67 | 7.5K | 63.9K | 73.5K | 0.904 | claude-sonnet-5-5 |  |
| agent-a85c14222129ab90b | mayker-dev:builder | deliver | 5 | 14 | 29 | 2.23 | 1/1/10 | 4.00/3.00/2.10 | 7.0K | 67.8K | 77.0K | 0.933 | claude-sonnet-5-5 |  |
| agent-a948fc9d0e04478ff | mayker-dev:orchestrator | deliver | 5 | 4 | 8 | 2.67 | 1/1/1 | 5.00/2.00/1.00 | 2.5K | 42.5K | 46.2K | 0.729 | claude-fable-5-2 |  |
| agent-a96a3017042e92fb4 | mayker-dev:builder | deliver | 5 | 7 | 9 | 1.5 | 1/1/4 | 2.00/2.00/1.25 | 4.5K | 49.9K | 55.6K | 0.879 | claude-sonnet-5-5 |  |
| agent-a9ac8c4e8a4119f3f | mayker-dev:planner | deliver | 5 | 12 | 32 | 2.91 | 1/3/7 | 7.00/1.33/3.00 | 13.1K | 85.9K | 101.0K | 0.915 | claude-opus-5-5 |  |
| agent-a9eb52630b47a94d6 | mayker-dev:planner | deliver | 5 | 14 | 38 | 2.92 | 2/4/7 | 5.00/1.25/3.29 | 16.3K | 90.5K | 108.6K | 0.914 | claude-opus-5-5 |  |
| agent-aa02b17582a665ef0 | mayker-dev:planner | deliver | 5 | 10 | 36 | 4.0 | 1/1/6 | 8.00/2.00/2.83 | 18.4K | 83.2K | 102.5K | 0.893 | claude-opus-5-5 |  |
| agent-aa7dbb102bec6801b | mayker-dev:orchestrator | deliver | 5 | 7 | 13 | 2.17 | 1/1/4 | 4.00/1.00/2.00 | 4.0K | 46.8K | 52.3K | 0.88 | claude-fable-5-2 |  |
| agent-aad5e6fcd28d75aad | mayker-dev:planner | deliver | 5 | 10 | 30 | 3.33 | 2/1/5 | 4.00/2.00/2.80 | 11.8K | 82.4K | 99.8K | 0.895 | claude-opus-5-5 |  |
| agent-ab59f68207c5c61f6 | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 2/1/3 | 2.00/2.00/1.33 | 4.2K | 52.8K | 60.0K | 0.874 | claude-sonnet-5-5 |  |
| agent-ab95a93b867fdd844 | mayker-dev:orchestrator | deliver | 5 | 5 | 8 | 2.0 | 2/1/1 | 2.50/2.00/1.00 | 2.8K | 41.9K | 46.2K | 0.841 | claude-fable-5-2 |  |
| agent-ac28dce1310542c79 | mayker-dev:orchestrator | deliver | 5 | 5 | 14 | 3.5 | 0/1/3 | n/a/2.00/4.00 | 4.1K | 48.5K | 55.2K | 0.825 | claude-fable-5-2 |  |
| agent-ac8f5ea96a292bae6 | mayker-dev:planner | deliver | 5 | 10 | 24 | 2.67 | 1/2/6 | 7.00/1.00/2.50 | 10.3K | 82.1K | 96.4K | 0.883 | claude-opus-5-5 |  |
| agent-acf28fe8565718696 | mayker-dev:orchestrator | deliver | 5 | 6 | 16 | 3.2 | 1/1/3 | 9.00/1.00/2.00 | 4.4K | 51.1K | 55.8K | 0.86 | claude-fable-5-2 |  |
| agent-ad3d97978f175bc5f | mayker-dev:builder | deliver | 5 | 7 | 24 | 4.0 | 2/2/2 | 5.00/6.00/1.00 | 7.1K | 63.1K | 72.5K | 0.866 | claude-sonnet-5-5 |  |
| agent-ad4fc34d3746be3ca | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 2/1/3 | 2.00/2.00/1.33 | 4.7K | 52.9K | 60.4K | 0.873 | claude-sonnet-5-5 |  |
| agent-ad54846f8e8f53eb9 | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 6.5K | 51.4K | 67.1K | 0.719 | claude-opus-5-5 |  |
| agent-ae078fd24ea3b78b2 | mayker-dev:builder | deliver | 5 | 8 | 16 | 2.29 | 2/2/3 | 3.00/3.50/1.00 | 5.0K | 59.3K | 67.2K | 0.858 | claude-sonnet-5-5 |  |
| agent-ae596ba77543537b7 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 633 | 40.1K | 47.5K | 0.716 | claude-sonnet-5-5 |  |
| agent-aef0440bba6c8e1cb | mayker-dev:builder | deliver | 5 | 5 | 10 | 2.5 | 1/2/1 | 5.00/2.00/1.00 | 3.3K | 52.4K | 58.3K | 0.828 | claude-sonnet-5-5 |  |
| agent-af3fe1494bd476358 | mayker-dev:reviewer | deliver | 5 | 3 | 16 | 8.0 | 2/0/0 | 8.00/n/a/n/a | 5.0K | 44.9K | 61.5K | 0.613 | claude-opus-5-5 |  |
| agent-afd620ee2c4f9be0f | mayker-dev:reviewer | deliver | 5 | 4 | 23 | 7.67 | 3/0/0 | 7.67/n/a/n/a | 7.8K | 54.2K | 77.8K | 0.685 | claude-opus-5-5 |  |

**47 dispatch(es)** in `deliver` (mayker-dev:builder 21, mayker-dev:orchestrator 15, mayker-dev:planner 6, mayker-dev:reviewer 5): median ctx max 60.9K, peak 108.6K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.3K, 46.2K, 46.2K, 47.5K, 48.4K, 50.2K, 52.3K, 54.9K, 55.0K, 55.2K, 55.4K, 55.6K, 55.8K, 56.1K, 58.3K, 58.3K, 59.1K, 59.2K, 59.9K, 60.0K, 60.1K, 60.4K, 60.9K, 60.9K, 61.2K, 61.5K, 64.2K, 64.5K, 67.1K, 67.2K, 70.3K, 72.5K, 73.5K, 73.5K, 74.2K, 76.1K, 76.4K, 77.0K, 77.8K, 92.3K, 96.0K, 96.4K, 96.6K, 99.8K, 101.0K, 102.5K, 108.6K.

**All runs:** 1 run(s), wall 44m39s (sum of per-run walls, idle time between runs excluded), 577 turns, 1143 tool calls, 433.2K output tokens, cache hit 0.954.

Turn classes across every bucket, read / edit / exec: 83/85/293 turns, 3.89/2.15/1.90 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 34m41s of round trip (command plus model time, ADR 0006 section 2): 78% of wall.

All runs: CI wait: 7m10s in `ci-poll.sh` calls; framework wall (wall less CI wait) 37m29s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
