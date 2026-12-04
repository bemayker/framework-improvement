# Run statistics, run

Generated 2026-12-04 10:13 UTC. Token metrics: available. Skill load: read.

Subagent dispatches: 47 subagent transcript(s) read; this session has a run-level unit, so they are the RUN's and are not attributed to any single work item (MDF-174).

Context threshold: auto, so a turn is flagged when its context exceeded 80% of the context window of the model that SERVED it, not a fixed token count (window table checked 2026-10-01; a model the table has no row for is never flagged and is named below). No cost is estimated: per-token pricing depends on commercial terms this framework cannot know, so tokens and wall time are recorded and money is left to whoever knows the rates (decision record 0004).

No context window is known for `claude-fable-5-2`, so no step or dispatch served by it is flagged on context size. That is fail-open by design: a guessed window would read as a measurement while being wrong. Add the row to hooks/lib/model-windows.tsv once you have checked it.

## Run: deliver

| Step | Title | Wall | Turns | Tool calls | Tools/turn | Max batch | Out tok | Ctx avg | Ctx max | Retries | Cache hit | Model | R/E/X turns | R/E/X tools/turn | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **run total** |  | 47m56s | 593 | 1194 | 2.3 | 14 | 456.3K |  | 366.6K |  | 0.955 | claude-opus-5-5 | 92/89/286 (exec 58% of wall) | 4.28/2.52/1.71 |  |

Wall is this run's last step end minus its first step start; steps sum to 47m56s.

Exec turns took 28m03s of round trip (command plus model time, ADR 0006 section 2): 58% of wall.

CI wait: 4m19s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m36s.

## Dispatches (per subagent transcript)

Per-dispatch context is the grain a per-phase dispatch change is graded on: a step window mixes a dispatch's turns with the dispatching session's, so neither is a per-dispatch figure.

