# Run statistics, run

Generated 2026-12-04 17:36 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 43 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 52m16s | 546 | 1159 | 2.38 | 15 | 498.7K |  | 360.3K |  | 0.953 | claude-opus-5-5 | 82/97/259 (exec 64% of wall) | 4.33/2.27/1.95 |  |

Wall is this run's last step end minus its first step start; steps sum to 52m16s.

Exec turns took 33m10s of round trip (command plus model time, ADR 0006 section 2): 64% of wall.

CI wait: 6m55s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m21s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a00511b81b8e56842 | mayker-dev:builder | deliver | 5 | 7 | 19 | 3.17 | 2/2/2 | 5.50/2.50/1.50 | 6.9K | 65.3K | 74.4K | 0.837 | claude-sonnet-5-5 |  |
| agent-a00f066ba05694abf | mayker-dev:builder | deliver | 5 | 6 | 10 | 2.0 | 1/1/3 | 3.00/2.00/1.67 | 4.1K | 51.8K | 58.9K | 0.856 | claude-sonnet-5-5 |  |
| agent-a012b706ebae81398 | mayker-dev:orchestrator | deliver | 5 | 5 | 16 | 4.0 | 2/1/1 | 4.50/2.00/5.00 | 5.2K | 50.5K | 58.2K | 0.823 | claude-fable-5-2 |  |
| agent-a103b353eebe32315 | mayker-dev:orchestrator | deliver | 5 | 4 | 7 | 2.33 | 0/1/2 | n/a/2.00/2.50 | 2.8K | 42.1K | 45.3K | 0.731 | claude-fable-5-2 |  |
| agent-a11091c0f79ab495d | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 1/1/2 | 7.00/2.00/3.00 | 5.7K | 57.4K | 68.2K | 0.763 | claude-fable-5-2 |  |
| agent-a14c21833fa490d1b | mayker-dev:builder | deliver | 5 | 9 | 23 | 2.88 | 2/3/3 | 5.00/3.33/1.00 | 7.8K | 76.6K | 85.8K | 0.896 | claude-sonnet-5-5 |  |
| agent-a157e3d29bc889e9e | mayker-dev:builder | deliver | 5 | 8 | 37 | 5.29 | 2/3/2 | 8.00/5.67/2.00 | 10.0K | 68.4K | 79.4K | 0.855 | claude-sonnet-5-5 |  |
| agent-a1d1b76f2214b36b6 | mayker-dev:reviewer | deliver | 5 | 4 | 21 | 7.0 | 3/0/0 | 7.00/n/a/n/a | 7.3K | 52.0K | 66.0K | 0.682 | claude-opus-5-5 |  |
| agent-a1d8979677c86fcc6 | mayker-dev:builder | deliver | 5 | 8 | 11 | 1.57 | 2/1/4 | 2.00/2.00/1.25 | 5.2K | 49.7K | 55.4K | 0.896 | claude-sonnet-5-5 |  |
| agent-a25dd3c1860dd2a68 | mayker-dev:orchestrator | deliver | 3 | 11 | 27 | 2.7 | 0/3/7 | n/a/1.33/3.29 | 10.5K | 94.7K | 109.9K | 0.894 | claude-fable-5-2 |  |
| agent-a2f196e6f7e5487c5 | mayker-dev:reviewer | deliver | 5 | 4 | 13 | 4.33 | 3/0/0 | 4.33/n/a/n/a | 5.0K | 47.1K | 59.3K | 0.686 | claude-opus-5-5 |  |
| agent-a38281854cbffa384 | mayker-dev:builder | deliver | 5 | 7 | 18 | 3.0 | 1/1/4 | 5.00/2.00/2.75 | 4.3K | 66.8K | 75.0K | 0.869 | claude-sonnet-5-5 |  |
| agent-a3998902ee2d55857 | mayker-dev:builder | deliver | 5 | 14 | 33 | 2.54 | 2/2/8 | 6.00/2.50/1.88 | 7.9K | 90.4K | 102.8K | 0.93 | claude-sonnet-5-5 |  |
| agent-a3bb5962923fddf54 | mayker-dev:orchestrator | deliver | 5 | 5 | 16 | 4.0 | 1/1/2 | 7.00/2.00/3.50 | 5.3K | 50.5K | 57.8K | 0.771 | claude-fable-5-2 |  |
| agent-a3d1a6e9c0c23dbc5 | mayker-dev:planner | deliver | 5 | 11 | 33 | 3.3 | 2/1/6 | 6.00/2.00/1.67 | 17.1K | 90.3K | 112.2K | 0.887 | claude-opus-5-5 |  |
| agent-a3e44eec976d4dd31 | mayker-dev:orchestrator | deliver | 5 | 4 | 9 | 3.0 | 0/1/2 | n/a/2.00/3.50 | 2.9K | 49.9K | 55.8K | 0.789 | claude-fable-5-2 |  |
| agent-a41c7982d9fc462f0 | mayker-dev:builder | deliver | 5 | 7 | 12 | 2.0 | 2/1/3 | 2.50/2.00/1.67 | 5.5K | 56.9K | 64.7K | 0.873 | claude-sonnet-5-5 |  |
| agent-a5054532ee8a8d678 | mayker-dev:builder | deliver | 5 | 8 | 19 | 2.71 | 1/2/4 | 5.00/2.50/2.25 | 4.9K | 65.9K | 73.5K | 0.887 | claude-sonnet-5-5 |  |
| agent-a5a18316603db3c2a | mayker-dev:orchestrator | deliver | 5 | 6 | 21 | 4.2 | 1/1/3 | 8.00/2.00/3.67 | 6.6K | 63.2K | 73.8K | 0.841 | claude-fable-5-2 |  |
| agent-a63d83303f6cf914d | mayker-dev:planner | deliver | 5 | 10 | 33 | 3.67 | 2/2/5 | 9.00/1.50/2.40 | 81.3K | 87.5K | 107.8K | 0.869 | claude-opus-5-5 |  |
| agent-a6f058dfbf5280bb1 | mayker-dev:orchestrator | deliver | 8 | 4 | 16 | 5.33 | 0/0/3 | n/a/n/a/5.33 | 10.2K | 58.3K | 73.4K | 0.752 | claude-fable-5-2 |  |
| agent-a8050f3286884f7c1 | mayker-dev:planner | deliver | 5 | 11 | 35 | 3.5 | 3/1/6 | 6.00/2.00/2.50 | 18.1K | 85.0K | 103.2K | 0.89 | claude-opus-5-5 |  |
| agent-a873458e89e32e763 | mayker-dev:builder | deliver | 5 | 11 | 32 | 3.2 | 2/2/6 | 5.00/5.00/2.00 | 8.4K | 82.6K | 92.2K | 0.914 | claude-sonnet-5-5 |  |
| agent-a8b346b5528a92435 | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 1/1/4 | 3.00/2.00/1.50 | 5.1K | 52.4K | 57.6K | 0.881 | claude-sonnet-5-5 |  |
| agent-a8e778de55f165924 | mayker-dev:builder | deliver | 5 | 5 | 6 | 1.5 | 2/1/1 | 2.00/1.00/1.00 | 1.5K | 51.9K | 57.6K | 0.832 | claude-sonnet-5-5 |  |
| agent-a904f7ec52baaba07 | mayker-dev:orchestrator | deliver | 5 | 4 | 9 | 3.0 | 1/1/1 | 6.00/2.00/1.00 | 3.3K | 48.4K | 53.8K | 0.792 | claude-fable-5-2 |  |
| agent-a95d4974d01ca9a11 | mayker-dev:orchestrator | deliver | 5 | 4 | 7 | 2.33 | 1/1/1 | 4.00/2.00/1.00 | 2.9K | 43.1K | 46.7K | 0.729 | claude-fable-5-2 |  |
| agent-a9c37a2d274fbf2b3 | mayker-dev:builder | deliver | 5 | 2 | 2 | 2.0 | 0/0/1 | n/a/n/a/2.00 | 695 | 37.2K | 40.5K | 0.644 | claude-sonnet-5-5 |  |
| agent-aafb0a0b4bd125a09 | mayker-dev:orchestrator | deliver | 5 | 8 | 26 | 3.71 | 0/1/6 | n/a/2.00/4.00 | 7.3K | 62.3K | 73.3K | 0.88 | claude-fable-5-2 |  |
| agent-ab46c94d1c5850c6c | mayker-dev:builder | deliver | 5 | 8 | 19 | 2.71 | 1/2/4 | 7.00/3.50/1.25 | 6.0K | 62.5K | 69.4K | 0.889 | claude-sonnet-5-5 |  |
| agent-ab7bad845a72cb180 | mayker-dev:reviewer | deliver | 5 | 3 | 22 | 11.0 | 2/0/0 | 11.00/n/a/n/a | 6.1K | 47.5K | 67.3K | 0.598 | claude-opus-5-5 |  |
| agent-ab91966cc107dba66 | mayker-dev:builder | deliver | 5 | 12 | 21 | 1.91 | 1/6/4 | 5.00/1.83/1.25 | 6.1K | 56.0K | 61.7K | 0.929 | claude-sonnet-5-5 |  |
| agent-abcb6cf07574f5f6a | mayker-dev:reviewer | deliver | 5 | 6 | 21 | 4.2 | 5/0/0 | 4.20/n/a/n/a | 7.5K | 56.0K | 68.1K | 0.797 | claude-opus-5-5 |  |
| agent-abe75aa312c3ec893 | mayker-dev:builder | deliver | 5 | 8 | 19 | 2.71 | 1/2/4 | 8.00/3.00/1.25 | 4.6K | 68.9K | 75.8K | 0.888 | claude-sonnet-5-5 |  |
| agent-abf85e5daea6d73f5 | mayker-dev:builder | deliver | 5 | 6 | 12 | 2.4 | 1/1/3 | 6.00/2.00/1.33 | 4.9K | 60.6K | 67.9K | 0.852 | claude-sonnet-5-5 |  |
| agent-ac12c13564cd64480 | mayker-dev:builder | deliver | 5 | 13 | 34 | 2.83 | 1/1/9 | 5.00/6.00/2.44 | 7.5K | 79.3K | 88.3K | 0.928 | claude-sonnet-5-5 |  |
| agent-ac618694f11435950 | mayker-dev:reviewer | deliver | 5 | 4 | 20 | 6.67 | 3/0/0 | 6.67/n/a/n/a | 5.1K | 48.5K | 60.8K | 0.687 | claude-opus-5-5 |  |
| agent-acdb99e18079e8e50 | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 4.50/2.00/1.00 | 3.2K | 67.7K | 76.6K | 0.846 | claude-sonnet-5-5 |  |
| agent-acf53f5aa640e334b | mayker-dev:orchestrator | deliver | 5 | 9 | 27 | 3.38 | 1/2/5 | 6.00/3.50/2.80 | 8.3K | 91.0K | 110.6K | 0.881 | claude-fable-5-2 |  |
| agent-ad3c47b2080b3cec2 | mayker-dev:orchestrator | deliver | 5 | 4 | 9 | 3.0 | 1/1/1 | 6.00/2.00/1.00 | 3.2K | 47.4K | 52.5K | 0.794 | claude-fable-5-2 |  |
| agent-ae5ac37b768b796b4 | mayker-dev:orchestrator | deliver | 5 | 10 | 26 | 2.89 | 1/3/5 | 4.00/2.00/3.20 | 8.6K | 96.3K | 116.0K | 0.88 | claude-fable-5-2 |  |
| agent-aeaa932b58af7e9b3 | mayker-dev:planner | deliver | 5 | 7 | 23 | 3.83 | 0/1/5 | n/a/2.00/4.20 | 11.2K | 80.3K | 94.6K | 0.832 | claude-opus-5-5 |  |
| agent-afc044b0a8e4ea5ee | mayker-dev:planner | deliver | 5 | 12 | 32 | 2.91 | 1/2/6 | 1.00/1.50/4.33 | 12.7K | 83.1K | 96.4K | 0.918 | claude-opus-5-5 |  |

