# Run statistics, run

Generated 2026-12-06 08:49 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 47 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 49m27s | 562 | 1127 | 2.29 | 15 | 427.3K |  | 364.4K |  | 0.949 | claude-opus-5-5 | 85/88/258 (exec 64% of wall) | 3.69/2.35/1.88 |  |

Wall is this run's last step end minus its first step start; steps sum to 49m27s.

Exec turns took 31m41s of round trip (command plus model time, ADR 0006 section 2): 64% of wall.

CI wait: 2m44s in `ci-poll.sh` calls; framework wall (wall less CI wait) 46m43s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a04d754745e50a599 | mayker-dev:orchestrator | deliver | 5 | 4 | 11 | 3.67 | 1/1/1 | 6.00/4.00/1.00 | 4.0K | 46.9K | 51.9K | 0.724 | claude-fable-5-2 |  |
| agent-a0678cbfb82e8099e | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 1/0/1 | 3.00/n/a/1.00 | 954 | 47.6K | 55.0K | 0.708 | claude-sonnet-5-5 |  |
| agent-a08e247ec8d64a870 | mayker-dev:builder | deliver | 5 | 20 | 33 | 1.74 | 2/3/14 | 2.00/3.00/1.43 | 8.5K | 52.8K | 62.1K | 0.954 | claude-sonnet-5-5 |  |
| agent-a0932399ab615134b | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 2/1/3 | 3.00/2.00/1.33 | 5.2K | 57.6K | 65.6K | 0.87 | claude-sonnet-5-5 |  |
| agent-a0aaf673cb705d1e3 | mayker-dev:orchestrator | deliver | 5 | 7 | 20 | 3.33 | 1/1/4 | 1.00/2.00/4.25 | 6.6K | 66.6K | 80.6K | 0.855 | claude-fable-5-2 |  |
| agent-a0c8fe0884817f673 | mayker-dev:planner | deliver | 5 | 14 | 38 | 2.92 | 3/2/8 | 6.33/1.50/2.00 | 17.6K | 90.8K | 111.3K | 0.912 | claude-opus-5-5 |  |
| agent-a13c0eaf1eef635ca | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 2.00/2.00/1.67 | 3.7K | 51.3K | 58.0K | 0.855 | claude-sonnet-5-5 |  |
| agent-a13f304b0be34462d | mayker-dev:builder | deliver | 5 | 6 | 8 | 1.6 | 1/1/3 | 3.00/2.00/1.00 | 4.8K | 54.1K | 60.5K | 0.855 | claude-sonnet-5-5 |  |
| agent-a171e24dd0be286b1 | mayker-dev:builder | deliver | 5 | 9 | 34 | 4.25 | 1/3/4 | 4.00/4.67/4.00 | 9.7K | 68.3K | 78.2K | 0.894 | claude-sonnet-5-5 |  |
| agent-a2671b847bcc9423a | mayker-dev:planner | deliver | 5 | 9 | 28 | 3.5 | 1/2/4 | 1.00/2.00/3.50 | 14.6K | 84.8K | 104.0K | 0.882 | claude-opus-5-5 |  |
| agent-a381dd6c1d320fd88 | mayker-dev:builder | deliver | 5 | 10 | 19 | 2.11 | 1/1/6 | 4.00/3.00/1.83 | 4.7K | 61.8K | 67.9K | 0.912 | claude-sonnet-5-5 |  |
| agent-a4be43b04858b6282 | mayker-dev:builder | deliver | 5 | 9 | 19 | 2.38 | 1/2/5 | 7.00/3.50/1.00 | 5.6K | 63.5K | 71.0K | 0.876 | claude-sonnet-5-5 |  |
| agent-a511800c67653cfc6 | mayker-dev:orchestrator | deliver | 5 | 6 | 8 | 2.0 | 2/1/1 | 2.50/2.00/1.00 | 3.5K | 43.2K | 47.9K | 0.815 | claude-fable-5-2 |  |
| agent-a554e058aab5e3692 | mayker-dev:orchestrator | deliver | 5 | 6 | 17 | 3.4 | 1/1/2 | 1.00/2.00/2.50 | 5.6K | 54.8K | 63.5K | 0.846 | claude-fable-5-2 |  |
| agent-a56258b64db8041e5 | mayker-dev:builder | deliver | 5 | 6 | 10 | 2.0 | 2/1/2 | 3.00/2.00/1.00 | 2.6K | 53.5K | 59.7K | 0.856 | claude-sonnet-5-5 |  |
| agent-a6118d00678c05bba | mayker-dev:planner | deliver | 5 | 10 | 30 | 3.33 | 1/2/5 | 7.00/1.50/2.20 | 13.1K | 86.3K | 102.0K | 0.898 | claude-opus-5-5 |  |
| agent-a64ef3d45715e7cc4 | mayker-dev:builder | deliver | 5 | 10 | 16 | 1.78 | 2/1/5 | 3.50/2.00/1.20 | 3.6K | 58.9K | 64.1K | 0.914 | claude-sonnet-5-5 |  |
| agent-a65b3124d0a60b639 | mayker-dev:reviewer | deliver | 5 | 4 | 25 | 8.33 | 3/0/0 | 8.33/n/a/n/a | 7.2K | 55.3K | 76.0K | 0.699 | claude-opus-5-5 |  |
| agent-a6f5020ab17f9c11d | mayker-dev:orchestrator | deliver | 5 | 7 | 15 | 3.0 | 1/1/3 | 4.00/2.00/3.00 | 5.4K | 49.4K | 57.5K | 0.871 | claude-fable-5-2 |  |
| agent-a6f60e0eda2411b08 | mayker-dev:orchestrator | deliver | 8 | 3 | 14 | 7.0 | 0/0/2 | n/a/n/a/7.00 | 9.2K | 56.9K | 73.9K | 0.652 | claude-fable-5-2 |  |
| agent-a7262496339e13691 | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 2/1/3 | 3.00/2.00/1.33 | 4.9K | 56.6K | 63.8K | 0.872 | claude-sonnet-5-5 |  |
| agent-a74c5f5b20bb74690 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 1/0/0 | 2.00/n/a/n/a | 527 | 39.1K | 45.0K | 0.596 | claude-sonnet-5-5 |  |
| agent-a7555926156f1c4ce | general-purpose | deliver | 5 | 8 | 22 | 3.14 | 0/0/2 | n/a/n/a/1.00 | 5.6K | 106.5K | 156.4K | 0.816 | claude-opus-5-5 |  |
| agent-a7b6ffe09fb641925 | mayker-dev:builder | deliver | 5 | 7 | 17 | 2.83 | 2/2/2 | 4.50/2.00/2.00 | 4.6K | 57.5K | 64.9K | 0.872 | claude-sonnet-5-5 |  |
| agent-a8651676ca298e4af | mayker-dev:builder | deliver | 5 | 5 | 8 | 2.0 | 1/1/2 | 4.00/2.00/1.00 | 2.6K | 53.3K | 61.0K | 0.821 | claude-sonnet-5-5 |  |
| agent-a8d422a9d1be3893b | mayker-dev:planner | deliver | 5 | 10 | 26 | 2.89 | 2/2/4 | 3.50/1.50/2.50 | 11.0K | 84.0K | 100.2K | 0.881 | claude-opus-5-5 |  |
| agent-a8d82fd0ed02659d1 | mayker-dev:orchestrator | deliver | 5 | 6 | 14 | 2.8 | 2/1/2 | 4.00/2.00/2.00 | 4.1K | 52.7K | 61.4K | 0.806 | claude-fable-5-2 |  |
| agent-aa5db0e3a2957206c | mayker-dev:builder | deliver | 5 | 7 | 23 | 3.83 | 1/2/3 | 4.00/5.50/2.67 | 8.2K | 63.0K | 72.2K | 0.866 | claude-sonnet-5-5 |  |
| agent-aa5ddebbe72af5e09 | mayker-dev:orchestrator | deliver | 3 | 10 | 24 | 2.67 | 1/2/6 | 4.00/3.00/2.33 | 10.8K | 92.2K | 110.5K | 0.88 | claude-fable-5-2 |  |
| agent-aa8f8cd7081d99b8c | mayker-dev:builder | deliver | 5 | 5 | 13 | 3.25 | 2/1/1 | 5.00/2.00/1.00 | 3.1K | 51.9K | 58.5K | 0.826 | claude-sonnet-5-5 |  |
| agent-ab9a831c9766bd6d9 | mayker-dev:orchestrator | deliver | 5 | 8 | 16 | 2.29 | 1/1/5 | 4.00/2.00/2.00 | 4.6K | 51.8K | 61.2K | 0.883 | claude-fable-5-2 |  |
| agent-aba1fe02174effb82 | mayker-dev:reviewer | deliver | 5 | 3 | 20 | 10.0 | 2/0/0 | 10.00/n/a/n/a | 6.1K | 46.4K | 64.6K | 0.604 | claude-opus-5-5 |  |
| agent-ac83f75d6c406a17f | mayker-dev:orchestrator | deliver | 5 | 7 | 20 | 3.33 | 3/1/2 | 1.33/2.00/7.00 | 5.4K | 54.8K | 63.7K | 0.834 | claude-fable-5-2 |  |
| agent-aca8cbb0e2037794e | mayker-dev:reviewer | deliver | 5 | 4 | 21 | 7.0 | 3/0/0 | 7.00/n/a/n/a | 4.8K | 48.2K | 61.3K | 0.682 | claude-opus-5-5 |  |
| agent-acb311756fba5236e | mayker-dev:builder | deliver | 5 | 7 | 10 | 1.67 | 2/1/3 | 2.50/2.00/1.00 | 3.8K | 49.1K | 54.7K | 0.88 | claude-sonnet-5-5 |  |
| agent-acb72058b3bdca52f | mayker-dev:planner | deliver | 5 | 12 | 38 | 3.45 | 0/3/8 | n/a/1.33/4.25 | 18.7K | 92.5K | 110.0K | 0.913 | claude-opus-5-5 |  |
| agent-acf45b2756bca58f4 | mayker-dev:orchestrator | deliver | 5 | 5 | 16 | 4.0 | 1/1/2 | 7.00/2.00/3.50 | 4.9K | 55.2K | 65.7K | 0.809 | claude-fable-5-2 |  |
| agent-ad8299e3eeba31508 | general-purpose | deliver | 5 | 3 | 3 | 1.5 | 0/0/0 | n/a/n/a/n/a | 1.2K | 34.1K | 45.8K | 0.552 | claude-opus-5-5 |  |
| agent-ad9c8cb36afb356a1 | mayker-dev:orchestrator | deliver | 5 | 9 | 26 | 3.25 | 1/2/5 | 6.00/2.00/3.20 | 11.8K | 87.2K | 105.4K | 0.866 | claude-fable-5-2 |  |
| agent-adf0d9bd36679e8be | mayker-dev:orchestrator | deliver | 5 | 10 | 22 | 2.44 | 1/3/5 | 4.00/1.33/2.80 | 8.2K | 76.8K | 94.3K | 0.896 | claude-fable-5-2 |  |
| agent-ae71a7d2ea7ab9c71 | mayker-dev:builder | deliver | 5 | 7 | 24 | 4.0 | 1/2/3 | 5.00/5.00/3.00 | 8.6K | 65.6K | 75.9K | 0.864 | claude-sonnet-5-5 |  |
| agent-ae9df0ff1bf829525 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 987 | 45.2K | 55.2K | 0.691 | claude-sonnet-5-5 |  |
| agent-aec5d8ab739a888a4 | mayker-dev:reviewer | deliver | 5 | 3 | 15 | 7.5 | 2/0/0 | 7.50/n/a/n/a | 5.0K | 44.1K | 60.4K | 0.614 | claude-opus-5-5 |  |
| agent-aee9b87b978a2cb57 | mayker-dev:builder | deliver | 5 | 8 | 22 | 3.14 | 2/2/3 | 4.00/5.00/1.33 | 6.8K | 61.1K | 69.1K | 0.859 | claude-sonnet-5-5 |  |
| agent-af40a8f09f7b5fb32 | mayker-dev:builder | deliver | 5 | 6 | 9 | 1.8 | 1/1/3 | 3.00/2.00/1.33 | 4.1K | 54.2K | 60.4K | 0.855 | claude-sonnet-5-5 |  |
| agent-aff104959d4c22559 | mayker-dev:reviewer | deliver | 5 | 2 | 5 | 5.0 | 1/0/0 | 5.00/n/a/n/a | 2.0K | 33.7K | 43.0K | 0.5 | claude-opus-5-5 |  |
| agent-aff6890578a77813f | mayker-dev:reviewer | deliver | 5 | 4 | 14 | 4.67 | 3/0/0 | 4.67/n/a/n/a | 6.1K | 48.2K | 61.9K | 0.679 | claude-opus-5-5 |  |