| Agent | Role | Run | Steps | Turns | Tool calls | Tools/turn | R/E/X turns | R/E/X tools/turn | Out tok | Ctx avg | Ctx max | Cache hit | Model | Flags |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| agent-a0060b574d147a6ac | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 587 | 40.2K | 47.3K | 0.724 | claude-sonnet-5-5 |  |
| agent-a013f7423b01c98dc | mayker-dev:builder | deliver | 5 | 9 | 18 | 2.25 | 2/1/5 | 6.00/1.00/1.00 | 3.8K | 64.2K | 70.7K | 0.902 | claude-sonnet-5-5 |  |
| agent-a02298860467c57ac | mayker-dev:builder | deliver | 5 | 3 | 3 | 1.5 | 2/0/0 | 1.50/n/a/n/a | 926 | 40.4K | 47.5K | 0.723 | claude-sonnet-5-5 |  |
| agent-a0babfcad1222c5ba | mayker-dev:builder | deliver | 5 | 9 | 21 | 2.62 | 2/2/4 | 4.50/4.00/1.00 | 5.2K | 65.6K | 73.1K | 0.9 | claude-sonnet-5-5 |  |
| agent-a1b6ac5560dd671fd | mayker-dev:orchestrator | deliver | 5 | 5 | 11 | 2.75 | 1/1/2 | 6.00/2.00/1.50 | 3.8K | 47.3K | 51.1K | 0.784 | claude-fable-5-2 |  |
| agent-a2792cec23c4d7298 | mayker-dev:builder | deliver | 5 | 7 | 23 | 3.83 | 2/2/2 | 5.00/5.50/1.00 | 7.2K | 65.4K | 74.8K | 0.867 | claude-sonnet-5-5 |  |
| agent-a2b30dff351b4ad28 | mayker-dev:builder | deliver | 5 | 8 | 16 | 2.29 | 1/2/4 | 5.00/3.00/1.25 | 5.1K | 55.3K | 61.4K | 0.861 | claude-sonnet-5-5 |  |
| agent-a2dd2b3ac406b373e | mayker-dev:planner | deliver | 5 | 13 | 35 | 2.92 | 2/2/8 | 8.50/2.00/1.75 | 15.8K | 82.7K | 100.2K | 0.907 | claude-opus-5-5 |  |
| agent-a3020db2bf4661642 | mayker-dev:builder | deliver | 5 | 12 | 30 | 2.73 | 1/1/9 | 4.00/5.00/2.33 | 6.2K | 74.8K | 82.8K | 0.923 | claude-sonnet-5-5 |  |
| agent-a312b3baa6e541a9b | mayker-dev:builder | deliver | 5 | 4 | 5 | 1.67 | 2/0/1 | 2.00/n/a/1.00 | 1.0K | 42.4K | 48.4K | 0.797 | claude-sonnet-5-5 |  |
| agent-a39837ec3421f6449 | mayker-dev:orchestrator | deliver | 5 | 11 | 26 | 2.6 | 1/3/5 | 6.00/1.67/2.80 | 10.2K | 91.2K | 107.7K | 0.908 | claude-fable-5-2 |  |
| agent-a3da77fbd06c1a6f2 | mayker-dev:builder | deliver | 5 | 7 | 22 | 3.67 | 2/2/2 | 5.50/4.50/1.00 | 8.5K | 74.5K | 86.8K | 0.86 | claude-sonnet-5-5 |  |
| agent-a3ff675cae4ca7962 | mayker-dev:builder | deliver | 5 | 3 | 4 | 2.0 | 2/0/0 | 2.00/n/a/n/a | 934 | 45.5K | 55.2K | 0.698 | claude-sonnet-5-5 |  |
| agent-a46107172197b6db9 | mayker-dev:builder | deliver | 5 | 7 | 9 | 1.5 | 1/1/4 | 1.00/2.00/1.50 | 4.8K | 47.1K | 53.3K | 0.881 | claude-sonnet-5-5 |  |
| agent-a4832552a83639e10 | mayker-dev:reviewer | deliver | 5 | 5 | 15 | 3.75 | 4/0/0 | 3.75/n/a/n/a | 6.8K | 51.3K | 63.7K | 0.752 | claude-opus-5-5 |  |
| agent-a51d6e40398967f69 | mayker-dev:planner | deliver | 5 | 12 | 36 | 3.27 | 1/1/9 | 7.00/2.00/3.00 | 14.0K | 86.5K | 105.5K | 0.912 | claude-opus-5-5 |  |
| agent-a543794490842fcef | mayker-dev:builder | deliver | 5 | 5 | 8 | 2.0 | 1/1/2 | 4.00/2.00/1.00 | 4.0K | 52.1K | 58.0K | 0.831 | claude-sonnet-5-5 |  |
| agent-a574927b50666bc48 | mayker-dev:reviewer | deliver | 5 | 3 | 20 | 10.0 | 2/0/0 | 10.00/n/a/n/a | 6.2K | 47.1K | 66.5K | 0.529 | claude-opus-5-5 |  |
| agent-a59b928fc43a006eb | mayker-dev:orchestrator | deliver | 8 | 3 | 19 | 9.5 | 0/0/2 | n/a/n/a/9.50 | 11.7K | 59.0K | 76.2K | 0.657 | claude-fable-5-2 |  |
| agent-a5ab9b95f5543af23 | mayker-dev:orchestrator | deliver | 5 | 6 | 19 | 3.8 | 1/1/3 | 9.00/2.00/2.67 | 7.7K | 68.6K | 80.6K | 0.837 | claude-fable-5-2 |  |
| agent-a61f2afdb5b3ff7a1 | mayker-dev:orchestrator | deliver | 3 | 9 | 24 | 3.0 | 1/2/5 | 4.00/3.50/2.60 | 10.2K | 89.7K | 108.1K | 0.866 | claude-fable-5-2 |  |
| agent-a63611251b207de4c | mayker-dev:reviewer | deliver | 5 | 3 | 7 | 3.5 | 2/0/0 | 3.50/n/a/n/a | 2.8K | 40.9K | 51.1K | 0.664 | claude-opus-5-5 |  |
| agent-a6c48657b8e1ef16a | mayker-dev:reviewer | deliver | 5 | 4 | 24 | 8.0 | 3/0/0 | 8.00/n/a/n/a | 8.7K | 56.5K | 80.6K | 0.688 | claude-opus-5-5 |  |
| agent-a79634e0d17594612 | mayker-dev:builder | deliver | 5 | 6 | 11 | 2.2 | 1/1/3 | 4.00/2.00/1.67 | 4.2K | 53.8K | 60.3K | 0.857 | claude-sonnet-5-5 |  |
| agent-a7b1cf28cb6432761 | mayker-dev:builder | deliver | 5 | 9 | 17 | 2.12 | 2/2/4 | 5.00/1.50/1.00 | 4.4K | 62.7K | 69.0K | 0.902 | claude-sonnet-5-5 |  |
| agent-a7bbcaa73183d1eaf | mayker-dev:builder | deliver | 5 | 6 | 13 | 2.6 | 2/1/2 | 3.00/5.00/1.00 | 6.0K | 50.0K | 58.1K | 0.853 | claude-sonnet-5-5 |  |
| agent-a9444ef517d1b0154 | mayker-dev:builder | deliver | 5 | 2 | 1 | 1.0 | 1/0/0 | 1.00/n/a/n/a | 697 | 36.7K | 39.4K | 0.653 | claude-sonnet-5-5 |  |
| agent-a9edd2097038d7df5 | mayker-dev:builder | deliver | 5 | 7 | 14 | 2.33 | 1/1/4 | 3.00/2.00/2.25 | 6.0K | 62.4K | 72.6K | 0.866 | claude-sonnet-5-5 |  |
| agent-aa13af1d32eb8e9d4 | mayker-dev:builder | deliver | 5 | 7 | 30 | 5.0 | 2/1/3 | 7.00/12.00/1.33 | 9.2K | 74.5K | 87.7K | 0.832 | claude-sonnet-5-5 |  |
| agent-aa2eceb7021a8bf0b | mayker-dev:builder | deliver | 5 | 11 | 31 | 3.1 | 2/2/6 | 4.50/5.50/1.83 | 9.3K | 75.9K | 85.9K | 0.914 | claude-sonnet-5-5 |  |
| agent-aa3110987542bb5de | mayker-dev:orchestrator | deliver | 5 | 11 | 21 | 2.1 | 1/3/5 | 6.00/1.33/2.00 | 7.6K | 89.1K | 103.6K | 0.91 | claude-fable-5-2 |  |
| agent-aae24ba3e903d43b7 | mayker-dev:orchestrator | deliver | 5 | 7 | 22 | 3.67 | 1/1/4 | 9.00/2.00/2.75 | 7.1K | 70.3K | 84.1K | 0.857 | claude-fable-5-2 |  |
| agent-ab245d9a1e2708394 | mayker-dev:builder | deliver | 5 | 7 | 11 | 1.83 | 2/1/3 | 2.50/3.00/1.00 | 3.1K | 47.5K | 51.4K | 0.888 | claude-sonnet-5-5 |  |
| agent-ab2a8b1ad92e81037 | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 2/0/2 | 1.00/n/a/5.50 | 4.6K | 51.0K | 59.4K | 0.767 | claude-fable-5-2 |  |
| agent-ab4e72f0626fbbe90 | mayker-dev:planner | deliver | 5 | 12 | 32 | 2.91 | 2/2/6 | 5.00/1.00/1.83 | 17.1K | 98.5K | 117.6K | 0.913 | claude-opus-5-5 |  |
| agent-aba6fc61bbb62c1be | mayker-dev:planner | deliver | 5 | 12 | 32 | 2.91 | 3/2/6 | 5.00/2.00/2.17 | 12.9K | 86.8K | 103.9K | 0.9 | claude-opus-5-5 |  |
| agent-abaeac41e0e26cf45 | mayker-dev:builder | deliver | 5 | 14 | 33 | 2.54 | 2/1/10 | 4.00/2.00/2.30 | 7.1K | 68.4K | 76.6K | 0.935 | claude-sonnet-5-5 |  |
| agent-abde9d8f290178bf2 | mayker-dev:builder | deliver | 5 | 14 | 23 | 1.77 | 2/3/8 | 4.00/1.67/1.25 | 5.8K | 65.3K | 71.3K | 0.937 | claude-sonnet-5-5 |  |
| agent-abe976b292d1755e3 | mayker-dev:reviewer | deliver | 5 | 3 | 19 | 9.5 | 2/0/0 | 9.50/n/a/n/a | 5.7K | 45.5K | 63.2K | 0.61 | claude-opus-5-5 |  |
| agent-abf4560ced11b9176 | mayker-dev:orchestrator | deliver | 5 | 7 | 16 | 2.67 | 1/1/4 | 7.00/2.00/1.75 | 6.2K | 56.0K | 64.3K | 0.836 | claude-fable-5-2 |  |
| agent-ace8e74c2af3416b1 | mayker-dev:builder | deliver | 5 | 9 | 17 | 2.12 | 2/1/5 | 5.50/1.00/1.00 | 4.1K | 65.2K | 72.2K | 0.901 | claude-sonnet-5-5 |  |
| agent-ad52bf7311a5a43ce | mayker-dev:planner | deliver | 5 | 11 | 39 | 3.9 | 2/2/5 | 4.50/1.50/2.80 | 21.4K | 93.6K | 115.7K | 0.901 | claude-opus-5-5 |  |
| agent-ad9f77586dd852829 | mayker-dev:reviewer | deliver | 5 | 4 | 18 | 6.0 | 3/0/0 | 6.00/n/a/n/a | 8.1K | 52.3K | 69.3K | 0.717 | claude-opus-5-5 |  |
| agent-ae8b5b301f3efde5e | mayker-dev:builder | deliver | 5 | 13 | 23 | 1.92 | 1/1/9 | 6.00/3.00/1.44 | 6.8K | 63.9K | 70.9K | 0.932 | claude-sonnet-5-5 |  |
| agent-aef128dbcaf38de8e | mayker-dev:orchestrator | deliver | 5 | 4 | 8 | 2.67 | 1/1/1 | 5.00/2.00/1.00 | 2.7K | 45.8K | 49.5K | 0.815 | claude-fable-5-2 |  |
| agent-aefce96c78da36f57 | mayker-dev:orchestrator | deliver | 5 | 5 | 13 | 3.25 | 2/1/1 | 4.00/4.00/1.00 | 4.6K | 55.5K | 63.1K | 0.773 | claude-fable-5-2 |  |
| agent-afdeaa50ba0ee10a3 | mayker-dev:orchestrator | deliver | 5 | 5 | 15 | 3.75 | 0/0/4 | n/a/n/a/3.75 | 5.7K | 49.7K | 57.0K | 0.825 | claude-fable-5-2 |  |

