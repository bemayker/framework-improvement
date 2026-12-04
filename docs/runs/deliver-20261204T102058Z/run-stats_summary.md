# Run statistics, run

Generated 2026-12-04 11:04 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 48 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 43m49s | 598 | 1230 | 2.36 | 15 | 455.4K |  | 367.1K |  | 0.951 | claude-opus-5-5 | 90/97/285 (exec 76% of wall) | 3.98/2.30/1.97 |  |

Wall is this run's last step end minus its first step start; steps sum to 43m49s.

Exec turns took 33m25s of round trip (command plus model time, ADR 0006 section 2): 76% of wall.

CI wait: 5m52s in `ci-poll.sh` calls; framework wall (wall less CI wait) 37m57s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a1221908157867024 | mayker-dev:builder | deliver | 5 | 7 | 16 | 2.67 | 2/2/2 | 3.50/3.50/1.00 | 4.3K | 55.2K | 61.5K | 0.877 | claude-sonnet-5-5 |  |
| agent-a13c0c08140aefd52 | mayker-dev:builder | deliver | 5 | 5 | 6 | 1.5 | 1/1/2 | 1.00/1.00/2.00 | 1.7K | 44.0K | 49.3K | 0.839 | claude-sonnet-5-5 |  |
| agent-a1dc464b1af943d57 | mayker-dev:builder | deliver | 5 | 5 | 7 | 1.75 | 1/1/2 | 3.00/2.00/1.00 | 3.8K | 51.1K | 56.7K | 0.833 | claude-sonnet-5-5 |  |
| agent-a1ed86c8d70039f27 | mayker-dev:orchestrator | deliver | 5 | 7 | 20 | 3.33 | 2/1/3 | 4.00/2.00/3.33 | 5.8K | 60.4K | 70.4K | 0.865 | claude-fable-5-2 |  |
| agent-a2f332ae0c4384670 | mayker-dev:planner | deliver | 5 | 11 | 33 | 3.3 | 1/2/6 | 7.00/1.00/3.50 | 13.2K | 99.7K | 121.5K | 0.902 | claude-opus-5-5 |  |
| agent-a317eb6fb47b03ed5 | mayker-dev:reviewer | deliver | 5 | 4 | 18 | 6.0 | 3/0/0 | 6.00/n/a/n/a | 5.6K | 52.6K | 69.7K | 0.669 | claude-opus-5-5 |  |
| agent-a320961155c11bbf5 | mayker-dev:orchestrator | deliver | 3 | 11 | 23 | 2.3 | 1/4/5 | 4.00/1.25/2.80 | 8.3K | 76.4K | 88.1K | 0.895 | claude-fable-5-2 |  |
| agent-a381e3d15d5042a9a | mayker-dev:orchestrator | deliver | 5 | 9 | 20 | 2.5 | 3/1/4 | 3.00/1.00/2.50 | 4.8K | 62.4K | 73.1K | 0.87 | claude-fable-5-2 |  |
| agent-a3e40dcb9483dfd97 | mayker-dev:builder | deliver | 5 | 5 | 7 | 1.75 | 1/1/2 | 3.00/2.00/1.00 | 5.2K | 53.7K | 60.4K | 0.827 | claude-sonnet-5-5 |  |
| agent-a465cf49f953f35b3 | mayker-dev:orchestrator | deliver | 5 | 5 | 14 | 3.5 | 1/1/2 | 8.00/2.00/2.00 | 5.0K | 53.1K | 59.5K | 0.827 | claude-fable-5-2 |  |
| agent-a4bc4cdc36755c3ab | mayker-dev:orchestrator | deliver | 5 | 4 | 10 | 3.33 | 0/1/2 | n/a/2.00/4.00 | 3.2K | 47.8K | 52.9K | 0.794 | claude-fable-5-2 |  |
| agent-a4f1535e7edc0e46c | mayker-dev:planner | deliver | 5 | 15 | 43 | 3.07 | 1/3/8 | 7.00/1.33/3.00 | 18.0K | 112.3K | 142.6K | 0.924 | claude-opus-5-5 |  |
| agent-a52d488ba76143c26 | mayker-dev:builder | deliver | 5 | 8 | 12 | 1.71 | 2/1/4 | 1.50/2.00/1.75 | 5.8K | 50.7K | 57.6K | 0.892 | claude-sonnet-5-5 |  |
| agent-a5f33a0c32291211e | mayker-dev:orchestrator | deliver | 5 | 7 | 24 | 4.0 | 2/1/3 | 4.00/2.00/4.67 | 6.9K | 62.6K | 79.6K | 0.849 | claude-fable-5-2 |  |
| agent-a61a28b41de846e00 | mayker-dev:builder | deliver | 5 | 8 | 33 | 4.71 | 2/1/4 | 7.50/13.00/1.25 | 9.4K | 68.3K | 77.5K | 0.884 | claude-sonnet-5-5 |  |
| agent-a648997a7fe27d5df | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 5.7K | 49.3K | 65.4K | 0.669 | claude-opus-5-5 |  |
| agent-a6b5820dfdaa17255 | mayker-dev:orchestrator | deliver | 5 | 8 | 27 | 3.86 | 0/1/6 | n/a/2.00/4.17 | 7.4K | 62.5K | 72.7K | 0.882 | claude-fable-5-2 |  |
| agent-a6bbc6546873f888f | mayker-dev:builder | deliver | 5 | 7 | 14 | 2.33 | 2/2/2 | 3.00/3.00/1.00 | 4.1K | 54.7K | 64.2K | 0.869 | claude-sonnet-5-5 |  |
| agent-a6c4ba099875eb1d6 | mayker-dev:builder | deliver | 5 | 9 | 25 | 3.12 | 2/2/4 | 3.50/5.00/2.00 | 7.5K | 63.7K | 72.6K | 0.873 | claude-sonnet-5-5 |  |
| agent-a6dbf8ed2bd97a1d0 | mayker-dev:reviewer | deliver | 5 | 6 | 18 | 3.6 | 5/0/0 | 3.60/n/a/n/a | 6.9K | 54.5K | 69.0K | 0.789 | claude-opus-5-5 |  |
| agent-a6fc0541f17b9c0e6 | mayker-dev:builder | deliver | 5 | 14 | 24 | 1.85 | 2/1/9 | 2.50/2.00/1.78 | 5.5K | 60.9K | 67.8K | 0.937 | claude-sonnet-5-5 |  |
| agent-a74175944026ec5f0 | mayker-dev:builder | deliver | 5 | 11 | 25 | 2.5 | 1/1/8 | 4.00/4.00/2.12 | 6.6K | 66.0K | 74.1K | 0.917 | claude-sonnet-5-5 |  |
| agent-a758e5f9aa3966855 | mayker-dev:builder | deliver | 5 | 8 | 20 | 2.86 | 2/2/3 | 3.00/5.00/1.33 | 7.7K | 62.9K | 70.5K | 0.888 | claude-sonnet-5-5 |  |
| agent-a7dd5653a18a7c431 | mayker-dev:orchestrator | deliver | 5 | 8 | 25 | 3.57 | 0/4/3 | n/a/3.00/4.33 | 10.2K | 79.7K | 95.8K | 0.871 | claude-fable-5-2 |  |
| agent-a7ec4da48e0a8693b | mayker-dev:orchestrator | deliver | 5 | 6 | 20 | 4.0 | 0/1/4 | n/a/2.00/4.50 | 6.2K | 67.5K | 77.4K | 0.842 | claude-fable-5-2 |  |
| agent-a80d5861c85ae2143 | mayker-dev:builder | deliver | 5 | 8 | 11 | 1.57 | 2/1/4 | 1.50/2.00/1.50 | 4.6K | 48.1K | 53.8K | 0.897 | claude-sonnet-5-5 |  |
| agent-a83f23c8ab1e354f8 | mayker-dev:planner | deliver | 5 | 8 | 19 | 2.71 | 1/2/4 | 8.00/1.50/2.00 | 11.1K | 70.1K | 80.5K | 0.882 | claude-opus-5-5 |  |
| agent-a88a6751a5e780171 | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 2/1/1 | 3.00/2.00/1.00 | 2.6K | 46.8K | 52.1K | 0.777 | claude-fable-5-2 |  |
| agent-a91346d0efae76c44 | mayker-dev:orchestrator | deliver | 5 | 5 | 9 | 2.25 | 1/1/2 | 6.00/1.00/1.00 | 3.4K | 49.9K | 54.3K | 0.782 | claude-fable-5-2 |  |
| agent-a9b3982c34434fec1 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 717 | 40.4K | 47.6K | 0.723 | claude-sonnet-5-5 |  |
| agent-aa672e81568aa4e5f | mayker-dev:orchestrator | deliver | 5 | 6 | 15 | 3.0 | 1/1/3 | 6.00/2.00/2.33 | 4.2K | 52.3K | 57.9K | 0.858 | claude-fable-5-2 |  |
| agent-ab27509d0102890e5 | mayker-dev:reviewer | deliver | 5 | 5 | 25 | 6.25 | 4/0/0 | 6.25/n/a/n/a | 6.7K | 57.1K | 71.0K | 0.786 | claude-opus-5-5 |  |
| agent-ab897d7e018a70c5b | mayker-dev:planner | deliver | 5 | 13 | 30 | 2.5 | 1/3/6 | 7.00/1.33/2.00 | 11.6K | 95.2K | 113.5K | 0.908 | claude-opus-5-5 |  |
| agent-abebf2c41dc5d20c5 | mayker-dev:reviewer | deliver | 5 | 3 | 22 | 11.0 | 2/0/0 | 11.00/n/a/n/a | 7.6K | 50.1K | 74.3K | 0.572 | claude-opus-5-5 |  |
| agent-ac337a3f839c6054a | mayker-dev:builder | deliver | 5 | 3 | 5 | 2.5 | 2/0/0 | 2.50/n/a/n/a | 1.1K | 45.6K | 55.6K | 0.696 | claude-sonnet-5-5 |  |
| agent-ac491cce2a6930971 | mayker-dev:builder | deliver | 5 | 10 | 19 | 2.11 | 2/3/4 | 4.50/2.00/1.00 | 4.6K | 59.2K | 66.3K | 0.912 | claude-sonnet-5-5 |  |
| agent-aca99fffecee53b42 | mayker-dev:planner | deliver | 5 | 13 | 42 | 3.5 | 1/3/7 | 7.00/2.33/2.86 | 19.8K | 101.0K | 126.8K | 0.903 | claude-opus-5-5 |  |
| agent-acc304cdb84895e78 | mayker-dev:builder | deliver | 5 | 6 | 14 | 2.8 | 1/1/3 | 4.00/3.00/2.33 | 3.5K | 52.9K | 58.6K | 0.859 | claude-sonnet-5-5 |  |
| agent-acd694ba05b2b187e | mayker-dev:builder | deliver | 5 | 6 | 22 | 4.4 | 2/1/2 | 5.50/9.00/1.00 | 6.7K | 61.8K | 71.6K | 0.844 | claude-sonnet-5-5 |  |
| agent-ad8d41761a3281424 | mayker-dev:builder | deliver | 5 | 8 | 19 | 2.71 | 2/3/2 | 6.50/1.33/1.00 | 4.5K | 62.7K | 69.6K | 0.889 | claude-sonnet-5-5 |  |
| agent-adc886df26955eb11 | mayker-dev:builder | deliver | 5 | 6 | 15 | 3.0 | 1/2/2 | 6.00/3.50/1.00 | 5.1K | 57.1K | 64.5K | 0.812 | claude-sonnet-5-5 |  |
| agent-adea0b17580049d85 | mayker-dev:orchestrator | deliver | 8 | 5 | 20 | 5.0 | 0/0/4 | n/a/n/a/5.00 | 15.1K | 68.2K | 87.3K | 0.784 | claude-fable-5-2 |  |
| agent-adefe0c82f5389bbb | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 779 | 40.3K | 47.5K | 0.723 | claude-sonnet-5-5 |  |
| agent-adf6bdb19fcb3d5d2 | mayker-dev:builder | deliver | 5 | 17 | 35 | 2.19 | 2/1/12 | 2.50/3.00/2.17 | 8.6K | 73.7K | 89.8K | 0.939 | claude-sonnet-5-5 |  |
| agent-ae40a618f6318df32 | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 1/1/2 | 6.00/2.00/2.50 | 4.6K | 53.4K | 60.9K | 0.822 | claude-fable-5-2 |  |
| agent-aea39c958ab40bdd6 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 872 | 45.3K | 55.0K | 0.698 | claude-sonnet-5-5 |  |
| agent-aecd98138f7ac1150 | mayker-dev:planner | deliver | 5 | 12 | 35 | 3.18 | 1/2/5 | 9.00/2.00/2.00 | 14.3K | 105.1K | 128.4K | 0.909 | claude-opus-5-5 |  |
| agent-aee486e3cadb0aa66 | mayker-dev:builder | deliver | 5 | 6 | 16 | 3.2 | 2/1/2 | 3.50/7.00/1.00 | 7.4K | 58.3K | 66.9K | 0.849 | claude-sonnet-5-5 |  |