**43 dispatch(es)** in `deliver` (mayker-dev:builder 19, mayker-dev:orchestrator 14, mayker-dev:planner 5, mayker-dev:reviewer 5): median ctx max 69.4K, peak 116.0K, 0 above the auto threshold (80% of the serving model's window). Distribution: 40.5K, 45.3K, 46.7K, 52.5K, 53.8K, 55.4K, 55.8K, 57.6K, 57.6K, 57.8K, 58.2K, 58.9K, 59.3K, 60.8K, 61.7K, 64.7K, 66.0K, 67.3K, 67.9K, 68.1K, 68.2K, 69.4K, 73.3K, 73.4K, 73.5K, 73.8K, 74.4K, 75.0K, 75.8K, 76.6K, 79.4K, 85.8K, 88.3K, 92.2K, 94.6K, 96.4K, 102.8K, 103.2K, 107.8K, 109.9K, 110.6K, 112.2K, 116.0K.

**All runs:** 1 run(s), wall 52m16s (sum of per-run walls, idle time between runs excluded), 546 turns, 1159 tool calls, 498.7K output tokens, cache hit 0.953.

Turn classes across every bucket, read / edit / exec: 82/97/259 turns, 4.33/2.27/1.95 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 33m10s of round trip (command plus model time, ADR 0006 section 2): 64% of wall.

All runs: CI wait: 6m55s in `ci-poll.sh` calls; framework wall (wall less CI wait) 45m21s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