**47 dispatch(es)** in `deliver` (mayker-dev:builder 24, mayker-dev:orchestrator 12, mayker-dev:planner 5, mayker-dev:reviewer 6): median ctx max 70.7K, peak 117.6K, 0 above the auto threshold (80% of the serving model's window). Distribution: 39.4K, 47.3K, 47.5K, 48.4K, 49.5K, 51.1K, 51.1K, 51.4K, 53.3K, 55.2K, 57.0K, 58.0K, 58.1K, 59.4K, 60.3K, 61.4K, 63.1K, 63.2K, 63.7K, 64.3K, 66.5K, 69.0K, 69.3K, 70.7K, 70.9K, 71.3K, 72.2K, 72.6K, 73.1K, 74.8K, 76.2K, 76.6K, 80.6K, 80.6K, 82.8K, 84.1K, 85.9K, 86.8K, 87.7K, 100.2K, 103.6K, 103.9K, 105.5K, 107.7K, 108.1K, 115.7K, 117.6K.

**All runs:** 1 run(s), wall 47m56s (sum of per-run walls, idle time between runs excluded), 593 turns, 1194 tool calls, 456.3K output tokens, cache hit 0.955.

Turn classes across every bucket, read / edit / exec: 92/89/286 turns, 4.28/2.52/1.71 tools per turn. The **read** figure is the one a batching mandate can be graded on; edits batch weakly and an exec turn is serial by construction.

All runs: Exec turns took 28m03s of round trip (command plus model time, ADR 0006 section 2): 58% of wall.

All runs: CI wait: 4m19s in `ci-poll.sh` calls; framework wall (wall less CI wait) 43m36s.

2 turn(s) in this transcript fell outside every run of this unit and are excluded (read/edit/exec 2/0/0).
