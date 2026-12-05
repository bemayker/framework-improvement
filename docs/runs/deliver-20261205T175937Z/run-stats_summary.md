# Run statistics, run

Generated 2026-12-05 18:48 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 46 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 48m41s | 585 | 1104 | 2.14 | 15 | 409.3K |  | 366.6K |  | 0.951 | claude-opus-5-5 | 85/87/272 (exec 66% of wall) | 3.49/2.18/1.67 |  |

Wall is this run's last step end minus its first step start; steps sum to 48m42s.

Exec turns took 32m08s of round trip (command plus model time, ADR 0006 section 2): 66% of wall.

CI wait: 3m09s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m32s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a0b88a80453bb9cf3 | mayker-dev:orchestrator | deliver | 5 | 6 | 18 | 3.6 | 0/1/4 | n/a/1.00/4.25 | 6.7K | 53.0K | 60.4K | 0.851 | claude-fable-5-2 |  |
| agent-a0e83ab3434c50ee7 | mayker-dev:builder | deliver | 5 | 6 | 6 | 1.2 | 2/1/2 | 1.50/1.00/1.00 | 1.5K | 44.5K | 49.2K | 0.866 | claude-sonnet-5-5 |  |
| agent-a221d44b7cfe45249 | mayker-dev:orchestrator | deliver | 3 | 12 | 36 | 3.27 | 2/3/5 | 3.50/1.33/3.80 | 12.5K | 101.6K | 123.6K | 0.899 | claude-fable-5-2 |  |
| agent-a278ddb26b00de606 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 1/0/1 | 1.00/n/a/2.00 | 675 | 37.9K | 42.2K | 0.746 | claude-sonnet-5-5 |  |
| agent-a2cfd77b324760777 | mayker-dev:orchestrator | deliver | 5,8 | 10 | 25 | 2.78 | 0/3/6 | n/a/2.00/3.17 | 8.9K | 83.9K | 101.3K | 0.895 | claude-fable-5-2 |  |
| agent-a36c1dcac7ab926ec | mayker-dev:builder | deliver | 5 | 8 | 24 | 3.43 | 2/2/3 | 5.50/5.00/1.00 | 6.8K | 63.7K | 72.1K | 0.885 | claude-sonnet-5-5 |  |
| agent-a3b4edeb50362c3a3 | mayker-dev:builder | deliver | 5 | 8 | 20 | 2.86 | 2/2/3 | 6.00/2.00/1.33 | 4.8K | 57.9K | 64.1K | 0.89 | claude-sonnet-5-5 |  |
| agent-a3bec690f59108ba5 | mayker-dev:builder | deliver | 5 | 8 | 22 | 3.14 | 2/2/3 | 4.50/5.00/1.00 | 7.4K | 63.1K | 71.2K | 0.859 | claude-sonnet-5-5 |  |
| agent-a3cca750522839324 | mayker-dev:reviewer | deliver | 5 | 3 | 12 | 6.0 | 2/0/0 | 6.00/n/a/n/a | 5.1K | 42.7K | 57.0K | 0.629 | claude-opus-5-5 |  |
| agent-a5217c8146153054a | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 0/1/2 | n/a/2.00/2.00 | 3.3K | 50.8K | 60.0K | 0.815 | claude-fable-5-2 |  |
| agent-a58912c61ad353640 | mayker-dev:builder | deliver | 5 | 6 | 7 | 1.4 | 1/1/3 | 1.00/2.00/1.33 | 3.6K | 44.7K | 49.9K | 0.864 | claude-sonnet-5-5 |  |
| agent-a5a8fc3090c796783 | mayker-dev:builder | deliver | 5 | 7 | 30 | 5.0 | 1/1/4 | 3.00/12.00/3.75 | 9.2K | 63.1K | 75.7K | 0.859 | claude-sonnet-5-5 |  |
| agent-a609d8b2568220dbe | mayker-dev:orchestrator | deliver | 8 | 7 | 24 | 4.0 | 1/0/5 | 11.00/n/a/2.60 | 14.2K | 70.8K | 88.0K | 0.848 | claude-fable-5-2 |  |
| agent-a6b7a050326c31205 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 1/0/1 | 1.00/n/a/2.00 | 885 | 38.7K | 44.6K | 0.731 | claude-sonnet-5-5 |  |
| agent-a7d9d0e528e0388d9 | mayker-dev:planner | deliver | 5 | 14 | 41 | 3.15 | 2/3/6 | 4.50/1.67/2.17 | 17.3K | 109.6K | 138.5K | 0.919 | claude-opus-5-5 |  |
| agent-a7df12205a6221734 | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 1/1/4 | 2.00/2.00/1.75 | 4.3K | 49.7K | 55.3K | 0.879 | claude-sonnet-5-5 |  |
| agent-a825eeaf9f769f800 | mayker-dev:planner | deliver | 5 | 11 | 29 | 2.9 | 1/1/6 | 1.00/2.00/1.67 | 15.3K | 103.0K | 128.0K | 0.899 | claude-opus-5-5 |  |
| agent-a86f403ebf04e0531 | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 1/1/4 | 2.00/2.00/1.75 | 5.4K | 52.5K | 60.1K | 0.873 | claude-sonnet-5-5 |  |
| agent-a8792435be93be387 | mayker-dev:reviewer | deliver | 5 | 6 | 29 | 5.8 | 5/0/0 | 5.80/n/a/n/a | 8.2K | 58.1K | 70.1K | 0.826 | claude-opus-5-5 |  |
| agent-a88721f269ae50d2c | mayker-dev:planner | deliver | 5 | 12 | 29 | 2.64 | 1/2/5 | 8.00/1.50/1.80 | 12.0K | 100.9K | 122.1K | 0.899 | claude-opus-5-5 |  |
| agent-a8b90c0867223e837 | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 0/1/3 | n/a/2.00/3.67 | 4.1K | 51.9K | 59.3K | 0.821 | claude-fable-5-2 |  |
| agent-a96fa84f2b4da01c0 | mayker-dev:reviewer | deliver | 5 | 4 | 19 | 6.33 | 3/0/0 | 6.33/n/a/n/a | 5.2K | 47.9K | 60.0K | 0.687 | claude-opus-5-5 |  |
| agent-a97f8e2f8bd2af47a | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 0/1/3 | n/a/2.00/4.33 | 4.4K | 56.2K | 66.1K | 0.765 | claude-fable-5-2 |  |
| agent-a9b65163f818dbe32 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 404 | 36.3K | 39.5K | 0.64 | claude-sonnet-5-5 |  |
| agent-a9dcd3102ed39461c | mayker-dev:orchestrator | deliver | 5 | 9 | 19 | 2.38 | 0/2/5 | n/a/1.50/1.80 | 9.5K | 80.6K | 95.5K | 0.886 | claude-fable-5-2 |  |
| agent-aa2a6f226edf0260c | mayker-dev:builder | deliver | 5 | 14 | 24 | 1.85 | 2/1/9 | 2.50/3.00/1.67 | 6.8K | 63.9K | 70.8K | 0.936 | claude-sonnet-5-5 |  |
| agent-aab17418306540684 | mayker-dev:builder | deliver | 5 | 10 | 14 | 1.56 | 1/3/5 | 3.00/2.00/1.00 | 3.8K | 47.3K | 50.8K | 0.921 | claude-sonnet-5-5 |  |
| agent-aaecbf7eb241f2f25 | mayker-dev:orchestrator | deliver | 5 | 5 | 12 | 3.0 | 0/1/3 | n/a/2.00/3.33 | 4.6K | 46.5K | 51.8K | 0.777 | claude-fable-5-2 |  |
| agent-ab5d42564f0bdba22 | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 627 | 40.2K | 47.7K | 0.715 | claude-sonnet-5-5 |  |
| agent-ab79f4713e6143926 | mayker-dev:builder | deliver | 5 | 6 | 7 | 1.4 | 2/1/2 | 1.50/2.00/1.00 | 4.0K | 44.5K | 49.6K | 0.864 | claude-sonnet-5-5 |  |
| agent-abbbee32f1b5831a9 | mayker-dev:builder | deliver | 5 | 26 | 35 | 1.4 | 2/1/21 | 2.00/1.00/1.38 | 8.2K | 60.1K | 68.1K | 0.965 | claude-sonnet-5-5 |  |
| agent-ac527f7929bc38001 | mayker-dev:builder | deliver | 5 | 7 | 16 | 2.67 | 2/2/2 | 3.00/3.50/1.50 | 6.1K | 55.9K | 64.0K | 0.871 | claude-sonnet-5-5 |  |
| agent-ac599ceb04a4fa754 | mayker-dev:orchestrator | deliver | 5 | 5 | 12 | 3.0 | 0/1/3 | n/a/2.00/3.33 | 3.4K | 46.9K | 51.1K | 0.837 | claude-fable-5-2 |  |
| agent-ac760b09e7d70d2e9 | mayker-dev:planner | deliver | 5 | 17 | 38 | 2.38 | 3/2/7 | 4.33/1.50/1.43 | 18.0K | 104.6K | 137.5K | 0.923 | claude-opus-5-5 |  |
| agent-ad50ec0d8bd057586 | mayker-dev:orchestrator | deliver | 5 | 7 | 15 | 2.5 | 0/1/3 | n/a/2.00/3.67 | 4.5K | 63.6K | 76.2K | 0.858 | claude-fable-5-2 |  |
| agent-ad5b526a90cce26a4 | mayker-dev:planner | deliver | 5 | 13 | 36 | 3.0 | 2/2/4 | 5.00/2.50/1.75 | 14.3K | 102.2K | 127.2K | 0.915 | claude-opus-5-5 |  |
| agent-adbc1158f443a907f | mayker-dev:reviewer | deliver | 5 | 3 | 21 | 10.5 | 2/0/0 | 10.50/n/a/n/a | 6.5K | 48.9K | 71.7K | 0.575 | claude-opus-5-5 |  |
| agent-addb7ac36c7b7f888 | mayker-dev:builder | deliver | 5 | 9 | 18 | 2.25 | 2/2/4 | 3.50/3.50/1.00 | 5.3K | 59.7K | 67.6K | 0.874 | claude-sonnet-5-5 |  |
| agent-ae0202fa675d1422c | mayker-dev:builder | deliver | 5 | 7 | 16 | 2.67 | 2/2/2 | 5.00/2.00/1.00 | 3.6K | 53.3K | 58.6K | 0.879 | claude-sonnet-5-5 |  |
| agent-ae638fb616a808e70 | mayker-dev:builder | deliver | 5 | 9 | 17 | 2.12 | 2/1/5 | 5.50/1.00/1.00 | 3.6K | 58.1K | 64.3K | 0.903 | claude-sonnet-5-5 |  |
| agent-ae71a4f20c39bf0bd | mayker-dev:orchestrator | deliver | 5 | 4 | 11 | 3.67 | 0/1/1 | n/a/2.00/4.00 | 3.0K | 51.9K | 67.1K | 0.739 | claude-fable-5-2 |  |
| agent-aef797e28039e7be2 | mayker-dev:builder | deliver | 5 | 6 | 20 | 4.0 | 2/1/2 | 5.00/8.00/1.00 | 5.7K | 58.5K | 66.8K | 0.848 | claude-sonnet-5-5 |  |
| agent-af4d47797af26e050 | mayker-dev:builder | deliver | 5 | 7 | 13 | 2.17 | 2/1/3 | 4.00/2.00/1.00 | 3.2K | 54.8K | 60.7K | 0.877 | claude-sonnet-5-5 |  |
| agent-afb7ed63366627e36 | mayker-dev:reviewer | deliver | 5 | 3 | 14 | 7.0 | 2/0/0 | 7.00/n/a/n/a | 4.5K | 43.1K | 57.8K | 0.553 | claude-opus-5-5 |  |
| agent-afea1e4864e465fc6 | mayker-dev:orchestrator | deliver | 5 | 5 | 8 | 2.0 | 2/1/1 | 2.50/2.00/1.00 | 2.9K | 44.4K | 49.4K | 0.777 | claude-fable-5-2 |  |
| agent-afeda213811e09580 | mayker-dev:orchestrator | deliver | 5 | 7 | 13 | 2.17 | 0/1/1 | n/a/2.00/1.00 | 4.1K | 67.2K | 82.5K | 0.825 | claude-fable-5-2 |  |

**46 dispatch(es)** in `deliver` (mayker-dev:builder 22, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 64.2K, peak 138.5K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.5K, 42.2K, 44.6K, 47.7K, 49.2K, 49.4K, 49.6K, 49.9K, 50.8K, 51.1K, 51.8K, 55.3K, 57.0K, 57.8K, 58.6K, 59.3K, 60.0K, 60.0K, 60.1K, 60.4K, 60.7K, 64.0K, 64.1K, 64.3K, 66.1K, 66.8K, 67.1K, 67.6K, 68.1K, 70.1K, 70.8K, 71.2K, 71.7K, 72.1K, 75.7K, 76.2K, 82.5K, 88.0K, 95.5K, 101.3K, 122.1K, 123.6K, 127.2K, 128.0K, 137.5K, 138.5K.

**All runs:** 1 run(s), wall 48m41s (sum of per-run walls, idle time between runs excluded), 585 turns, 1104 tool calls, 409.3K output tokens, cache hit 0.951.

Turn classes across every bucket, read / edit / exec: 85/87/272 turns, 3.49/2.18/1.67 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 32m08s of round trip (command plus model time, ADR 0006 section 2): 66% of wall.

All runs: CI wait: 3m09s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m32s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