**47 dispatch(es)** in `deliver` (general-purpose 2, mayker-dev:builder 21, mayker-dev:orchestrator 13, mayker-dev:planner 5, mayker-dev:reviewer 6): median ctx max 63.8K, peak 156.4K, 0 above the auto threshold (80% of the serving model's window). Distribution: 43.0K, 45.0K, 45.8K, 47.9K, 51.9K, 54.7K, 55.0K, 55.2K, 57.5K, 58.0K, 58.5K, 59.7K, 60.4K, 60.4K, 60.5K, 61.0K, 61.2K, 61.3K, 61.4K, 61.9K, 62.1K, 63.5K, 63.7K, 63.8K, 64.1K, 64.6K, 64.9K, 65.6K, 65.7K, 67.9K, 69.1K, 71.0K, 72.2K, 73.9K, 75.9K, 76.0K, 78.2K, 80.6K, 94.3K, 100.2K, 102.0K, 104.0K, 105.4K, 110.0K, 110.5K, 111.3K, 156.4K.

**All runs:** 1 run(s), wall 49m27s (sum of per-run walls, idle time between runs excluded), 562 turns, 1127 tool calls, 427.3K output tokens, cache hit 0.949.

Turn classes across every bucket, read / edit / exec: 85/88/258 turns, 3.69/2.35/1.88 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 31m41s of round trip (command plus model time, ADR 0006 section 2): 64% of wall.

All runs: CI wait: 2m44s in `ci-poll.sh` calls; framework wall (wall less CI wait) 46m43s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