**48 dispatch(es)** in `deliver` (mayker-dev:builder 23, mayker-dev:orchestrator 14, mayker-dev:planner 6, mayker-dev:reviewer 5): median ctx max 69.3K, peak 142.6K, 0 above the auto threshold (80% of the serving model's window). Distribution: 47.5K, 47.6K, 49.3K, 52.1K, 52.9K, 53.8K, 54.3K, 55.0K, 55.6K, 56.7K, 57.6K, 57.9K, 58.6K, 59.5K, 60.4K, 60.9K, 61.5K, 64.2K, 64.5K, 65.4K, 66.3K, 66.9K, 67.8K, 69.0K, 69.6K, 69.7K, 70.4K, 70.5K, 71.0K, 71.6K, 72.6K, 72.7K, 73.1K, 74.1K, 74.3K, 77.4K, 77.5K, 79.6K, 80.5K, 87.3K, 88.1K, 89.8K, 95.8K, 113.5K, 121.5K, 126.8K, 128.4K, 142.6K.

**All runs:** 1 run(s), wall 43m49s (sum of per-run walls, idle time between runs excluded), 598 turns, 1230 tool calls, 455.4K output tokens, cache hit 0.951.

Turn classes across every bucket, read / edit / exec: 90/97/285 turns, 3.98/2.30/1.97 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 33m25s of round trip (command plus model time, ADR 0006 section 2): 76% of wall.

All runs: CI wait: 5m52s in `ci-poll.sh` calls; framework wall (wall less CI wait) 37m57s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
